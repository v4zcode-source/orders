/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: '#a83100',
        'primary-container': '#ff784d',
        'primary-dim': '#942a00',
        'on-primary': '#ffefeb',
        secondary: '#386631',
        'secondary-container': '#b9eeab',
        tertiary: '#7b5400',
        'tertiary-container': '#feb300',
        'on-tertiary-container': '#523700',
        surface: '#faf5fb',
        'surface-container': '#ebe7ed',
        'surface-container-low': '#f4eff5',
        'surface-container-high': '#e5e1e8',
        'surface-container-lowest': '#ffffff',
        'on-surface': '#2f2e32',
        'on-surface-variant': '#5d5b5f',
        'outline-variant': '#afacb1',
        'inverse-surface': '#0e0e11',
        error: '#b02500',
        'error-container': '#f95630',
      },
      fontFamily: {
        headline: ['Plus Jakarta Sans', 'sans-serif'],
        body: ['Be Vietnam Pro', 'sans-serif'],
        label: ['Plus Jakarta Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
