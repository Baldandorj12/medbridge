/**
 * Seed-д ашиглах лавлагааны өгөгдөл — прототипт байгаагүй, гараар зохиосон хэсэг.
 *
 * Прототипт хоёр өөр бүсийн нэршил зэрэгцэн оршиж байсан:
 *   • `region-catalog.json` — ДҮРСЛЭЛИЙН бүсүүд (`upper_abdomen`, `left_breast`)
 *   • `symptoms-mn.js`      — ШИНЖ ТЭМДГИЙН бүсүүд (`upper_abd`, `breast_l`)
 * Энд хоёрыг нэгтгэж, нэг цэгт нэгдсэн ID тогтооно.
 */

// ═══════════════════════════════════════════════════════════════════════════
//  ТАСАГ
// ═══════════════════════════════════════════════════════════════════════════

export const DEPARTMENTS = [
  { id: 'general-internal', nameMn: 'Дотрын ерөнхий', nameCn: '普通内科' },
  { id: 'gastroenterology', nameMn: 'Гастроэнтерологи', nameCn: '消化科' },
  { id: 'hepatology', nameMn: 'Элэгний эмгэг судлал', nameCn: '肝病科' },
  { id: 'cardiology', nameMn: 'Зүрх судас', nameCn: '心血管科' },
  { id: 'pulmonology', nameMn: 'Амьсгалын эрхтэн', nameCn: '呼吸科' },
  { id: 'neurology', nameMn: 'Мэдрэл', nameCn: '神经内科' },
  { id: 'endocrinology', nameMn: 'Дотоод шүүрэл', nameCn: '内分泌科' },
  { id: 'nephrology', nameMn: 'Бөөрний эмгэг', nameCn: '肾内科' },
  { id: 'urology', nameMn: 'Шээс бэлгийн зам', nameCn: '泌尿外科' },
  { id: 'gynecology', nameMn: 'Эмэгтэйчүүд', nameCn: '妇科' },
  { id: 'orthopedics', nameMn: 'Яс үе', nameCn: '骨科' },
  { id: 'general-surgery', nameMn: 'Ерөнхий мэс засал', nameCn: '普外科' },
  { id: 'vascular-surgery', nameMn: 'Судасны мэс засал', nameCn: '血管外科' },
  { id: 'breast-surgery', nameMn: 'Хөхний эмгэг', nameCn: '乳腺外科' },
  { id: 'oncology', nameMn: 'Хавдар судлал', nameCn: '肿瘤科' },
  { id: 'dermatology', nameMn: 'Арьс өвчин', nameCn: '皮肤科' },
  { id: 'ophthalmology', nameMn: 'Нүд', nameCn: '眼科' },
  { id: 'ent', nameMn: 'Чих хамар хоолой', nameCn: '耳鼻喉科' },
  { id: 'dentistry', nameMn: 'Шүд', nameCn: '口腔科' },
  { id: 'psychiatry', nameMn: 'Сэтгэц', nameCn: '精神科' },
] as const;

// ═══════════════════════════════════════════════════════════════════════════
//  БҮСИЙН ID НЭГТГЭЛ
// ═══════════════════════════════════════════════════════════════════════════

/**
 * `symptoms-mn.js` дахь түлхүүр → `region-catalog.json` дахь нэгдсэн ID.
 * Энд байхгүй түлхүүр нь өөрөө нэгдсэн ID болно.
 */
export const SYMPTOM_KEY_TO_REGION_ID: Record<string, string> = {
  upper_abd: 'upper_abdomen',
  lower_abd: 'lower_abdomen',
  breast_l: 'left_breast',
  breast_r: 'right_breast',
  neck_front: 'neck',
  neck_back: 'back_neck',
  l_shoulder: 'left_shoulder',
  r_shoulder: 'right_shoulder',
  shoulder_l: 'left_shoulder',
  shoulder_r: 'right_shoulder',
  groin_l: 'left_groin',
  groin_r: 'right_groin',
  l_upper_arm: 'left_upper_arm',
  r_upper_arm: 'right_upper_arm',
  l_elbow: 'left_elbow',
  r_elbow: 'right_elbow',
  l_forearm: 'left_forearm',
  r_forearm: 'right_forearm',
  l_hand: 'left_wrist_hand',
  r_hand: 'right_wrist_hand',
  arm_back_l: 'left_upper_arm',
  arm_back_r: 'right_upper_arm',
  hip_l: 'left_hip',
  hip_r: 'right_hip',
  thigh_l: 'left_thigh',
  thigh_r: 'right_thigh',
  knee_l: 'left_knee',
  knee_r: 'right_knee',
  shin_l: 'left_shin',
  shin_r: 'right_shin',
  calf_l: 'left_calf',
  calf_r: 'right_calf',
  heel_l: 'left_heel',
  heel_r: 'right_heel',
  ankle_l: 'left_ankle_foot',
  ankle_r: 'right_ankle_foot',
  buttock_l: 'left_buttock',
  buttock_r: 'right_buttock',

  // Gateway бүсүүд — дүрслэлийн эцэг бүс рүү нэгтгэнэ
  neck_gw: 'neck',
  chest_gw: 'chest',
  abd_gw: 'upper_abdomen',
  pelvis_gw: 'lower_abdomen',
  back_gw: 'lower_back',
  glute_gw: 'left_buttock',
  legs_back_gw: 'legs_gw',
};

/**
 * Зөвхөн шинж тэмдгийн санд байдаг, дүрслэлийн каталогт байхгүй бүсүүд.
 * Ихэнх нь клиникийн хувьд чухал (ruq, flank, general…) тул хадгална.
 * `hitArea` байхгүй — жагсаалтаас эсвэл эцэг бүсээр дамжин сонгоно.
 */
export const EXTRA_REGIONS: Array<{
  id: string;
  view: string;
  nameMn: string;
  nameLatin: string;
  parentId?: string;
}> = [
  // Толгой, нүүр
  { id: 'temple', view: 'head-front', nameMn: 'Чамархай', nameLatin: 'Temple', parentId: 'head' },
  { id: 'cheek', view: 'head-front', nameMn: 'Хацар', nameLatin: 'Cheek', parentId: 'head' },
  { id: 'teeth', view: 'head-front', nameMn: 'Шүд, буйл', nameLatin: 'Teeth and gums', parentId: 'mouth' },
  { id: 'face_gen', view: 'head-front', nameMn: 'Нүүр — ерөнхий', nameLatin: 'Face general', parentId: 'head' },
  { id: 'head_back', view: 'body-back', nameMn: 'Толгойн ар', nameLatin: 'Back of head' },

  // Хүзүү
  { id: 'throat', view: 'upper-body-front', nameMn: 'Хоолой', nameLatin: 'Throat', parentId: 'neck' },
  { id: 'neck_side', view: 'upper-body-front', nameMn: 'Хүзүүний хажуу', nameLatin: 'Side of neck', parentId: 'neck' },
  { id: 'thyroid', view: 'upper-body-front', nameMn: 'Бамбай булчирхай', nameLatin: 'Thyroid', parentId: 'neck' },
  { id: 'collarbone', view: 'upper-body-front', nameMn: 'Эгэм', nameLatin: 'Collarbone' },
  { id: 'armpit', view: 'upper-body-front', nameMn: 'Суга', nameLatin: 'Armpit' },

  // Хэвлий — квадрантууд
  { id: 'ruq', view: 'torso-front', nameMn: 'Баруун дээд хэвлий', nameLatin: 'Right upper quadrant', parentId: 'upper_abdomen' },
  { id: 'luq', view: 'torso-front', nameMn: 'Зүүн дээд хэвлий', nameLatin: 'Left upper quadrant', parentId: 'upper_abdomen' },
  { id: 'rlq', view: 'abdomen-pelvis-front', nameMn: 'Баруун доод хэвлий', nameLatin: 'Right lower quadrant', parentId: 'lower_abdomen' },
  { id: 'llq', view: 'abdomen-pelvis-front', nameMn: 'Зүүн доод хэвлий', nameLatin: 'Left lower quadrant', parentId: 'lower_abdomen' },
  { id: 'flank', view: 'torso-back', nameMn: 'Бүсэлхий, хажуу', nameLatin: 'Flank' },
  { id: 'kidney', view: 'torso-back', nameMn: 'Бөөрний хэсэг', nameLatin: 'Kidney area' },

  // Нуруу
  { id: 'scapula', view: 'torso-back', nameMn: 'Далны яс', nameLatin: 'Scapula' },
  { id: 'mid_back', view: 'torso-back', nameMn: 'Нурууны дунд', nameLatin: 'Mid back' },
  { id: 'tailbone', view: 'torso-back', nameMn: 'Ооц', nameLatin: 'Tailbone' },

  // Мөч
  { id: 'hip_front', view: 'legs-front', nameMn: 'Ташаа', nameLatin: 'Hip' },
  { id: 'hamstring_l', view: 'legs-back', nameMn: 'Зүүн гуяны ар', nameLatin: 'Left hamstring' },
  { id: 'hamstring_r', view: 'legs-back', nameMn: 'Баруун гуяны ар', nameLatin: 'Right hamstring' },
  { id: 'knee_back', view: 'legs-back', nameMn: 'Өвдөгний ар', nameLatin: 'Back of knee' },
  { id: 'achilles', view: 'legs-back', nameMn: 'Шилбэн шөрмөс', nameLatin: 'Achilles tendon' },
  { id: 'toes', view: 'legs-front', nameMn: 'Хөлийн хуруу', nameLatin: 'Toes' },
  { id: 'legs_gw', view: 'legs-front', nameMn: 'Хөл — ерөнхий', nameLatin: 'Legs general' },

  // Бие даасан (биеийн бүс биш) — жагсаалтаас сонгоно
  { id: 'general', view: 'body-front', nameMn: 'Бүх биеийн шинж', nameLatin: 'General / systemic' },
  { id: 'skin', view: 'body-front', nameMn: 'Арьс', nameLatin: 'Skin' },
  { id: 'mental', view: 'body-front', nameMn: 'Сэтгэл санаа, нойр', nameLatin: 'Mental health and sleep' },
];

/** Каталогийн англи нэрийн монгол орчуулга. */
export const REGION_LABELS_MN: Record<string, string> = {
  head: 'Толгой',
  scalp: 'Толгойн арьс',
  forehead: 'Дух',
  eyes: 'Нүд',
  left_eye: 'Зүүн нүд',
  right_eye: 'Баруун нүд',
  ears: 'Чих',
  nose: 'Хамар',
  mouth: 'Ам, уруул, хэл',
  jaw: 'Эрүү',
  neck: 'Хүзүү',
  back_neck: 'Хүзүүний ар',

  left_shoulder: 'Зүүн мөр',
  right_shoulder: 'Баруун мөр',
  sternum: 'Өвчүү',
  chest: 'Цээж',
  ribs: 'Хавирга',
  left_breast: 'Зүүн хөх',
  right_breast: 'Баруун хөх',

  epigastric: 'Гүдэс (хэвлийн дээд төв)',
  upper_abdomen: 'Хэвлийн дээд хэсэг',
  navel: 'Хүйс',
  lower_abdomen: 'Хэвлийн доод хэсэг',
  suprapubic: 'Давсагны хэсэг',
  genital: 'Бэлэг эрхтэн',
  left_groin: 'Зүүн цавь',
  right_groin: 'Баруун цавь',

  left_upper_arm: 'Зүүн дээд гар',
  right_upper_arm: 'Баруун дээд гар',
  left_elbow: 'Зүүн тохой',
  right_elbow: 'Баруун тохой',
  left_forearm: 'Зүүн шуу',
  right_forearm: 'Баруун шуу',
  left_wrist_hand: 'Зүүн бугуй, гар',
  right_wrist_hand: 'Баруун бугуй, гар',

  left_hip: 'Зүүн ташаа',
  right_hip: 'Баруун ташаа',
  left_thigh: 'Зүүн гуя',
  right_thigh: 'Баруун гуя',
  left_knee: 'Зүүн өвдөг',
  right_knee: 'Баруун өвдөг',
  left_shin: 'Зүүн шилбэ',
  right_shin: 'Баруун шилбэ',
  left_calf: 'Зүүн тугал',
  right_calf: 'Баруун тугал',
  left_ankle_foot: 'Зүүн шагай, тавхай',
  right_ankle_foot: 'Баруун шагай, тавхай',
  left_heel: 'Зүүн өсгий',
  right_heel: 'Баруун өсгий',

  upper_back: 'Нурууны дээд хэсэг',
  spine: 'Нуруу, нугалам',
  lower_back: 'Нурууны доод хэсэг',
  left_buttock: 'Зүүн өгзөг',
  right_buttock: 'Баруун өгзөг',
};

// ═══════════════════════════════════════════════════════════════════════════
//  ЭМНЭЛГИЙН ТАСГИЙН ХҮЧ
// ═══════════════════════════════════════════════════════════════════════════

/**
 * ⚠️ MOCK: тасгийн хүчний оноо (0–100) нь ТААМАГЛАЛ.
 *    Бодит эх сурвалжаас баталгаажуулах хүртэл эмнэлгийн эрэмбэлэлт
 *    заавал "баталгаажаагүй" шошготой харагдана.
 */
export const HOSPITAL_DEPARTMENT_MAP: Record<
  string,
  Array<{ departmentId: string; strength: number }>
> = {
  // 复旦大学附属中山医院 — Жуншань
  'hospital-1': [
    { departmentId: 'gastroenterology', strength: 95 },
    { departmentId: 'hepatology', strength: 92 },
    { departmentId: 'cardiology', strength: 88 },
    { departmentId: 'general-surgery', strength: 80 },
    { departmentId: 'oncology', strength: 78 },
    { departmentId: 'general-internal', strength: 75 },
  ],
  // 上海交通大学医学院附属瑞金医院 — Рүйжин
  'hospital-2': [
    { departmentId: 'endocrinology', strength: 95 },
    { departmentId: 'nephrology', strength: 85 },
    { departmentId: 'oncology', strength: 82 },
    { departmentId: 'general-internal', strength: 78 },
    { departmentId: 'gastroenterology', strength: 75 },
    { departmentId: 'cardiology', strength: 72 },
  ],
  // 上海市第一人民医院 — Нэгдүгээр нэгдсэн
  'hospital-3': [
    { departmentId: 'general-internal', strength: 80 },
    { departmentId: 'ophthalmology', strength: 88 },
    { departmentId: 'orthopedics', strength: 72 },
    { departmentId: 'gastroenterology', strength: 65 },
    { departmentId: 'ent', strength: 65 },
    { departmentId: 'dermatology', strength: 60 },
  ],
};
