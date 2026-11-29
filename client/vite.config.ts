import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8788',
        changeOrigin: true,
      },
      '/login': {
        target: 'http://localhost:8788',
        changeOrigin: true,
      },
      '/authorize': {
        target: 'http://localhost:8788',
        changeOrigin: true,
      },
      '/logout': {
        target: 'http://localhost:8788',
        changeOrigin: true,
      },
      '/review': {
        target: 'http://localhost:8788',
        changeOrigin: true,
      },
    },
  },
})
