/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/app/admin/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/admin/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['var(--font-inter)', 'sans-serif'],
        display: ['var(--font-shivaan)', 'sans-serif'],
      },
      colors: {
        ink: "#000000",
        canvas: "#FFFFFF",
        accent: "#1a1a1a",
        line: "rgba(0,0,0,0.2)",
      },
    },
  },
  plugins: [],
}
