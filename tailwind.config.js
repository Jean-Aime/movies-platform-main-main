/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#fff7ed', 100: '#ffedd5', 200: '#fed7aa', 300: '#fdba74',
          400: '#fb923c', 500: '#f97316', 600: '#ea6c0a', 700: '#c2570a',
          800: '#9a3e10', 900: '#7c3210',
        },
        surface: {
          900: '#0a0a0c', 800: '#111114', 700: '#18181c', 600: '#1f1f24',
          500: '#27272d', 400: '#303038', 300: '#3d3d47', 200: '#4a4a56',
        },
        neutral: {
          50: '#f8f8fa', 100: '#f0f0f3', 200: '#e2e2e8', 300: '#c8c8d2',
          400: '#9090a0', 500: '#6c6c7c', 600: '#505060', 700: '#3c3c4a',
          800: '#28282e', 900: '#18181c',
        },
        success: { 400: '#4ade80', 500: '#22c55e', 600: '#16a34a' },
        warning: { 400: '#fbbf24', 500: '#f59e0b', 600: '#d97706' },
        error: { 400: '#f87171', 500: '#ef4444', 600: '#dc2626' },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'hero-gradient': 'linear-gradient(to right, rgba(10,10,12,0.95) 30%, rgba(10,10,12,0.6) 60%, transparent 100%)',
        'hero-gradient-bottom': 'linear-gradient(to top, rgba(10,10,12,1) 0%, rgba(10,10,12,0.8) 30%, transparent 100%)',
        'card-gradient': 'linear-gradient(to top, rgba(10,10,12,0.95) 0%, transparent 60%)',
      },
      animation: {
        'shimmer': 'shimmer 1.5s infinite',
        'fade-in': 'fadeIn 0.3s ease-out',
        'slide-up': 'slideUp 0.4s ease-out',
      },
      keyframes: {
        shimmer: {
          '0%': { backgroundPosition: '-1000px 0' },
          '100%': { backgroundPosition: '1000px 0' },
        },
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
      },
      boxShadow: {
        'glow': '0 0 20px rgba(249,115,22,0.3)',
        'glow-lg': '0 0 40px rgba(249,115,22,0.4)',
        'card': '0 4px 24px rgba(0,0,0,0.6)',
        'card-hover': '0 8px 40px rgba(0,0,0,0.8)',
      },
    },
  },
  plugins: [],
};
