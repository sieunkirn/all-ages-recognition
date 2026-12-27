import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/all-ages-recognition/' : '/',
  plugins: [react()],
}))
