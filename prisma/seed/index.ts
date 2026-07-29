import { createHash } from 'node:crypto';
import { PrismaClient, type Prisma } from '@prisma/client';
import { SYMPTOM_TEXT_TO_CONCEPTS } from '@hospital/domain';
import {
  loadAppData,
  loadRegionCatalog,
  loadSymptoms,
  resolveSymptomAliases,
  toVerificationStatus,
  type LegacyRegion,
} from './legacy-loader.js';
import {
  DEPARTMENTS,
  EXTRA_REGIONS,
  HOSPITAL_DEPARTMENT_MAP,
  REGION_LABELS_MN,
  SYMPTOM_KEY_TO_REGION_ID,
} from './reference-data.js';

const prisma = new PrismaClient();

/**
 * Прототипийн өгөгдлийг өгөгдлийн санд буулгана.
 *
 * Идемпотент: дахин ажиллуулахад давхардуулахгүй (upsert).
 * ⚠️ Зөвхөн ЛАВЛАГААНЫ өгөгдөл. Хэрэглэгчийн/эмнэлгийн эмзэг өгөгдөл үүсгэхгүй.
 */

/**
 * Шинж тэмдгийн тогтвортой ID.
 * Монгол текстээс хэш авна — жагсаалт эрэмбэлэгдэхэд ID өөрчлөгдөхгүй.
 */
function symptomId(regionId: string, textMn: string): string {
  const hash = createHash('sha256').update(textMn).digest('hex').slice(0, 10);
  return `${regionId}.${hash}`;
}

function validateLegacySymptomMappings() {
  const resolved = resolveSymptomAliases(loadSymptoms());
  const catalogIds = new Set([
    ...loadRegionCatalog().regions.map((region) => region.id),
    ...EXTRA_REGIONS.map((region) => region.id),
  ]);

  const usedMappings = new Set<string>();
  const unknownRegions: string[] = [];
  let symptomCount = 0;

  for (const [symptomKey, entries] of Object.entries(resolved)) {
    const regionId = SYMPTOM_KEY_TO_REGION_ID[symptomKey] ?? symptomKey;
    if (!catalogIds.has(regionId)) unknownRegions.push(`${symptomKey} → ${regionId}`);

    for (const [textMn] of entries) {
      symptomCount++;
      if ((SYMPTOM_TEXT_TO_CONCEPTS[textMn] ?? []).length > 0) usedMappings.add(textMn);
    }
  }

  if (unknownRegions.length > 0) {
    throw new Error(
      'Дараах шинж тэмдгийн бүс биеийн зураглалд олдсонгүй. ' +
        'prisma/seed/reference-data.ts дотор SYMPTOM_KEY_TO_REGION_ID эсвэл ' +
        'EXTRA_REGIONS-д нэмнэ үү:\n' +
        unknownRegions.map((r) => `  • ${r}`).join('\n'),
    );
  }

  const declared = Object.keys(SYMPTOM_TEXT_TO_CONCEPTS);
  const unused = declared.filter((text) => !usedMappings.has(text));
  if (unused.length > 0) {
    throw new Error(
      'Клиник ойлголтын зураглал шинж тэмдэгт таарсангүй. Текст засагдсан байж ' +
        'магадгүй — packages/domain/src/concepts.ts-ийг шинэчилнэ үү:\n' +
        unused.map((t) => `  • "${t}"`).join('\n'),
    );
  }

  console.log(
    `  ✓ ${symptomCount} шинж тэмдгийн бүс + ${declared.length} клиник ойлголтын зураглал баталгаажлаа`,
  );
}

function toHitArea(region: LegacyRegion): Prisma.InputJsonValue | undefined {
  switch (region.shape) {
    case 'polygon':
      return region.points ? { type: 'polygon', points: region.points } : undefined;
    case 'ellipse':
      return region.cx != null
        ? { type: 'ellipse', cx: region.cx, cy: region.cy, rx: region.rx, ry: region.ry }
        : undefined;
    case 'multiEllipse':
      return region.items ? { type: 'multiEllipse', items: region.items } : undefined;
    default:
      return undefined;
  }
}

async function seedDepartments() {
  for (const dept of DEPARTMENTS) {
    await prisma.department.upsert({
      where: { id: dept.id },
      create: dept,
      update: { nameMn: dept.nameMn, nameCn: dept.nameCn },
    });
  }
  console.log(`  ✓ ${DEPARTMENTS.length} тасаг`);
}

async function seedBodyRegions() {
  const catalog = loadRegionCatalog();
  let count = 0;

  for (const [index, region] of catalog.regions.entries()) {
    const nameMn = REGION_LABELS_MN[region.id] ?? region.label;
    await prisma.bodyRegion.upsert({
      where: { id: region.id },
      create: {
        id: region.id,
        parentId: null,
        view: region.view,
        nameMn,
        nameLatin: region.label,
        hitArea: toHitArea(region),
        a11yLabel: nameMn,
        sortOrder: index,
      },
      update: {
        view: region.view,
        nameMn,
        nameLatin: region.label,
        hitArea: toHitArea(region),
        sortOrder: index,
      },
    });
    count++;
  }
  console.log(`  ✓ ${count} биеийн бүс`);

  const missingLabels = catalog.regions.filter((r) => !REGION_LABELS_MN[r.id]);
  if (missingLabels.length > 0) {
    console.warn(
      `  ⚠️  Монгол нэргүй ${missingLabels.length} бүс (англи нэр ашиглав): ` +
        missingLabels.map((r) => r.id).join(', '),
    );
  }

  // Зөвхөн шинж тэмдгийн санд байдаг клиник бүсүүд (ruq, flank, general…).
  // hitArea байхгүй — жагсаалтаас эсвэл эцэг бүсээр дамжин сонгоно.
  for (const [index, extra] of EXTRA_REGIONS.entries()) {
    await prisma.bodyRegion.upsert({
      where: { id: extra.id },
      create: {
        id: extra.id,
        parentId: extra.parentId ?? null,
        view: extra.view,
        nameMn: extra.nameMn,
        nameLatin: extra.nameLatin,
        a11yLabel: extra.nameMn,
        sortOrder: catalog.regions.length + index,
      },
      update: {
        parentId: extra.parentId ?? null,
        view: extra.view,
        nameMn: extra.nameMn,
        nameLatin: extra.nameLatin,
      },
    });
  }
  console.log(`  ✓ ${EXTRA_REGIONS.length} нэмэлт клиник бүс`);
}

async function seedSymptoms() {
  const resolved = resolveSymptomAliases(loadSymptoms());
  const catalogIds = new Set((await prisma.bodyRegion.findMany({ select: { id: true } })).map((r) => r.id));

  const usedMappings = new Set<string>();
  const unknownRegions: string[] = [];
  let created = 0;
  const upsertedIds = new Set<string>();

  for (const [symptomKey, entries] of Object.entries(resolved)) {
    // Шинж тэмдгийн түлхүүрийг нэгдсэн бүсийн ID руу хөрвүүлнэ
    const regionId = SYMPTOM_KEY_TO_REGION_ID[symptomKey] ?? symptomKey;

    if (!catalogIds.has(regionId)) {
      unknownRegions.push(`${symptomKey} → ${regionId}`);
      continue;
    }

    for (const [index, entry] of entries.entries()) {
      const [textMn, redFlag] = entry;
      const concepts = SYMPTOM_TEXT_TO_CONCEPTS[textMn] ?? [];
      if (concepts.length > 0) usedMappings.add(textMn);

      const id = symptomId(regionId, textMn);
      upsertedIds.add(id);
      await prisma.symptom.upsert({
        where: { id },
        create: {
          id,
          nameMn: textMn,
          redFlagWeight: redFlag === 1 ? 80 : 0,
          concepts: [...concepts],
          sortOrder: index,
          regions: { connect: { id: regionId } },
        },
        update: {
          nameMn: textMn,
          redFlagWeight: redFlag === 1 ? 80 : 0,
          concepts: [...concepts],
          sortOrder: index,
          regions: { connect: { id: regionId } },
        },
      });
      created++;
    }
  }

  console.log(`  ✓ ${upsertedIds.size} шинж тэмдэг (${created} legacy мөрөөс нэгтгэв)`);

  // Бүсгүй үлдсэн шинж тэмдэг = хэрэглэгчид хэзээ ч харагдахгүй өгөгдөл.
  // Чимээгүй алдагдахаас сэргийлж seed-ийг зогсооно.
  if (unknownRegions.length > 0) {
    throw new Error(
      'Дараах шинж тэмдгийн бүс биеийн зураглалд олдсонгүй. ' +
        'prisma/seed/reference-data.ts дотор SYMPTOM_KEY_TO_REGION_ID эсвэл ' +
        'EXTRA_REGIONS-д нэмнэ үү:\n' +
        unknownRegions.map((r) => `  • ${r}`).join('\n'),
    );
  }

  // ⚠️ ХАМГААЛАЛТ: ойлголтын зураглал бүр бодит шинж тэмдэгт таарсан байх ёстой.
  // Таараагүй бол шинж тэмдгийн текст засагдсан гэсэн үг — улаан тугийн дүрэм
  // чимээгүй унтрах эрсдэлтэй.
  const declared = Object.keys(SYMPTOM_TEXT_TO_CONCEPTS);
  const unused = declared.filter((text) => !usedMappings.has(text));
  if (unused.length > 0) {
    throw new Error(
      'Клиник ойлголтын зураглал шинж тэмдэгт таарсангүй. Текст засагдсан байж ' +
        'магадгүй — packages/domain/src/concepts.ts-ийг шинэчилнэ үү:\n' +
        unused.map((t) => `  • "${t}"`).join('\n'),
    );
  }
  console.log(`  ✓ ${declared.length} клиник ойлголтын зураглал бүгд баталгаажлаа`);
}

async function seedHospitals() {
  const { HOSPITALS } = loadAppData();

  for (const [index, h] of HOSPITALS.entries()) {
    const id = `hospital-${index + 1}`;
    const departments = HOSPITAL_DEPARTMENT_MAP[id] ?? [];

    await prisma.hospital.upsert({
      where: { id },
      create: {
        id,
        nameCn: h.cn,
        nameMn: h.mn,
        addressCn: h.addr,
        rationaleMn: h.why,
        priceMinCny: h.priceMin,
        priceMaxCny: h.priceMax,
        waitHours: h.wait,
        hasInterpreterMn: h.interp,
        nameStatus: toVerificationStatus(h.vName),
        addressStatus: toVerificationStatus(h.vAddr),
        rationaleStatus: toVerificationStatus(h.vWhy),
        tags: {
          create: h.tags.map(([labelMn, flag]) => ({
            labelMn,
            status: toVerificationStatus(flag),
          })),
        },
      },
      update: {
        nameCn: h.cn,
        nameMn: h.mn,
        addressCn: h.addr,
        rationaleMn: h.why,
        priceMinCny: h.priceMin,
        priceMaxCny: h.priceMax,
        waitHours: h.wait,
        hasInterpreterMn: h.interp,
      },
    });

    for (const { departmentId, strength } of departments) {
      await prisma.hospitalDepartment.upsert({
        where: { hospitalId_departmentId: { hospitalId: id, departmentId } },
        create: { hospitalId: id, departmentId, strength },
        update: { strength },
      });
    }
  }
  console.log(`  ✓ ${HOSPITALS.length} эмнэлэг`);
}

async function seedPlans() {
  const { PLANS } = loadAppData();
  const RANK: Record<string, number> = { free: 1, precheck: 2, board: 3, care: 4 };

  for (const plan of PLANS) {
    const planId = plan.id as 'free' | 'precheck' | 'board' | 'care';
    await prisma.plan.upsert({
      where: { id: planId },
      create: {
        id: planId,
        nameMn: plan.name,
        priceMnt: plan.price,
        unitMn: plan.unit || null,
        rank: RANK[plan.id] ?? 0,
      },
      update: { nameMn: plan.name, priceMnt: plan.price, unitMn: plan.unit || null },
    });

    await prisma.planFeature.deleteMany({ where: { planId } });
    await prisma.planFeature.createMany({
      data: plan.feats.map(([labelMn, included], i) => ({
        planId,
        labelMn,
        included: included === 1,
        sortOrder: i,
      })),
    });
  }
  console.log(`  ✓ ${PLANS.length} багц`);
}

async function seedTripOptions() {
  const data = loadAppData();
  const groups = [
    { kind: 'flight' as const, items: data.FLIGHTS },
    { kind: 'hotel' as const, items: data.HOTELS },
    { kind: 'pickup' as const, items: data.PICKUP },
    { kind: 'interpreter' as const, items: data.INTERP },
  ];

  let count = 0;
  for (const { kind, items } of groups) {
    for (const [index, item] of items.entries()) {
      const id = `${kind}-${index + 1}`;
      await prisma.tripOption.upsert({
        where: { id },
        create: { id, kind, titleMn: item.t, descMn: item.d, priceMnt: item.p, sortOrder: index },
        update: { titleMn: item.t, descMn: item.d, priceMnt: item.p, sortOrder: index },
      });
      count++;
    }
  }
  console.log(`  ✓ ${count} аяллын хувилбар`);
}

async function seedPhrases() {
  const { PHRASES } = loadAppData();
  for (const [index, p] of PHRASES.entries()) {
    const id = `phrase-${index + 1}`;
    await prisma.phrase.upsert({
      where: { id },
      create: { id, mn: p.mn, cn: p.cn, pronunciation: p.pp, sortOrder: index },
      update: { mn: p.mn, cn: p.cn, pronunciation: p.pp, sortOrder: index },
    });
  }
  console.log(`  ✓ ${PHRASES.length} хятад фраз`);
}

async function main() {
  console.log('\n🌱 Лавлагааны өгөгдөл суулгаж байна...\n');

  validateLegacySymptomMappings();
  await seedDepartments();
  await seedBodyRegions();
  await seedSymptoms();
  await seedHospitals();
  await seedPlans();
  await seedTripOptions();
  await seedPhrases();

  console.log('\n✅ Дууслаа.\n');
  console.log('⚠️  Сануулга: улаан тугийн дүрэм бүгд клиникээр хянагдаагүй байна.');
  console.log('   packages/domain/src/red-flag-rules.ts → эмчээр батлуулна уу.\n');
}

main()
  .catch((error) => {
    console.error('\n❌ Seed амжилтгүй:', error.message, '\n');
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
