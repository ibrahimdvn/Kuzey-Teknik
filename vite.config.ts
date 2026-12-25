import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    host: '0.0.0.0',
    port: Number(process.env.VITE_PORT || 5173),
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://127.0.0.1:' + (process.env.PORT || '3001'),
        changeOrigin: false,
        configure(proxy) {
          proxy.on('proxyReq', (outgoing, incoming) => {
            if (incoming.headers.host) outgoing.setHeader('host', incoming.headers.host);
          });
        },
      },
    },
  },
});
