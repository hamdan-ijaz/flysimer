/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./pages/**/*.{js,jsx}', './components/**/*.{js,jsx}'],
  theme: {
    extend: {
      screens: {
        xs: '480px',
      },
      colors: {
        bg: {
          primary: '#080D17',
          secondary: '#0F1624',
        },
        card: {
          DEFAULT: '#151D2D',
          hover: '#1C2639',
        },
        purple: {
          DEFAULT: '#5B5BF7',
          bright: '#7D74FF',
        },
        text: {
          main: '#F8FAFC',
          secondary: '#A7B0C0',
          muted: '#8D96A8',
        },
        border: {
          DEFAULT: '#273148',
        },
        success: '#22C55E',
      },
      backgroundImage: {
        'brand-gradient': 'linear-gradient(135deg, #4F46E5 0%, #7C6CFF 100%)',
        'brand-gradient-radial': 'radial-gradient(circle at 30% 30%, #7C6CFF 0%, #4F46E5 60%)',
      },
      fontFamily: {
        sans: ['var(--font-inter)', 'system-ui', 'sans-serif'],
        display: ['var(--font-sora)', 'var(--font-inter)', 'system-ui', 'sans-serif'],
      },
      maxWidth: {
        content: '1280px',
      },
      borderRadius: {
        card: '20px',
        capsule: '999px',
      },
      boxShadow: {
        glow: '0 0 60px -15px rgba(112, 103, 255, 0.45)',
        'glow-sm': '0 0 30px -10px rgba(112, 103, 255, 0.35)',
        soft: '0 10px 40px -12px rgba(0, 0, 0, 0.5)',
      },
      transitionDuration: {
        400: '400ms',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(24px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        floatSlow: {
          '0%, 100%': { transform: 'translateY(0)' },
          '50%': { transform: 'translateY(-12px)' },
        },
      },
      animation: {
        fadeUp: 'fadeUp 0.7s cubic-bezier(0.16, 1, 0.3, 1) both',
        fadeIn: 'fadeIn 0.8s ease both',
        floatSlow: 'floatSlow 6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
}
