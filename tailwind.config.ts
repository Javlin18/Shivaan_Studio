import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "var(--color-dark)",
        panel: "var(--color-studio)",
        line: "var(--color-lines)",
        canvas: "var(--color-canvas)",
        accent: "#0F6B5C",
        accentSoft: "#E4F0EC",
        warn: "#B5482D",
        gold: "#B9862F",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "sans-serif"],
        display: ["var(--font-shivaan)", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
