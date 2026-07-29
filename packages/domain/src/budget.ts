import type {
  BudgetBreakdown,
  BudgetLine,
  Hospital,
  PlanId,
  TripOption,
  TripSelections,
} from '@hospital/shared';

export interface BudgetInput {
  plan: PlanId | null;
  planPriceMnt: number;
  planLabelMn: string;
  nights: number;
  selections: TripSelections;
  /** Сонгох боломжтой бүх хувилбар (id-аар хайна) */
  options: TripOption[];
  hospital?: Pick<Hospital, 'priceMinCny' | 'priceMaxCny'> | null;
  fxRate: number;
  fxAsOf: string;
}

const KIND_LABEL: Record<keyof TripSelections, string> = {
  flight: 'Нислэг',
  hotel: 'Буудал',
  pickup: 'Угтах үйлчилгээ',
  interpreter: 'Орчуулагч',
};

/**
 * Аяллын нийт төсвийг задаргаатай тооцно.
 *
 * Буудлын үнэ хоногийн тоогоор үржинэ; бусад нь нэг удаагийн.
 * Эмнэлгийн зардал нь интервал (мин/макс) тул нийт дүн ч интервалаар гарна.
 * Ханш царцаана — хожим өөрчлөгдвөл хуучин тооцоо хэвээр үлдэнэ.
 */
export function computeBudget(input: BudgetInput): BudgetBreakdown {
  const byId = new Map(input.options.map((o) => [o.id, o]));
  const lines: BudgetLine[] = [];

  if (input.planPriceMnt > 0) {
    lines.push({ kind: 'plan', labelMn: input.planLabelMn, amount: input.planPriceMnt });
  }

  const kinds: Array<keyof TripSelections> = ['flight', 'hotel', 'pickup', 'interpreter'];
  for (const kind of kinds) {
    const optionId = input.selections[kind];
    if (!optionId) continue;

    const option = byId.get(optionId);
    if (!option) continue;

    const quantity = kind === 'hotel' ? Math.max(1, input.nights) : 1;
    const amount = option.priceMnt * quantity;
    const label =
      quantity > 1
        ? `${option.titleMn} × ${quantity} хоног`
        : option.titleMn || KIND_LABEL[kind];

    lines.push({ kind, labelMn: label, amount });
  }

  const base = lines.reduce((sum, line) => sum + line.amount, 0);

  let medicalEstimate: BudgetBreakdown['medicalEstimate'] = null;
  let medMin = 0;
  let medMax = 0;

  if (input.hospital?.priceMinCny != null && input.hospital.priceMaxCny != null) {
    medMin = Math.round(input.hospital.priceMinCny * input.fxRate);
    medMax = Math.round(input.hospital.priceMaxCny * input.fxRate);
    medicalEstimate = {
      minMnt: medMin,
      maxMnt: medMax,
      noteMn: `¥${input.hospital.priceMinCny}–${input.hospital.priceMaxCny} · ханш ${input.fxRate}₮. Эмнэлгийн зардал үзлэг, шинжилгээнээс хамаарч өөрчлөгдөнө.`,
    };
  }

  return {
    currency: 'MNT',
    lines,
    medicalEstimate,
    totalMinMnt: base + medMin,
    totalMaxMnt: base + medMax,
    fxRate: input.fxRate,
    fxAsOf: input.fxAsOf,
  };
}

/** Дэлгэцэд харуулах форматлалт: 1620000 → "₮1,620,000" */
export function formatMnt(amount: number): string {
  return '₮' + amount.toLocaleString('en-US');
}

/** Интервал форматлалт: "₮3,586,000 – ₮3,831,000" эсвэл ганц дүн */
export function formatRange(min: number, max: number): string {
  return min === max ? formatMnt(min) : `${formatMnt(min)} – ${formatMnt(max)}`;
}
