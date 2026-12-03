import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  base: './',  // 添加这一行！关键配置   
  plugins: [
    react(),
    tailwindcss(),
  ],
})