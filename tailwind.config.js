/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: {
          DEFAULT: '#222220',
          soft: '#2B2B28',
          deep: '#1C1C1A',
        },
        gold: {
          DEFAULT: '#F8D55C',
          hover: '#F2CA3D',
          soft: 'rgba(248, 213, 92, 0.25)',
        },
        mint: {
          bg: 'rgba(134, 214, 152, 0.35)',
          text: '#1E6B38',
        },
        taupe: {
          ink: '#5C5850',
          muted: '#6E6960',
        },
        // Keep compatibility aliases for existing inner module views
        canvas: 'rgba(255, 250, 242, 0.48)',
        surface: 'rgba(255, 252, 247, 0.62)',
        subtle: 'rgba(34, 34, 32, 0.06)',
        borderSoft: 'rgba(255, 255, 255, 0.58)',
        borderStrong: 'rgba(34, 34, 32, 0.14)',
        ink: {
          primary: '#1C1C1A',
          secondary: '#5C5850',
          muted: '#6E6960',
        },
      },
      fontFamily: {
        display: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        shell: '0 24px 80px -20px rgba(28, 24, 18, 0.28), inset 0 1px 0 rgba(255, 255, 255, 0.72)',
        glassCard: '0 8px 32px -12px rgba(28, 24, 18, 0.10), inset 0 1px 0 rgba(255, 255, 255, 0.65)',
        darkPanel: '0 18px 42px -10px rgba(0, 0, 0, 0.28)',
        softModal: '0 24px 60px -12px rgba(28, 24, 18, 0.28)',
      },
      animation: {
        'fade-in': 'fadeIn 0.22s ease-out',
        'slide-up': 'slideUp 0.26s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-left': 'slideLeft 0.26s cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        slideLeft: {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
      },
    },
  },
  plugins: [],
};
