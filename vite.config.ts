import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'node:path'

// Base path matches the GitHub Pages project site: https://<user>.github.io/Off-season-tracker/
export default defineConfig({
  plugins: [react()],
  base: '/Off-season-tracker/',
  resolve: {
    alias: { '@': path.resolve(__dirname, 'src') },
  },
})
