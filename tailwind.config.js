/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        bangers: ["Bangers", "cursive"],
        inter: ["Inter", "sans-serif"],
      },
      colors: {
        arena: {
          bg: "#0f0f1a",
          border: "#2a2a4a",
        },
      },
    },
  },
  plugins: [],
};
