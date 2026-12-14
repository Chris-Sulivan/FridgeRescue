import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')

  return {
    plugins: [react()],
    // Unit tests (npm test): Vitest runs Jest-style tests in a fake browser (jsdom)
    test: {
      environment: 'jsdom',
      globals: true,
      setupFiles: './src/tests/setup.js',
      include: ['src/**/*.test.{js,jsx}'],
    },
    server: {
      // The browser calls /api/... and Vite forwards it to the Express server,
      // so the backend does not need CORS in development.
      proxy: {
        '/api': env.VITE_API_TARGET || 'http://localhost:5000',
      },
    },
  }
})
