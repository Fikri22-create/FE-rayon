/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#2563EB",
        secondary: "#1E293B",
        bgLight: "#F8FAFC",
        card: "#FFFFFF",
        success: "#22C55E",
        warning: "#F59E0B",
        danger: "#EF4444",
        borderLight: "#E2E8F0",
      },
    },
  },
  plugins: [],
}
