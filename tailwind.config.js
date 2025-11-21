/** @type {import(''tailwindcss'').Config} */
export default {
  content: [
    './index.html',
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      colors: {
        background: '#05060a',
        card: '#0f111a',
        accent: '#5eead4',
        income: '#34d399',
        expense: '#fb7185',
      },
      boxShadow: {
        glow: '0 0 35px rgba(94, 234, 212, 0.15)',
      },
    },
  },
  plugins: [],
}
