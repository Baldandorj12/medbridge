import { colors, fontSize, fontWeight, radius, shadow, spacing, touchTarget } from './tokens.js';

/**
 * Tailwind preset — токеныг класс болгож гаргана.
 *
 * Ашиглалт: `bg-primary`, `text-ink-muted`, `rounded-md`, `shadow-card`.
 *
 * ⚠️ `bg-danger` нь ЗӨВХӨН яаралтай эмнэлгийн шинжид. Дэлгэрэнгүйг
 *    `tokens.ts` дээрх тайлбараас үзнэ үү.
 */
const preset = {
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: colors.primary,
          dark: colors.primaryDark,
          hover: colors.primaryHover,
          soft: colors.primarySoft,
          border: colors.primaryBorder,
        },
        success: {
          DEFAULT: colors.success,
          dark: colors.successDark,
          soft: colors.successSoft,
          border: colors.successBorder,
        },
        warning: {
          DEFAULT: colors.warning,
          dark: colors.warningDark,
          soft: colors.warningSoft,
          border: colors.warningBorder,
        },
        danger: {
          DEFAULT: colors.danger,
          dark: colors.dangerDark,
          soft: colors.dangerSoft,
          border: colors.dangerBorder,
        },
        ink: {
          DEFAULT: colors.ink,
          muted: colors.inkMuted,
          faint: colors.inkFaint,
        },
        canvas: colors.canvas,
        surface: colors.surface,
        line: {
          DEFAULT: colors.line,
          strong: colors.lineStrong,
        },
        mock: {
          DEFAULT: colors.mock,
          soft: colors.mockSoft,
        },
      },
      borderRadius: radius,
      spacing: { ...spacing, ...touchTarget },
      boxShadow: shadow,
      fontSize,
      fontWeight,
      fontFamily: {
        sans: [
          'Inter',
          'Nunito',
          '-apple-system',
          'BlinkMacSystemFont',
          'Segoe UI',
          'system-ui',
          'sans-serif',
        ],
      },
    },
  },
};

export default preset;
