/** @type {import('tailwindcss').Config} */
import colors from 'tailwindcss/colors'; // Import Tailwind's colors

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      // --- Add this colors object ---
      colors: {
        primary: colors.blue,
      },
    },
  },
  plugins: [],
};