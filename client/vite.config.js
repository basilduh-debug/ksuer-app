import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Forward /api requests to the Express server, so the browser sees one
    // address (localhost:5173). Same address = the login cookie just works,
    // with no CORS setup.
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
})
