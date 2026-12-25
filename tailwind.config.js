/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.js',
    './public/**/*.html',
    './public/assets/js/**/*.js',
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          DEFAULT: '#0F2942',
          deep: '#0B1F33',
          mid: '#183E61',
          soft: '#27537A',
        },
        gold: {
          DEFAULT: '#C88A1E',
          bright: '#E2A93B',
          soft: '#F5DFAA',
          pale: '#FBF4E4',
        },
        teal: {
          campus: '#1F5E5B',
          light: '#2D7D78',
          mint: '#E6F2F1',
        },
        ivory: {
          DEFAULT: '#FAF8F4',
          warm: '#F3EFE6',
          line: '#E5DFD3',
        },
        ink: {
          DEFAULT: '#1B2430',
          muted: '#526071',
        },
      },
      fontFamily: {
        display: ['"Fraunces"', 'Georgia', '"Times New Roman"', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'],
      },
      boxShadow: {
        card: '0 8px 30px -12px rgba(15, 41, 66, 0.12)',
        elevated: '0 20px 50px -18px rgba(15, 41, 66, 0.22)',
        gold: '0 10px 28px -10px rgba(200, 138, 30, 0.45)',
      },
    },
  },
  plugins: [],
};
