import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      // /api 로 시작하는 요청은 Spring Boot(8080)로 전달
      '/api': 'http://localhost:8080',
    },
  },
})
