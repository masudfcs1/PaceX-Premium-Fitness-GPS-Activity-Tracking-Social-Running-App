/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#090A0D',
        surface: '#13161F',
        ember: '#FF5A1F',
        volt: '#B6F500',
      },
    },
  },
  plugins: [],
};
