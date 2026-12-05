/** @type {import('tailwindcss').Config} */
import tokens from './tailwind.tokens.cjs';
import containerQueries from '@tailwindcss/container-queries';

// Кольори, відступи, радіуси і розміри шрифту беруться лише з токенів (var(--…)).
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: tokens.colors,
      spacing: tokens.spacing,
      borderRadius: tokens.borderRadius,
      fontSize: tokens.fontSize,
      fontFamily: { sans: ['"DM Sans"', 'system-ui', 'sans-serif'], display: ['"DM Serif Display"', 'Georgia', 'serif'] },
    },
  },
  plugins: [containerQueries],
};
