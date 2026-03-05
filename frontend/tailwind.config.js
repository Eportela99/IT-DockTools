/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        bg:       '#0a0a0f',
        surface:  '#111118',
        border:   '#1e1e2e',
        green:    '#00FF41',
        cyan:     '#00D4FF',
        purple:   '#BD93F9',
        primary:  '#F8F8F2',
        muted:    '#6272A4',
        error:    '#FF5555',
        warning:  '#FFB86C',
        success:  '#50FA7B',
      },
      fontFamily: {
        mono:  ['JetBrains Mono', 'Fira Code', 'Consolas', 'monospace'],
        sans:  ['IBM Plex Sans', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        neon:        '0 0 8px rgba(0,255,65,0.4), 0 0 20px rgba(0,255,65,0.1)',
        'neon-cyan': '0 0 8px rgba(0,212,255,0.4), 0 0 20px rgba(0,212,255,0.1)',
        'neon-purple':'0 0 8px rgba(189,147,249,0.4), 0 0 20px rgba(189,147,249,0.1)',
      },
      animation: {
        blink:   'blink 1s step-end infinite',
        scanline:'scanline 8s linear infinite',
        'fade-in':'fadeIn 0.2s ease-out',
        'slide-in':'slideIn 0.2s ease-out',
      },
      keyframes: {
        blink:   { '0%,100%': { opacity: '1' }, '50%': { opacity: '0' } },
        scanline:{ '0%': { transform: 'translateY(-100%)' }, '100%': { transform: 'translateY(100vh)' } },
        fadeIn:  { from: { opacity: '0', transform: 'translateY(4px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
        slideIn: { from: { opacity: '0', transform: 'translateX(-8px)' }, to: { opacity: '1', transform: 'translateX(0)' } },
      },
    },
  },
  plugins: [],
}
