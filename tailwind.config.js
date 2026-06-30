/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        base: {
          bg: '#0D0E12',
          card: '#1A1C23',
          card2: '#21232C',
          border: '#2A2D38',
        },
        league: {
          nba: '#1D9BF0',
          nfl: '#39FF6A',
          ncaab: '#FF7A1A',
          ncaaf: '#FF7A1A',
        },
        neon: {
          blue: '#1D9BF0',
          green: '#39FF6A',
          orange: '#FF7A1A',
          pink: '#FF2E92',
          purple: '#A855F7',
          yellow: '#FFD60A',
          red: '#FF3B3B',
        },
      },
      fontFamily: {
        display: ['"Rajdhani"', '"Inter"', 'sans-serif'],
        body: ['"Inter"', 'sans-serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
      },
      boxShadow: {
        neon: '0 0 12px 0 rgba(29,155,240,0.45)',
        'neon-green': '0 0 12px 0 rgba(57,255,106,0.45)',
        'neon-orange': '0 0 12px 0 rgba(255,122,26,0.45)',
        card: '0 4px 24px 0 rgba(0,0,0,0.5)',
      },
      backgroundImage: {
        grid: 'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
      },
      backgroundSize: {
        grid: '32px 32px',
      },
    },
  },
  plugins: [],
}
