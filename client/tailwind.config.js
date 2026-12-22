/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx,ts,tsx}"],
  theme: {
    extend: {
      colors: {
        charcoal: {
          950: "#07090D",
          900: "#0D1017",
          850: "#121620",
          800: "#171C28",
          700: "#222938",
          600: "#2E374A"
        },
        electric: {
          500: "#3B82F6",
          400: "#60A5FA",
          600: "#2563EB"
        },
        cyanaccent: {
          400: "#22D3EE",
          500: "#06B6D4"
        }
      },
      fontFamily: {
        sans: ["Inter", "system-ui", "-apple-system", "Segoe UI", "Roboto", "sans-serif"]
      }
    }
  },
  plugins: []
};
