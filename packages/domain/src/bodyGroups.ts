/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  БИЕИЙН БҮСИЙН БҮЛЭГЛЭЛТ — жагсаалтаар сонгоход
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  Яагаад хэрэгтэй вэ:
 *
 *  Бүсүүд 8 өөр ДҮРСЛЭЛИЙН харагдацад (`view`) тархсан боловч вэб апп зөвхөн
 *  3 харагдац харуулдаг. Улмаас цээж, хэвлий, нуруу, хөл зэрэг бүсүүд
 *  хэрэглэгчид ХҮРТЭЭМЖГҮЙ болсон — бүтээгдэхүүний гол хэрэглээ блоклогдсон.
 *
 *  Энэ бүлэглэлт нь `view`-ээс ХАМААРАЛГҮЙ. Хэрэглэгч биеийн хэсгээр нь
 *  сэтгэдэг («хэвлий»), дүрслэлийн зургаар биш («abdomen-pelvis-front»).
 *
 *  ⚠️ Хүртээмж (PRD §4.5): гол хэрэглэгч 40+ настай. Гар утсанд жижиг бүс
 *     дарахаас илүү жагсаалтаас сонгох нь найдвартай. Тиймээс энэ нь
 *     нөөц хувилбар биш, ТЭНЦҮҮ ЭРХТЭЙ оролтын арга.
 */

export interface BodyGroup {
  id: string;
  labelMn: string;
  /** Тухайн бүлэгт харьяалагдах бүсийн ID-нууд, харагдуулах дарааллаар */
  regionIds: string[];
}

export const BODY_GROUPS: BodyGroup[] = [
  {
    id: 'head',
    labelMn: 'Толгой, нүүр',
    regionIds: [
      'head',
      'head_back',
      'scalp',
      'forehead',
      'temple',
      'face_gen',
      'eyes',
      'left_eye',
      'right_eye',
      'ears',
      'nose',
      'cheek',
      'mouth',
      'teeth',
      'jaw',
    ],
  },
  {
    id: 'neck',
    labelMn: 'Хүзүү, хоолой',
    regionIds: ['neck', 'back_neck', 'neck_side', 'throat', 'thyroid', 'collarbone'],
  },
  {
    id: 'chest',
    labelMn: 'Цээж, хөх',
    regionIds: ['chest', 'sternum', 'ribs', 'left_breast', 'right_breast', 'armpit'],
  },
  {
    id: 'abdomen',
    labelMn: 'Хэвлий',
    regionIds: [
      'epigastric',
      'upper_abdomen',
      'ruq',
      'luq',
      'navel',
      'lower_abdomen',
      'rlq',
      'llq',
      'flank',
      'suprapubic',
    ],
  },
  {
    id: 'pelvis',
    labelMn: 'Аарц, бэлэг эрхтэн',
    regionIds: ['genital', 'left_groin', 'right_groin'],
  },
  {
    id: 'back',
    labelMn: 'Нуруу',
    regionIds: ['upper_back', 'mid_back', 'spine', 'lower_back', 'scapula', 'kidney', 'tailbone'],
  },
  {
    id: 'arms',
    labelMn: 'Гар',
    regionIds: [
      'left_shoulder',
      'right_shoulder',
      'left_upper_arm',
      'right_upper_arm',
      'left_elbow',
      'right_elbow',
      'left_forearm',
      'right_forearm',
      'left_wrist_hand',
      'right_wrist_hand',
    ],
  },
  {
    id: 'legs',
    labelMn: 'Хөл',
    regionIds: [
      'legs_gw',
      'left_hip',
      'right_hip',
      'hip_front',
      'left_buttock',
      'right_buttock',
      'left_thigh',
      'right_thigh',
      'hamstring_l',
      'hamstring_r',
      'left_knee',
      'right_knee',
      'knee_back',
      'left_shin',
      'right_shin',
      'left_calf',
      'right_calf',
      'achilles',
      'left_ankle_foot',
      'right_ankle_foot',
      'left_heel',
      'right_heel',
      'toes',
    ],
  },
  {
    id: 'systemic',
    labelMn: 'Бүх бие, арьс, сэтгэл санаа',
    regionIds: ['general', 'skin', 'mental'],
  },
];

/** Бүс аль бүлэгт харьяалагдахыг олно. */
export function groupOfRegion(regionId: string): BodyGroup | undefined {
  return BODY_GROUPS.find((group) => group.regionIds.includes(regionId));
}

export interface GroupedRegion {
  id: string;
  nameMn: string;
}

/**
 * Бүсүүдийг бүлгээр эрэмбэлж, БҮЛГЭД ОРООГҮЙ бүсийг ч алдалгүй буцаана.
 *
 * ⚠️ Шинэ бүс нэмэгдээд бүлэгт бүртгэгдээгүй бол «Бусад» бүлэгт орж
 *    хэрэглэгчид харагдана — чимээгүй алга болохгүй.
 */
export function groupRegions<T extends GroupedRegion>(
  regions: T[],
): Array<{ group: BodyGroup; regions: T[] }> {
  const byId = new Map(regions.map((region) => [region.id, region]));
  const used = new Set<string>();
  const result: Array<{ group: BodyGroup; regions: T[] }> = [];

  for (const group of BODY_GROUPS) {
    const items: T[] = [];
    for (const regionId of group.regionIds) {
      const region = byId.get(regionId);
      if (region) {
        items.push(region);
        used.add(regionId);
      }
    }
    if (items.length > 0) result.push({ group, regions: items });
  }

  const leftovers = regions.filter((region) => !used.has(region.id));
  if (leftovers.length > 0) {
    result.push({
      group: { id: 'other', labelMn: 'Бусад', regionIds: leftovers.map((r) => r.id) },
      regions: leftovers,
    });
  }

  return result;
}
