import { readFileSync } from 'node:fs';

const stitch = JSON.parse(readFileSync(new URL('./src/stitch/generated/theme.json', import.meta.url), 'utf8'));

// Universal Sylva Living Vault Palette: Champagne Sand Gold + Deep Forest Moss / Green Obsidian
const sylvaColors = {
  ...stitch.colors,
  // Surfaces & Backgrounds
  'background': '#252822',
  'surface': '#23271f',
  'surface-dim': '#1c2018',
  'surface-bright': '#3a4034',
  'surface-variant': '#2d3228',
  'surface-container': '#252921',
  'surface-container-low': '#1e221a',
  'surface-container-lowest': '#151812',
  'surface-container-high': '#2f352a',
  'surface-container-highest': '#3a4134',
  
  // Champagne Sand Gold (Primary)
  'primary': '#c3a47b',
  'primary-container': '#dbc39c',
  'primary-fixed': '#ebd5b3',
  'primary-fixed-dim': '#c3a47b',
  'on-primary': '#231c0f',
  'on-primary-container': '#2a1e0b',
  'on-primary-fixed': '#1f1608',
  'on-primary-fixed-variant': '#473516',
  'inverse-primary': '#876e4c',
  'surface-tint': '#c3a47b',

  // Deep Forest Moss & Sage (Secondary - replaced purple completely)
  'secondary': '#a0ad95',
  'secondary-container': '#343e30',
  'secondary-fixed': '#d5e0cb',
  'secondary-fixed-dim': '#a0ad95',
  'on-secondary': '#1b2219',
  'on-secondary-container': '#d2dec8',
  'on-secondary-fixed': '#131b11',
  'on-secondary-fixed-variant': '#3a4635',

  // Amber Sand (Tertiary)
  'tertiary': '#d8bc8c',
  'tertiary-container': '#453924',
  'tertiary-fixed': '#fae1b8',
  'tertiary-fixed-dim': '#d8bc8c',
  'on-tertiary': '#261e0e',
  'on-tertiary-container': '#f1d6aa',
  'on-tertiary-fixed': '#231908',
  'on-tertiary-fixed-variant': '#4a3a1f',

  // Ink & Text
  'on-surface': '#f2f3ef',
  'on-surface-variant': '#c5c8bd',
  'on-background': '#f2f3ef',
  'inverse-surface': '#f2f3ef',
  'inverse-on-surface': '#252822',

  // Borders & Accents
  'outline': '#adb1a4',
  'outline-variant': 'rgba(195, 164, 123, 0.22)',
};

const serifStack = ['EB Garamond', 'Cormorant Garamond', 'Noto Serif', 'Times New Roman', 'serif'];

const sylvaFonts = {
  ...stitch.fontFamily,
  'serif': serifStack,
  'display-lg': serifStack,
  'display-lg-mobile': serifStack,
  'display-md': serifStack,
  'headline-xl': serifStack,
  'headline-xl-mobile': serifStack,
  'headline-lg': serifStack,
  'headline-md': serifStack,
  'headline-sm': serifStack,
  'body-lg': ['Be Vietnam Pro', 'sans-serif'],
  'body-md': ['Be Vietnam Pro', 'sans-serif'],
  'body-sm': ['Be Vietnam Pro', 'sans-serif'],
  'label-lg': ['Be Vietnam Pro', 'sans-serif'],
  'label-md': ['Be Vietnam Pro', 'sans-serif'],
  'label-sm': ['Be Vietnam Pro', 'sans-serif'],
};

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      ...stitch,
      colors: sylvaColors,
      fontFamily: sylvaFonts,
    },
  },
  plugins: [],
};
