import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '');
  const BACKEND_TARGET =
    env.VITE_BACKEND_URL || 'https://ong-apia-api.api-gerenciador-pesagens.workers.dev';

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
