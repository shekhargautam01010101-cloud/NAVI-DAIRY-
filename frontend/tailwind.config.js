/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: { forest: "#173C32", cream: "#F4EBDD", gold: "#C5A46D" },
      fontFamily: { sans: ["DM Sans", "sans-serif"], display: ["Playfair Display", "serif"] }
    }
  },
  plugins: []
};
