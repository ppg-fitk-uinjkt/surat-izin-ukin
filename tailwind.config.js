/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'sans-serif'],
        serif: ['"Times New Roman"', 'Times', 'serif'],
      },
      colors: {
        uin: {
          50: '#eff6fc',
          100: '#dcecf9',
          200: '#c0dff5',
          500: '#1a75bc',
          600: '#0f5c99',
          700: '#0b4a7d',
          800: '#093b64',
          900: '#072f50',
        },
      },
    },
  },
  plugins: [],
};
