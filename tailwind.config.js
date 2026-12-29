/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: [
          'Manrope',
          'PingFang SC',
          'Hiragino Sans GB',
          'HarmonyOS Sans SC',
          'Noto Sans SC',
          'Microsoft YaHei UI',
          'sans-serif',
        ],
        mono: [
          'Geist Mono',
          'SFMono-Regular',
          'ui-monospace',
          'Menlo',
          'monospace',
        ],
      },
      colors: {
        canvas: 'var(--bg-canvas)',
        ink: {
          primary: 'var(--text-primary)',
          secondary: 'var(--text-secondary)',
          tertiary: 'var(--text-tertiary)',
          inverted: 'var(--text-inverted)',
        },
        brand: {
          jade: 'var(--accent-jade)',
          iris: 'var(--accent-iris)',
          sky: 'var(--accent-sky)',
          rose: 'var(--accent-rose)',
        },
      },
      transitionTimingFunction: {
        glass: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
      borderRadius: {
        glass: '24px',
        'glass-sm': '16px',
        'glass-xs': '12px',
      },
    },
  },
  plugins: [],
};
