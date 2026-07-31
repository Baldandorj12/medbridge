/**
 * ═══════════════════════════════════════════════════════════════════════════
 *  ДИЗАЙН ТОКЕН
 * ═══════════════════════════════════════════════════════════════════════════
 *
 *  ⚠️ ӨНГӨНИЙ УТГА — ЭМНЭЛГИЙН СИСТЕМИЙН ЧУХАЛ ДҮРЭМ
 *
 *  Өнгө бүр НЭГ утгатай. Утгыг холих нь аюултай:
 *
 *   • primary (индиго) — үйлдэл, навигаци, брэнд
 *   • success (ногоон) — БАТАЛГААЖСАН, дууссан, амжилттай
 *   • warning (шар)    — анхаарал татах, хараахан баталгаажаагүй
 *   • danger  (улаан)  — ЗӨВХӨН ЯАРАЛТАЙ ЭМНЭЛГИЙН ШИНЖ
 *
 *  Улаан өнгийг устгах товч, алдааны мессеж зэрэгт ХЭРЭГЛЭХГҮЙ. Хэрэглэгч
 *  улааныг өдөр тутам хараад дасвал жинхэнэ яаралтай анхааруулга
 *  анзаарагдахгүй өнгөрнө. Энэ нь амь насанд аюултай.
 *
 *  Алдаа, устгах үйлдэлд `ink` + тайлбар текст ашиглана.
 * ═══════════════════════════════════════════════════════════════════════════
 */

export const colors = {
  // ── Гол өнгө: индиго ──
  primary: '#2D4EF5',
  primaryDark: '#1E3AD1',
  primaryHover: '#2544DB',
  primarySoft: '#E8EDFF',
  primaryBorder: '#BFCCFF',

  // ── Амжилт / баталгаажсан ──
  success: '#12A67F',
  successDark: '#0D8163',
  successSoft: '#E9F7F2',
  successBorder: '#9FDCC8',

  // ── Анхаарал / баталгаажаагүй ──
  warning: '#F59E0B',
  warningDark: '#B77607',
  warningSoft: '#FFF7E8',
  warningBorder: '#FCE4B6',

  // ── ⚠️ ЗӨВХӨН яаралтай эмнэлгийн шинжид ──
  danger: '#E5484D',
  dangerDark: '#C43438',
  dangerSoft: '#FFEBEC',
  dangerBorder: '#F7B9BB',

  // ── Текст ──
  ink: '#141B34',
  inkMuted: '#6B7385',
  inkFaint: '#8A93A6',

  // ── Гадаргуу ──
  bg: '#FFFFFF',
  surface: '#FFFFFF',
  canvas: '#F4F6FB',
  line: '#E9ECF4',
  lineStrong: '#D8DEEA',

  // ── Хөгжүүлэлтийн тэмдэглэгээ (баталгаажаагүй өгөгдөл) ──
  mock: '#F6C445',
  mockSoft: '#FFF7E0',
} as const;

export const spacing = {
  xs: '4px',
  sm: '8px',
  md: '12px',
  lg: '16px',
  xl: '20px',
  '2xl': '24px',
  '3xl': '32px',
  '4xl': '40px',
} as const;

export const radius = {
  sm: '10px',
  md: '14px',
  lg: '18px',
  xl: '24px',
  pill: '999px',
} as const;

/** Зөөлөн, өнгөгүй сүүдэр — картыг дэвсгэрээс ялгахад. */
export const shadow = {
  card: '0 1px 2px rgba(20, 27, 52, 0.04), 0 2px 8px rgba(20, 27, 52, 0.04)',
  raised: '0 4px 16px rgba(20, 27, 52, 0.08)',
  sheet: '0 -8px 32px rgba(20, 27, 52, 0.12)',
  none: 'none',
} as const;

/**
 * ⚠️ ХҮРТЭЭМЖ (PRD §4.5): гол хэрэглэгч 40+ настай.
 * Хамгийн жижиг текст 13px. Үндсэн биет 15–16px.
 */
export const fontSize = {
  xs: '13px',
  sm: '14px',
  base: '15px',
  md: '16px',
  lg: '18px',
  xl: '22px',
  '2xl': '26px',
  '3xl': '32px',
} as const;

export const fontWeight = {
  normal: '500',
  medium: '600',
  bold: '700',
  extraBold: '800',
} as const;

/** ⚠️ Хүрэх талбайн доод хэмжээ — гар утсанд найдвартай дарахад. */
export const touchTarget = {
  min: '44px',
  comfortable: '52px',
  primary: '56px',
} as const;
