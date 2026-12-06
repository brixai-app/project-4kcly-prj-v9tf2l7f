export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        theme: {
          bg: '#FAF9F6',
          surface: '#F0EDE8',
          'surface-hover': '#E7E2DC',
          border: '#D8D2CB',
          primary: '#222222',
          muted: '#68635F',
          accent: '#0077FF',
          'accent-hover': '#005FCC',
          'accent-text': '#000000',
        },
        bg: '#FAF9F6',
        surface: '#F0EDE8',
        'surface-hover': '#E7E2DC',
        accent: '#0077FF',
        'accent-hover': '#005FCC',
      },
      fontFamily: {
        sans: ['Lora', 'sans-serif'],
        display: ['Bodoni Moda', 'sans-serif'],
      },
      borderRadius: {
        theme: '6px',
      },
    },
  },
  plugins: [],
};