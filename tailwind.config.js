/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          bg: '#fef9f4',
          bg2: '#fff6ee',
          bg3: '#ffecd8',
          ink: '#2d1f14',
          muted: '#8a7568',
          rule: '#e8ddd2',
          accent: '#e85d26',
          accent2: '#1aab8a',
          accent3: '#f5a623',
        }
      },
    },
  },
  plugins: [],
}
