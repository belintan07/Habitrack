/** @type {import('tailwindcss').Config} */
export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    screens: {
      xs: "360px",
      sm: "640px",
      md: "768px",
      lg: "1024px",
      xl: "1280px",
      "2xl": "1536px"
    },
    extend: {
      colors: {
        eliteRed: "#C8102E",
        deepRed: "#8B0A1E",
        cream: "#F5E6D3",
        charcoal: "#0D0D0F",
        obsidian: "#141418",
        graphite: "#1D1D23",
        gold: "#D4AF37",
        paper: "#FBF7F2",
        ink: "#161414"
      },
      fontFamily: {
        display: ["'Bebas Neue'", "'Oswald'", "Impact", "sans-serif"],
        heading: ["'Oswald'", "'Bebas Neue'", "sans-serif"],
        sans: ["'Inter'", "system-ui", "-apple-system", "sans-serif"]
      },
      boxShadow: {
        elite: "0 18px 44px rgba(200, 16, 46, 0.24)",
        gold: "0 0 28px rgba(212, 175, 55, 0.36)",
        cardDark: "0 16px 40px rgba(0, 0, 0, 0.45)"
      }
    }
  },
  plugins: []
};
