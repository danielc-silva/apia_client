import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const BACKEND_TARGET =
    env.VITE_BACKEND_URL || 'https://ong-apia-api.api-gerenciador-pesagens.workers.dev';
  const R2_MEDIA_TARGET =
    env.VITE_R2_PUBLIC_URL || 'https://pub-6c79fa7c0e8844a99d6ece7130b802e0.r2.dev';

  return {
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: BACKEND_TARGET,
          changeOrigin: true,
        },
        '/uploads': {
          target: BACKEND_TARGET,
          changeOrigin: true,
        },
        '/r2-media': {
          target: R2_MEDIA_TARGET,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/r2-media/, ''),
        },
        '/animais': {
          target: BACKEND_TARGET,
          changeOrigin: true,
        },
        '/eventos': {
          target: BACKEND_TARGET,
          changeOrigin: true,
        },
        '/auth': {
          target: BACKEND_TARGET,
          changeOrigin: true,
        },
      },
    },
  };
});
