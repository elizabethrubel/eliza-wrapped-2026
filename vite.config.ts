import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
  base: process.env.VITE_BASE_PATH ?? './',
  plugins: [
    react(),
    ...(process.env.SINGLEFILE === '1' ? [viteSingleFile()] : []),
  ],
})
