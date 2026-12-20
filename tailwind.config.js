/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // TA T10 brand tokens (from tat10.in :root --tat-* custom properties)
        tat: {
          orange: '#f28705',
          'orange-light': '#ffaa33',
          navy: '#011238',
          'hero-navy': '#011347',
          'dark-blue': '#0d2b60',
          'light-blue': '#a7bce0',
          'light-grey': '#f3f5f9',
          'body-grey': '#525b6d',
          white: '#ffffff',
        },
      },
      fontFamily: {
        // Headings: Anton (condensed). Body: Poppins (urbane fallback on tat10.in).
        heading: ['Anton', '"Arial Narrow"', 'Impact', 'sans-serif'],
        sans: ['Poppins', 'system-ui', '-apple-system', '"Segoe UI"', 'Roboto', 'Arial', 'sans-serif'],
      },
      maxWidth: {
        wrap: '1200px',
      },
      boxShadow: {
        card: '0 .5rem 1rem rgba(0,0,0,.15)',
        'card-lg': '0 1rem 3rem rgba(0,0,0,.18)',
      },
      borderRadius: {
        card: '12px',
      },
      transitionTimingFunction: {
        tat: 'cubic-bezier(.2,.7,.2,1)',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
      animation: {
        marquee: 'marquee 24s linear infinite',
        'marquee-slow': 'marquee 40s linear infinite',
      },
    },
  },
  plugins: [],
}
