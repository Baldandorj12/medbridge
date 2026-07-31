'use client';

import { useEffect, useState } from 'react';
import { AppBar } from '../../components/AppBar';
import { Button } from '../../components/Button';
import { Badge } from '../../components/Chip';
import { InlineDisclaimer } from '../../components/Disclaimer';
import { api } from '../../lib/api';
import { getConsultationId } from '../../lib/session';
import { isBookingLocked, lockMessage } from '../../lib/red-flag-lock';

/**
 * ⚠️ БҮТЭЭГДЭХҮҮНИЙ ЧУХАЛ ЗААЛТ
 *
 * Doctor Board-ыг тодруулж, «Аяллын дэмжлэг»-ийг тодруулахгүй.
 *
 * Ердийн апп хамгийн үнэтэй багцыг түлхдэг. Энэ бүтээгдэхүүний үнэ цэн нь
 * ЭСРЭГ — шаардлагагүй аяллаас сэргийлэх. Board бол шийдвэр гаргах алхам;
 * аялал нь зөвхөн ирэх нь зөв гэж тогтоогдсоны дараа утга учиртай.
 */
const HIGHLIGHT_PLAN = 'board';

const PLAN_PROMISE: Record<string, string> = {
  free: 'Зовиураа оруулаад тохирох эмнэлэг, тасгийн эхний саналыг харна.',
  precheck: 'Монгол эмч таны мэдээллийг нэг удаа урьдчилж уншиж чиглүүлнэ.',
  board: 'Хятад эмч, Монгол эмч, та гурав онлайнаар уулзаж «ирэх шаардлагатай эсэх» тодорхой болно.',
  care: 'Ирэх нь зөв гэж гарсны дараа аяллын бүрэн зохион байгуулалт.',
};

const PLAN_NOTE: Record<string, string> = {
  board: 'Дүгнэлт нь «ирэх шаардлагагүй» гарвал та хэдэн сая төгрөг хэмнэнэ.',
  care: 'Дүгнэлт «ирэх шаардлагагүй» гарвал аялал нээгдэхгүй, төлбөр буцаагдана.',
};

export default function PlansPage() {
  const [plans, setPlans] = useState<any[]>([]);
  const [consultationState, setConsultationState] = useState<any>(null);
  const [expanded, setExpanded] = useState<string | null>(HIGHLIGHT_PLAN);
  const [busyPlanId, setBusyPlanId] = useState<string | null>(null);
  const [payment, setPayment] = useState<{ id: string; planName: string } | null>(null);
  const [paid, setPaid] = useState(false);

  useEffect(() => {
    void api.catalog.plans().then(setPlans);

    const raw = sessionStorage.getItem('hospital.lastSubmit');
    if (raw) setConsultationState(JSON.parse(raw));

    const consultationId = getConsultationId();
    if (consultationId) {
      void api.consultations
        .get(consultationId)
        .then(setConsultationState)
        .catch(() => {
          // Сүлжээгүй үед сүүлийн мэдэгдэж буй төлөвийг хадгална (хамгаалалт талдаа).
        });
    }
  }, []);

  const locked = isBookingLocked(consultationState);

  const buy = async (planId: string, planName: string) => {
    setBusyPlanId(planId);
    try {
      const subscription = await api.billing.createSubscription(
        planId,
        getConsultationId() ?? undefined,
      );
      const created = await api.billing.createPayment(subscription.id, crypto.randomUUID());
      setPayment({ id: created.id, planName });
    } finally {
      setBusyPlanId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F6FB] pb-10">
      <AppBar title="Багц сонгох" backHref="/intake/results" />

      <div className="mx-auto max-w-[430px] px-4 pt-4">
        {locked && (
          <div className="mb-4 rounded-[18px] border-2 border-[#E5484D] bg-white p-4">
            <p className="text-[13px] font-extrabold uppercase tracking-wider text-[#C43438]">
              Түгжээтэй
            </p>
            <p className="mt-1.5 text-[15px] leading-6 text-[#141B34]">
              {lockMessage(consultationState)}
            </p>
            <a
              href="tel:103"
              className="mt-4 inline-flex min-h-[52px] w-full items-center justify-center rounded-[14px] bg-[#E5484D] text-[16px] font-extrabold text-white"
            >
              103 руу залгах
            </a>
          </div>
        )}

        <div className="space-y-3">
          {plans.map((plan) => {
            const isHighlight = plan.id === HIGHLIGHT_PLAN;
            const isOpen = expanded === plan.id;
            const isFree = plan.priceMnt === 0;

            return (
              <article
                key={plan.id}
                className={`relative rounded-[18px] bg-white shadow-sm transition-shadow ${
                  isHighlight ? 'border-2 border-[#2D4EF5]' : 'border border-[#E9ECF4]'
                }`}
              >
                {isHighlight && (
                  <span className="absolute -top-2.5 left-4 rounded-full bg-[#2D4EF5] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-white">
                    Гол шийдвэр
                  </span>
                )}

                <button
                  type="button"
                  onClick={() => setExpanded(isOpen ? null : plan.id)}
                  aria-expanded={isOpen}
                  className="w-full rounded-[18px] p-4 text-left"
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h2 className="text-[18px] font-extrabold text-[#141B34]">{plan.nameMn}</h2>
                    <span
                      className={`shrink-0 text-[18px] font-extrabold ${
                        isHighlight ? 'text-[#2D4EF5]' : 'text-[#141B34]'
                      }`}
                    >
                      {isFree ? 'Үнэгүй' : `₮${plan.priceMnt.toLocaleString('en-US')}`}
                    </span>
                  </div>

                  <p className="mt-2 text-[14px] leading-6 text-[#6B7385]">
                    {PLAN_PROMISE[plan.id]}
                  </p>

                  {PLAN_NOTE[plan.id] && (
                    <p className="mt-2 text-[13px] font-bold leading-6 text-[#0D8163]">
                      {PLAN_NOTE[plan.id]}
                    </p>
                  )}
                </button>

                {isOpen && (
                  <div className="border-t border-[#E9ECF4] p-4">
                    <ul className="space-y-2.5">
                      {plan.features?.map((feature: any) => (
                        <li
                          key={feature.id}
                          className={`flex gap-2.5 text-[14px] leading-6 ${
                            feature.included ? 'text-[#141B34]' : 'text-[#8A93A6]'
                          }`}
                        >
                          <span
                            aria-hidden
                            className={feature.included ? 'text-[#12A67F]' : 'text-[#C7CEDC]'}
                          >
                            {feature.included ? '✓' : '×'}
                          </span>
                          <span>{feature.labelMn}</span>
                        </li>
                      ))}
                    </ul>

                    {!isFree && (
                      <Button
                        tone={isHighlight ? 'primary' : 'ghost'}
                        className="mt-4"
                        onClick={() => {
                          if (!locked) void buy(plan.id, plan.nameMn);
                        }}
                        disabled={locked || busyPlanId === plan.id}
                      >
                        {locked
                          ? 'Яаралтай үед түгжээтэй'
                          : busyPlanId === plan.id
                            ? 'Үүсгэж байна…'
                            : 'Сонгох'}
                      </Button>
                    )}
                  </div>
                )}
              </article>
            );
          })}
        </div>

        {payment && <DevPaymentPanel payment={payment} paid={paid} onPaid={() => setPaid(true)} />}

        <div className="mt-5">
          <InlineDisclaimer />
        </div>
      </div>
    </div>
  );
}

/**
 * ⚠️ ЗӨВХӨН ХӨГЖҮҮЛЭЛТИЙН ХЭРЭГСЭЛ.
 *
 * Бодит QPay холбогдоогүй байхад Board, аяллын урсгалыг туршиж үзэх
 * боломжгүй. Backend талд гурван давхар хамгаалалттай (production-д
 * controller бүртгэгдэхгүй) — дэлгэрэнгүйг `dev-payments.controller.ts`.
 */
function DevPaymentPanel({
  payment,
  paid,
  onPaid,
}: {
  payment: { id: string; planName: string };
  paid: boolean;
  onPaid: () => void;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (process.env.NODE_ENV === 'production') return null;

  const simulate = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.billing.simulatePayment(payment.id);
      onPaid();
    } catch (cause) {
      setError((cause as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-4 rounded-[18px] border-2 border-dashed border-[#F6C445] bg-[#FFF7E0] p-4">
      <p className="text-[13px] font-extrabold uppercase tracking-wider text-[#8A6412]">
        Хөгжүүлэлтийн горим
      </p>
      <p className="mt-1.5 text-[14px] leading-6 text-[#8A6412]">
        <b>{payment.planName}</b> багцын нэхэмжлэх үүслээ. Бодит төлбөрийн систем холбогдоогүй
        тул төлөгдсөн болгож урсгалыг үргэлжлүүлж болно.
      </p>

      {paid ? (
        <div className="mt-3 flex items-center gap-2">
          <Badge tone="success">Төлөгдсөн</Badge>
          <span className="text-[14px] text-[#8A6412]">Багц идэвхжлээ.</span>
        </div>
      ) : (
        <Button tone="ghost" className="mt-3" onClick={simulate} disabled={busy}>
          {busy ? 'Боловсруулж байна…' : 'Төлбөр төлсөн болгох'}
        </Button>
      )}

      {error && <p className="mt-2 text-[13px] text-[#C43438]">{error}</p>}
    </div>
  );
}
