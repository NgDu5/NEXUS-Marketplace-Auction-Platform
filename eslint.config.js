import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import globals from 'globals';

export default tseslint.config(
  { ignores: ['dist', 'coverage', 'public/config.js', 'public/landing-pages/**', 'src/stitch/generated/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['deploy/config.js', 'scripts/**/*.mjs', 'e2e/**/*.mjs', '*.config.js'],
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
  },
  {
    files: ['**/*.{ts,tsx}'],
    languageOptions: { globals: globals.browser },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: { ...reactHooks.configs.recommended.rules,
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }] },
  },
  {
    files: ['src/features/identity/hooks/useSession.ts', 'src/stitch/DesignPreview.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
);
