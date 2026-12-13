/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        veloce: {
          abyss: "#060D1A",
          deep: "#0B1D3A",
          steel: "#13294B",
          ocean: "#0077E6",
          aero: "#1E96FC",
          chrome: "#C8D4E3",
          glacier: "#F0F6FC",
          slate: "#7E93AD",
          lightCanvas: "#F4F7FB",
          lightSurface: "#FFFFFF",
          lightBorder: "#DCE5F0",
        },
      },
      fontFamily: {
        display: ['"Chakra Petch"', "sans-serif"],
        sans: ['"Be Vietnam Pro"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "monospace"],
      },
      boxShadow: {
        glow: "0 0 20px rgba(0, 119, 230, 0.35)",
        "glow-aero": "0 0 14px rgba(30, 150, 252, 0.45)",
      },
    },
  },
  plugins: [],
};
