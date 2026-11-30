import path from 'node:path';

import {
  fusionOpenPlugin,
  manifestCspPlugin,
  mkcertPlugin,
} from '@cognite/app-sdk/vite';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // manifestCspPlugin() must stay first — its middleware sets the
  // Content-Security-Policy header before any HTML response is sent.
  plugins: [manifestCspPlugin(), react(), mkcertPlugin(), fusionOpenPlugin(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 3001,
  },
  worker: {
    format: 'es',
  },
  build: {
    rollupOptions: {
      output: {
        // Long-lived vendor code in its own cacheable chunks, so app changes don't
        // re-download it and no single chunk carries everything.
        manualChunks(id: string) {
          if (!id.includes('node_modules')) return undefined;
          if (/[\\/](recharts|d3-[^\\/]+|victory-vendor)[\\/]/.test(id)) return 'vendor-charts';
          if (/[\\/]@tanstack[\\/](react-table|table-core|react-virtual|virtual-core)[\\/]/.test(id)) return 'vendor-table';
          if (/[\\/]@cognite[\\/]sdk[\\/]/.test(id)) return 'vendor-cdf-sdk';
          if (/[\\/](react|react-dom|scheduler)[\\/]/.test(id)) return 'vendor-react';
          return undefined;
        },
      },
    },
  },
  // Pre-bundling pdfjs-dist breaks its worker (used by react-pdf in src/components/preview/PdfDocument.tsx).
  optimizeDeps: {
    exclude: ['pdfjs-dist'],
  },
});
