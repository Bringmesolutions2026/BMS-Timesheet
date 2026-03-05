/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:      '#0A0F1A',
        surface: '#111827',
        card:    '#1A2235',
        border:  '#1F2D42',
        orange:  '#F97316',
        orange2: '#FB923C',
        blue:    '#38BDF8',
        muted:   '#64748B',
        danger:  '#EF4444',
        success: '#34D399',
        yellow:  '#FBBF24',
      },
      fontFamily: {
        display: ['"Bebas Neue"', 'sans-serif'],
        body:    ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
