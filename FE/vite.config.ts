import { defineConfig } from 'vitest/config';
declare const process: { env: Record<string,string|undefined> };
import react from '@vitejs/plugin-react';
const target = process.env.VITE_API_TARGET ?? 'http://127.0.0.1:18080';
const api = { '/api': target, '/ws': { target, ws: true } };
export default defineConfig({
  plugins: [react()],
  build: { assetsInlineLimit: (file) => /\.(woff2?|ttf|otf)$/i.test(file) ? false : undefined },
  server: { host: '127.0.0.1', port: 15173, strictPort: true, proxy: api },
  preview: { host: '127.0.0.1', port: Number(process.env.NEXUS_PREVIEW_PORT ?? 15174), strictPort: true, proxy: api },
  test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], clearMocks: true },
});
