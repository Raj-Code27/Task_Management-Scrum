/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        garden: {
          slate: '#6e71a5',    // Primary / Brand Accent
          lavender: '#abaced', // Light Accent / Active tint
          cream: '#e3daca',    // Soft warm background / Card highlight
          stone: '#8e8979',    // Muted / Neutral borders & subtext
          moss: '#515747',     // Deep dark olive / Headings & dark surface
        },
      },
    },
  },
  plugins: [],
};
