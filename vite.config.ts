import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // Two pages: the site, and the admin at /admin/ (its own bundle, so visitors never download it)
  build: { rolldownOptions: { input: ['index.html', 'admin/index.html'] } },
})
