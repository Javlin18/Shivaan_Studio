import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14181F",
        panel: "#1B212C",
        line: "#E4E1D8",
        canvas: "#F7F5F0",
        accent: "#0F6B5C",
        accentSoft: "#E4F0EC",
        warn: "#B5482D",
        gold: "#B9862F",
      },
      fontFamily: {
        sans: ["'Inter'", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
