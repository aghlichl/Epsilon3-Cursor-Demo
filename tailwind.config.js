/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#1a2332',
          900: '#141b27',
          800: '#1a2332',
          700: '#222d40',
          600: '#2b3850',
        },
        brand: {
          DEFAULT: '#2563eb',
          light: '#3b82f6',
        },
      },
      fontFamily: {
        sans: ['-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica', 'Arial', 'sans-serif'],
        mono: ['SF Mono', 'Menlo', 'Monaco', 'Consolas', 'Liberation Mono', 'monospace'],
      },
      keyframes: {
        'pulse-blue': {
          '0%, 100%': { opacity: 1 },
          '50%': { opacity: 0.45 },
        },
        'banner-flash': {
          '0%': { opacity: 0, transform: 'translateY(-6px)' },
          '12%': { opacity: 1, transform: 'translateY(0)' },
          '80%': { opacity: 1, transform: 'translateY(0)' },
          '100%': { opacity: 0, transform: 'translateY(-6px)' },
        },
        'fade-in': {
          '0%': { opacity: 0, transform: 'translateY(4px)' },
          '100%': { opacity: 1, transform: 'translateY(0)' },
        },
      },
      animation: {
        'pulse-blue': 'pulse-blue 1s ease-in-out infinite',
        'banner-flash': 'banner-flash 2.6s ease-in-out forwards',
        'fade-in': 'fade-in 0.25s ease-out',
      },
    },
  },
  plugins: [],
}
