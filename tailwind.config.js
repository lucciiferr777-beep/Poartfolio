/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        obsidian: '#060606',
        charcoal: '#0f0f0f',
        ember: '#d9460f',
        vermilion: '#e0470b',
        cream: '#f4f4f0',
      },
      fontFamily: {
        display: ['"Inter Tight"', '"Oswald"', 'sans-serif'],
        script: ['"Pinyon Script"', '"Great Vibes"', 'cursive'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
      },
      animation: {
        'spin-slow': 'spin 16s linear infinite',
        marquee: 'marquee 28s linear infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
      },
    },
  },
  plugins: [],
};
