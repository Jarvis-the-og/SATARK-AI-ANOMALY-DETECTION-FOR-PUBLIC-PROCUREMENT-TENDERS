/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14213D",
        paper: "#FFFFFF",
        "paper-muted": "#F4F5F7",
        line: "#E3E5EA",
        risk: {
          high: "#B3201E",
          "high-bg": "#FBEAE9",
          medium: "#9A6B0C",
          "medium-bg": "#FBF2E2",
          low: "#276B41",
          "low-bg": "#E9F5EE",
        },
        accent: "#1D5C63",
      },
      fontFamily: {
        display: ["var(--font-source-serif)", "Georgia", "serif"],
        body: ["var(--font-plex-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-plex-mono)", "ui-monospace", "monospace"],
      },
    },
  },
  plugins: [],
};
