/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        child: ['Nunito', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        lavender: {
          50: '#f7f5ff',
          100: '#efeafe',
          200: '#dfd6fd',
          300: '#c6b4fb',
          400: '#a788f7',
          500: '#8b5cf6',
          600: '#743ee6',
          700: '#612cc9',
          800: '#4e22a6',
          900: '#3f1c85',
          950: '#271059',
        },
        calmteal: {
          50: '#f0fdfa',
          100: '#ccfbf1',
          200: '#99f6e4',
          300: '#5eead4',
          400: '#2dd4bf',
          500: '#14b8a6',
          600: '#0d9488',
          700: '#0f766e',
          800: '#115e59',
          900: '#134e4a',
          950: '#042f2e',
        },
      },
    },
  },
  plugins: [],
};
