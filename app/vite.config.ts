import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // tsconfig.app.json 의 paths("@/..." → src/...)를 그대로 따른다.
    tsconfigPaths: true,
  },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
  preview: { host: '127.0.0.1', port: 4173, strictPort: true },
  optimizeDeps: {
    // 개발 서버가 도중에 의존성을 다시 묶느라 새로고침하지 않도록 미리 알려 준다.
    include: [
      'react',
      'react-dom',
      'react-dom/client',
      'react-router',
      'react-router/dom',
      'zustand',
      'dexie',
      'dexie-react-hooks',
      'react-virtuoso',
      'motion/react',
      'qrcode.react',
    ],
  },
})
