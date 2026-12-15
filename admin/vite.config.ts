import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// The admin app runs beside web (5173) on its own port, as the API reference
// sets out; the Express CORS_ORIGINS list includes http://localhost:5174.
export default defineConfig({
  plugins: [react()],
  server: { port: 5174, strictPort: true },
  preview: { port: 4174, strictPort: true },
})
