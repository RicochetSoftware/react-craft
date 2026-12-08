import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath } from 'node:url';
import { demoSource } from './demoSource';

export default defineConfig({
  plugins: [demoSource(), react()],
  resolve: {
    // develop against the library source for instant HMR
    alias: { '@react-craft/ui': fileURLToPath(new URL('../../packages/ui/src/index.ts', import.meta.url)) },
  },
  server: { port: 5178, allowedHosts: ['.ts.net'] },
});
