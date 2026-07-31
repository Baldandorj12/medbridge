/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  БИЕИЙН ЗУРАГЛАЛЫН СОНГОЛТЫН ТАЛБАЙ (hit area)
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  ── Хэрхэн гаргаж авсан бэ ──
 *  Таамаглаагүй. `apps/web/public/body/*.png` зурагнуудын пиксэлийг мөр
 *  тус бүрээр уншиж дүрсийн хүрээг хэмжсэн. Доорх тайлбар дахь тоонууд
 *  бол тэрхүү хэмжилтийн үр дүн.
 *
 *  ── Координатын систем ──
 *  Бүх утга ЗУРГИЙН хэмжээнээс хувиар (0–100). y тэнхлэг доошоо.
 *  SVG нь `viewBox="0 0 100 100"` + `preserveAspectRatio="none"`-той тул
 *  контейнерийн харьцаа зургийнхтай тэнцүү байхад яг таарна.
 *
 *  ── ⚠️ ЗҮҮН/БАРУУН — КЛИНИКИЙН ЧУХАЛ ЗААЛТ ──
 *  Нэршил нь ӨВЧТӨНИЙ талыг заана (эмнэлгийн стандарт), харагчийнхыг биш.
 *
 *    • УРД харагдац: өвчтөн бидэн рүү харна → өвчтөний БАРУУН тал нь
 *      дэлгэц дээр ЗҮҮН талд харагдана.
 *    • АР харагдац: өвчтөн нуруугаа харуулна → өвчтөний ЗҮҮН тал нь
 *      дэлгэц дээр ЗҮҮН талд харагдана.
 *
 *  Энэ ялгааг андуурвал эмч буруу талын эрхтэнд дүгнэлт өгнө.
 *  Тестээр хамгаалсан (`bodyHitAreas.test.ts`).
 *
 *  ── Тохируулах заавар ──
 *  Аль нэг бүс таарахгүй байвал энэ файлын тоог засна. DB дахин seed
 *  хийх шаардлагагүй — эдгээр нь кодод байна.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export type HitShape =
  | { type: 'polygon'; points: Array<[number, number]> }
  | { type: 'ellipse'; cx: number; cy: number; rx: number; ry: number }
  | { type: 'multiEllipse'; items: Array<{ cx: number; cy: number; rx: number; ry: number }> };

export interface HitRegion {
  regionId: string;
  shape: HitShape;
  /** Давхцсан үед аль нь дээр байхыг тодорхойлно. Их тоо = дээр. */
  layer?: number;
}

export type BodyView = 'body-front' | 'body-back' | 'head-front';

const ell = (cx: number, cy: number, rx: number, ry: number): HitShape => ({
  type: 'ellipse',
  cx,
  cy,
  rx,
  ry,
});
const poly = (...points: Array<[number, number]>): HitShape => ({ type: 'polygon', points });
const multi = (...items: Array<[number, number, number, number]>): HitShape => ({
  type: 'multiEllipse',
  items: items.map(([cx, cy, rx, ry]) => ({ cx, cy, rx, ry })),
});

// ═══════════════════════════════════════════════════════════════════════════
//  УРД ХАРАГДАЦ — body-front.png (900×1200)
//
//  ХЭМЖСЭН ХҮРЭЭ:
//    толгой   y  8–18   x 45–55
//    хүзүү    y 18–22
//    мөр      y 23–26   x 35–65
//    цээж     y 26–35   их бие x 41–59
//    бэлхүүс  y 38–44   их бие x 43–59
//    аарц     y 46–52   x 40–61
//    цавь     y ≈53
//    гуя      y 54–68   баруун 38–48 · зүүн 52–62
//    өвдөг    y 68–72
//    шилбэ    y 72–86
//    шагай    y 86–92 (дүрс 92%-д дуусна)
//
//  ⚠️ Дэлгэцийн ЗҮҮН тал = өвчтөний БАРУУН тал
// ═══════════════════════════════════════════════════════════════════════════

const BODY_FRONT: HitRegion[] = [
  // ── Толгой, хүзүү ──
  { regionId: 'head', shape: ell(50, 13, 5.5, 5), layer: 2 },
  { regionId: 'neck', shape: poly([46.5, 18], [53.5, 18], [54, 22], [46, 22]), layer: 2 },

  // ── Мөр, цээж ──
  { regionId: 'right_shoulder', shape: ell(38, 25, 4.5, 3.2), layer: 3 },
  { regionId: 'left_shoulder', shape: ell(62, 25, 4.5, 3.2), layer: 3 },
  { regionId: 'chest', shape: poly([41, 26], [59, 26], [59, 35], [41, 35]), layer: 1 },
  { regionId: 'sternum', shape: poly([48, 26], [52, 26], [52, 35], [48, 35]), layer: 3 },
  {
    regionId: 'right_breast',
    shape: poly([41, 28], [49.5, 28], [49.5, 34], [42, 35], [40, 31]),
    layer: 2,
  },
  {
    regionId: 'left_breast',
    shape: poly([50.5, 28], [59, 28], [60, 31], [58, 35], [50.5, 34]),
    layer: 2,
  },
  { regionId: 'ribs', shape: multi([44, 35.5, 3.5, 2], [56, 35.5, 3.5, 2]), layer: 2 },

  // ── Хэвлий ──
  { regionId: 'upper_abdomen', shape: poly([42, 36], [58, 36], [58.5, 42], [41.5, 42]), layer: 1 },
  { regionId: 'epigastric', shape: ell(50, 37.5, 4, 2.2), layer: 3 },
  { regionId: 'ruq', shape: poly([42, 36.5], [49.5, 36.5], [49.5, 42], [42, 42]), layer: 2 },
  { regionId: 'luq', shape: poly([50.5, 36.5], [58, 36.5], [58, 42], [50.5, 42]), layer: 2 },
  {
    regionId: 'lower_abdomen',
    shape: poly([42, 42.5], [58, 42.5], [58.5, 49], [41.5, 49]),
    layer: 1,
  },
  { regionId: 'navel', shape: ell(50, 43.5, 1.8, 1.5), layer: 4 },
  { regionId: 'rlq', shape: poly([42, 44], [49.5, 44], [49.5, 49], [42, 49]), layer: 2 },
  { regionId: 'llq', shape: poly([50.5, 44], [58, 44], [58, 49], [50.5, 49]), layer: 2 },
  { regionId: 'suprapubic', shape: ell(50, 50.5, 5, 1.8), layer: 3 },

  // ── Аарц ──
  { regionId: 'genital', shape: poly([47, 52], [53, 52], [54, 55], [46, 55]), layer: 3 },
  { regionId: 'right_groin', shape: poly([41, 49], [47, 51.5], [44, 55], [39, 52]), layer: 2 },
  { regionId: 'left_groin', shape: poly([53, 51.5], [59, 49], [61, 52], [56, 55]), layer: 2 },

  // ── Гар: дэлгэцийн ЗҮҮН = өвчтөний БАРУУН ──
  {
    regionId: 'right_upper_arm',
    shape: poly([34.5, 25.5], [40, 26.5], [37.5, 36], [32.5, 35]),
    layer: 2,
  },
  { regionId: 'right_elbow', shape: ell(34, 38, 3, 2.4), layer: 3 },
  { regionId: 'right_forearm', shape: poly([30, 40], [35, 40.5], [31, 47], [26, 46]), layer: 2 },
  { regionId: 'right_wrist_hand', shape: ell(26.5, 50.5, 3.5, 3.5), layer: 3 },

  {
    regionId: 'left_upper_arm',
    shape: poly([60, 26.5], [65.5, 25.5], [67.5, 35], [62.5, 36]),
    layer: 2,
  },
  { regionId: 'left_elbow', shape: ell(66, 38, 3, 2.4), layer: 3 },
  { regionId: 'left_forearm', shape: poly([65, 40.5], [70, 40], [74, 46], [69, 47]), layer: 2 },
  { regionId: 'left_wrist_hand', shape: ell(73.5, 50.5, 3.5, 3.5), layer: 3 },

  // ── Хөл ──
  { regionId: 'right_hip', shape: ell(43, 49.5, 3.5, 2.8), layer: 2 },
  { regionId: 'left_hip', shape: ell(57, 49.5, 3.5, 2.8), layer: 2 },
  { regionId: 'right_thigh', shape: poly([39, 55], [48, 55], [46, 67], [39.5, 67]), layer: 1 },
  { regionId: 'left_thigh', shape: poly([52, 55], [61, 55], [60.5, 67], [54, 67]), layer: 1 },
  { regionId: 'right_knee', shape: ell(41.5, 70, 3.5, 2.6), layer: 3 },
  { regionId: 'left_knee', shape: ell(58.5, 70, 3.5, 2.6), layer: 3 },
  { regionId: 'right_shin', shape: poly([38, 73], [44, 73], [42, 85], [38.5, 85]), layer: 1 },
  { regionId: 'left_shin', shape: poly([56, 73], [62.5, 73], [61.5, 85], [58, 85]), layer: 1 },
  { regionId: 'right_ankle_foot', shape: ell(40, 88, 3, 2.5), layer: 3 },
  { regionId: 'left_ankle_foot', shape: ell(60, 88, 3, 2.5), layer: 3 },
  { regionId: 'toes', shape: multi([39.5, 91, 3, 1.8], [60.5, 91, 3, 1.8]), layer: 4 },
];

// ═══════════════════════════════════════════════════════════════════════════
//  АР ХАРАГДАЦ — body-back.png (900×1200)
//  Ижил араг ясны хэмжээ. ⚠️ Дэлгэцийн ЗҮҮН тал = өвчтөний ЗҮҮН тал.
// ═══════════════════════════════════════════════════════════════════════════

const BODY_BACK: HitRegion[] = [
  { regionId: 'head_back', shape: ell(50, 13, 5.5, 5), layer: 2 },
  { regionId: 'back_neck', shape: poly([46, 18], [54, 18], [55, 22], [45, 22]), layer: 2 },

  { regionId: 'left_shoulder', shape: ell(38, 25, 4.5, 3.2), layer: 3 },
  { regionId: 'right_shoulder', shape: ell(62, 25, 4.5, 3.2), layer: 3 },

  { regionId: 'upper_back', shape: poly([41, 26], [59, 26], [59, 36], [41, 36]), layer: 1 },
  { regionId: 'scapula', shape: multi([44, 30, 4, 3.5], [56, 30, 4, 3.5]), layer: 2 },
  { regionId: 'spine', shape: poly([48.2, 25], [51.8, 25], [51.8, 49], [48.2, 49]), layer: 4 },
  { regionId: 'mid_back', shape: poly([42, 36.5], [58, 36.5], [58.5, 42], [41.5, 42]), layer: 1 },
  { regionId: 'kidney', shape: multi([45, 39, 3.2, 2.8], [55, 39, 3.2, 2.8]), layer: 3 },
  { regionId: 'flank', shape: multi([40.5, 40, 2.8, 4], [59.5, 40, 2.8, 4]), layer: 3 },
  { regionId: 'lower_back', shape: poly([42, 42.5], [58, 42.5], [58.5, 49], [41.5, 49]), layer: 1 },
  { regionId: 'tailbone', shape: ell(50, 51, 2.5, 2), layer: 4 },

  { regionId: 'left_buttock', shape: poly([41, 49.5], [49.5, 49.5], [49.5, 56], [41, 55]), layer: 2 },
  { regionId: 'right_buttock', shape: poly([50.5, 49.5], [59, 49.5], [59, 55], [50.5, 56]), layer: 2 },

  { regionId: 'hamstring_l', shape: poly([39, 57], [48, 57], [46, 67], [39.5, 67]), layer: 1 },
  { regionId: 'hamstring_r', shape: poly([52, 57], [61, 57], [60.5, 67], [54, 67]), layer: 1 },
  { regionId: 'knee_back', shape: multi([41.5, 70, 3.5, 2.6], [58.5, 70, 3.5, 2.6]), layer: 3 },
  { regionId: 'left_calf', shape: poly([38, 73], [44, 73], [42, 84], [38.5, 84]), layer: 1 },
  { regionId: 'right_calf', shape: poly([56, 73], [62.5, 73], [61.5, 84], [58, 84]), layer: 1 },
  { regionId: 'achilles', shape: multi([40, 87, 2.2, 2.2], [60, 87, 2.2, 2.2]), layer: 3 },
  { regionId: 'left_heel', shape: ell(39.5, 91, 3, 2.2), layer: 3 },
  { regionId: 'right_heel', shape: ell(60.5, 91, 3, 2.2), layer: 3 },
];

// ═══════════════════════════════════════════════════════════════════════════
//  ТОЛГОЙН ХАРАГДАЦ — head-front.png (900×900)
//
//  ХЭМЖСЭН ХҮРЭЭ:
//    толгойн орой  y ≈15
//    хамгийн өргөн y 25–32   x 34–66
//    эрүү          y ≈51
//    хүзүү         y 52–62   x 40–65
//    мөр эхлэх     y ≈63
//    цээж          y 65–95
//
//  ⚠️ Зураг нь ЗӨВХӨН нүүр биш — толгой + мөр + цээж. Нүүр нь кадрын
//     дээд гуравны хоёрыг эзэлнэ. Дэлгэцийн ЗҮҮН = өвчтөний БАРУУН.
// ═══════════════════════════════════════════════════════════════════════════

const HEAD_FRONT: HitRegion[] = [
  { regionId: 'scalp', shape: ell(50, 20, 14, 5.5), layer: 1 },
  { regionId: 'forehead', shape: poly([38, 22.5], [62, 22.5], [64, 30], [36, 30]), layer: 2 },
  { regionId: 'temple', shape: multi([36, 29, 3, 4], [64, 29, 3, 4]), layer: 3 },

  { regionId: 'eyes', shape: poly([37, 30.5], [63, 30.5], [62, 35.5], [38, 35.5]), layer: 2 },
  { regionId: 'right_eye', shape: ell(43.5, 33, 4.5, 2.2), layer: 3 },
  { regionId: 'left_eye', shape: ell(56.5, 33, 4.5, 2.2), layer: 3 },

  { regionId: 'ears', shape: multi([34, 35, 2.5, 4.5], [66, 35, 2.5, 4.5]), layer: 3 },
  { regionId: 'nose', shape: poly([47.5, 31], [52.5, 31], [54.5, 40], [45.5, 40]), layer: 3 },
  { regionId: 'cheek', shape: multi([41, 38.5, 4, 3.5], [59, 38.5, 4, 3.5]), layer: 2 },

  { regionId: 'mouth', shape: poly([44, 42.5], [56, 42.5], [56.5, 46.5], [43.5, 46.5]), layer: 3 },
  { regionId: 'teeth', shape: poly([45.5, 43.5], [54.5, 43.5], [54.5, 45.5], [45.5, 45.5]), layer: 4 },
  {
    regionId: 'jaw',
    shape: poly([39, 43.5], [61, 43.5], [58, 50], [50, 55], [42, 50]),
    layer: 2,
  },

  { regionId: 'neck', shape: poly([43, 52.5], [57, 52.5], [58, 62], [42, 62]), layer: 1 },
  { regionId: 'throat', shape: ell(50, 57, 3.5, 3), layer: 3 },
  { regionId: 'neck_side', shape: multi([43.5, 58, 2.5, 3.5], [56.5, 58, 2.5, 3.5]), layer: 2 },
  { regionId: 'collarbone', shape: poly([38, 63.5], [62, 63.5], [61, 67], [39, 67]), layer: 2 },
];

export const BODY_HIT_AREAS: Record<BodyView, HitRegion[]> = {
  'body-front': BODY_FRONT,
  'body-back': BODY_BACK,
  'head-front': HEAD_FRONT,
};

/** Зурган дээр сонгох боломжтой бүх бүсийн ID. */
export function mappableRegionIds(): Set<string> {
  const ids = new Set<string>();
  for (const regions of Object.values(BODY_HIT_AREAS)) {
    for (const region of regions) ids.add(region.regionId);
  }
  return ids;
}

/** Тухайн харагдацын бүсүүд, давхаргаар эрэмбэлэгдсэн (доод нь эхэнд зурагдана). */
export function hitAreasForView(view: BodyView): HitRegion[] {
  return [...BODY_HIT_AREAS[view]].sort((a, b) => (a.layer ?? 1) - (b.layer ?? 1));
}
