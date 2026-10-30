import { readFileSync } from 'node:fs';
const stitch = JSON.parse(readFileSync(new URL('./src/stitch/generated/theme.json', import.meta.url), 'utf8'));
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: { extend: stitch },
  plugins: [],
};
