import { defineConfig } from 'vitest/config';
import { loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', 'VITE_');
  return {
    plugins: [react()],
    server: { host: '127.0.0.1', port: 5173, strictPort: true, proxy: { '/api': env.VITE_API_TARGET || 'http://127.0.0.1:8080' } },
    test: { environment: 'jsdom', setupFiles: ['./src/test/setup.ts'], clearMocks: true },
  };
});
