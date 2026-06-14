/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        darkBg: "#080B14",
        surface: "#0F1623",
        primaryAccent: "#6C63FF",
        secondaryAccent: "#A78BFA",
        successAccent: "#34D399",
        textPrimary: "#F1F5F9",
        textMuted: "#64748B"
      },
      fontFamily: {
        inter: ['Inter', 'sans-serif'],
      }
    },
  },
  plugins: [],
}
