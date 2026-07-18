/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          50: '#eef4ff',
          100: '#dbe7fe',
          200: '#bfd6fe',
          300: '#93bafd',
          400: '#5f94fa',
          500: '#3b6ff5',
          600: '#254dea',
          700: '#1d3bd6',
          800: '#1e32ad',
          900: '#1e2f88',
          950: '#161d4f',
        },
        secondary: {
          50: '#f6f3ff',
          100: '#ede7fe',
          200: '#ddd3fd',
          300: '#c3aefa',
          400: '#a37ff5',
          500: '#8752ed',
          600: '#7633e0',
          700: '#6624c4',
          800: '#551fa0',
          900: '#471c81',
          950: '#2c0f56',
        },
      },
      fontFamily: {
        display: ['"Sora"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        glass: '0 8px 32px 0 rgba(31, 41, 100, 0.10)',
        'glass-dark': '0 8px 32px 0 rgba(0, 0, 0, 0.45)',
        soft: '0 2px 20px rgba(30, 41, 59, 0.06)',
        glow: '0 0 40px rgba(59, 111, 245, 0.25)',
      },
      backdropBlur: {
        xs: '2px',
      },
      borderRadius: {
        xl2: '1.25rem',
        xl3: '1.75rem',
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.5s ease-out forwards',
        'scale-in': 'scaleIn 0.3s ease-out forwards',
        shimmer: 'shimmer 1.8s infinite linear',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: 0 }, '100%': { opacity: 1 } },
        slideUp: {
          '0%': { opacity: 0, transform: 'translateY(16px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
        scaleIn: {
          '0%': { opacity: 0, transform: 'scale(0.95)' },
          '100%': { opacity: 1, transform: 'scale(1)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
      },
      backgroundImage: {
        'gradient-primary': 'linear-gradient(135deg, #3b6ff5 0%, #8752ed 100%)',
        'gradient-mesh': 'radial-gradient(at 0% 0%, rgba(59,111,245,0.15) 0px, transparent 50%), radial-gradient(at 100% 0%, rgba(135,82,237,0.15) 0px, transparent 50%), radial-gradient(at 100% 100%, rgba(59,111,245,0.1) 0px, transparent 50%)',
      },
    },
  },
  plugins: [],
}
