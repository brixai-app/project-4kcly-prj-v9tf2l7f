export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        theme: {
          bg: '#FAFAFA',
          surface: '#F1F1EE',
          'surface-hover': '#E7E8E5',
          border: '#D4D5D1',
          primary: '#222222',
          muted: '#62666B',
          accent: '#007AFF',
          'accent-hover': '#0062CC',
          'accent-text': '#000000',
        },
        bg: '#FAFAFA',
        surface: '#F1F1EE',
        'surface-hover': '#E7E8E5',
        accent: '#007AFF',
        'accent-hover': '#0062CC',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        display: ['Playfair Display', 'sans-serif'],
      },
      borderRadius: {
        theme: '8px',
      },
    },
  },
  plugins: [],
};