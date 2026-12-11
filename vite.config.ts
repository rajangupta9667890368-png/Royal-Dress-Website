import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    base: '/',
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    build: {
      outDir: 'dist',
      assetsDir: 'assets',
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalizedId = id.replace(/\\/g, '/');
            if (!normalizedId.includes('/node_modules/')) return undefined;
            if (
              normalizedId.includes('/node_modules/@firebase/firestore') ||
              normalizedId.includes('/node_modules/firebase/firestore')
            ) {
              return 'vendor-firestore';
            }
            if (
              normalizedId.includes('/node_modules/@firebase/auth') ||
              normalizedId.includes('/node_modules/firebase/auth')
            ) {
              return 'vendor-firebase-auth';
            }
            if (
              normalizedId.includes('/node_modules/@firebase/storage') ||
              normalizedId.includes('/node_modules/firebase/storage')
            ) {
              return 'vendor-firebase-storage';
            }
            if (
              normalizedId.includes('/node_modules/@firebase') ||
              normalizedId.includes('/node_modules/firebase')
            ) {
              return 'vendor-firebase';
            }
            if (
              normalizedId.includes('/node_modules/react/') ||
              normalizedId.includes('/node_modules/react-dom/') ||
              normalizedId.includes('/node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (
              normalizedId.includes('/node_modules/motion') ||
              normalizedId.includes('/node_modules/framer-motion')
            ) {
              return 'vendor-motion';
            }
            if (
              normalizedId.includes('/node_modules/lucide-react') ||
              normalizedId.includes('/node_modules/canvas-confetti')
            ) {
              return 'vendor-ui';
            }
            return 'vendor-misc';
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
