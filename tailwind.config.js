/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        canvas: '#F6F6F7',
        surface: '#FFFFFF',
        subtle: '#EFEFF1',
        borderSoft: '#E4E4E7',
        borderStrong: '#D4D4D8',
        ink: {
          primary: '#111111',
          secondary: '#52525B',
          muted: '#71717A',
        },
        brand: {
          DEFAULT: '#F47A1F',
          hover: '#DC6A14',
          soft: '#FFF3E8',
          border: '#FCD9B8',
        },
        jet: {
          DEFAULT: '#111111',
          soft: '#1F1F23',
        },
      },
      fontFamily: {
        display: ['"Montserrat"', 'system-ui', 'sans-serif'],
        sans: ['"Montserrat"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 3px rgba(17, 17, 17, 0.04), 0 6px 20px -8px rgba(17, 17, 17, 0.06)',
        cardHover: '0 4px 12px rgba(17, 17, 17, 0.06), 0 12px 28px -10px rgba(244, 122, 31, 0.12)',
        softModal: '0 24px 48px -12px rgba(17, 17, 17, 0.2)',
        orangeGlow: '0 6px 18px -4px rgba(244, 122, 31, 0.4)',
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-out',
        'slide-up': 'slideUp 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
        'slide-left': 'slideLeft 0.24s cubic-bezier(0.16, 1, 0.3, 1)',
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
