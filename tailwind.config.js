/** @type {import('tailwindcss').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        'color-primario': '#e11d48',
        'color-secundario': '#fb7185',
        'color-claro': '#fff5f7',
        'color-oscuro': '#1f1722',
      },
    },
  },
  plugins: [],
};
