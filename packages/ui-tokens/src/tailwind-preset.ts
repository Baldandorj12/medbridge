import { colors, fontWeight, radius, spacing } from './tokens.js';

const preset = {
  theme: {
    extend: {
      colors: {
        ink: colors.ink,
        'ink-d': colors.inkDark,
        muted: colors.muted,
        line: colors.line,
        'line-d': colors.lineDark,
        p: colors.primary,
        'p-d': colors.primaryDark,
        'p-soft': colors.primarySoft,
        'p-bd': colors.primaryBorder,
        blue: colors.blue,
        'blue-d': colors.blueDark,
        'blue-soft': colors.blueSoft,
        'blue-bd': colors.blueBorder,
        or: colors.orange,
        'or-d': colors.orangeDark,
        'or-soft': colors.orangeSoft,
        'or-bd': colors.orangeBorder,
        red: colors.red,
        'red-d': colors.redDark,
        vio: colors.violet,
        'vio-d': colors.violetDark,
        'vio-soft': colors.violetSoft,
        'vio-bd': colors.violetBorder,
        wash: colors.wash,
      },
      borderRadius: radius,
      spacing,
      fontWeight,
      fontFamily: {
        sans: ['Nunito', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [
    ({ addComponents }: { addComponents: (components: Record<string, unknown>) => void }) => {
      addComponents({
        '.btn-3d': {
          borderBottomWidth: '4px',
          transform: 'translateY(0)',
          transition: 'transform 120ms ease, border-bottom-width 120ms ease',
        },
        '.btn-3d:active': {
          transform: 'translateY(4px)',
          borderBottomWidth: '0',
        },
      });
    },
  ],
};

export default preset;
