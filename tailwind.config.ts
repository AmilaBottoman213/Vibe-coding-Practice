import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        background: '#07080b',
        surface: '#11131a',
        accent: '#3BE7FF',
        muted: '#A8AFBC'
      },
      boxShadow: {
        glow: '0 0 0 1px rgba(59, 231, 255, 0.08), 0 20px 60px rgba(0, 0, 0, 0.35)'
      }
    }
  },
  plugins: []
};

export default config;
