/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Plus Jakarta Sans', 'Inter', 'sans-serif'],
        display: ['"Caveat"', '"Space Grotesk"', 'cursive'],
      },
      colors: {
        cream: '#FFF8EC',
        ink: '#1D1D1F',
        tomato: '#EF4444',
        carrot: '#F97316',
        leaf: '#22C55E',
        herb: '#10B981',
      },
      animation: {
        'fade-up': 'fadeUp 0.5s ease-out',
        'pop': 'pop 0.4s ease-out',
        'wiggle': 'wiggle 0.6s ease-in-out',
      },
      keyframes: {
        fadeUp: {
          '0%': { opacity: '0', transform: 'translateY(8px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        pop: {
          '0%': { transform: 'scale(0.85)', opacity: '0' },
          '60%': { transform: 'scale(1.05)' },
          '100%': { transform: 'scale(1)', opacity: '1' },
        },
        wiggle: {
          '0%, 100%': { transform: 'rotate(-2deg)' },
          '50%': { transform: 'rotate(2deg)' },
        },
      },
    },
  },
  plugins: [],
}
