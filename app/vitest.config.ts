import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vitest/config'

// 시각 표기 테스트는 캡처와 같은 한국 시간으로 돈다. 작업자(worker)를 띄우기 전에 정해 두면 그대로 물려받는다.
process.env.TZ = 'Asia/Seoul'

// vite.config.ts 와 따로 둔다(화면용 플러그인이 테스트에는 필요 없다). "@/..." 경로만 같게 맞춘다.
export default defineConfig({
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    // window·location 이 있어야 하는 모듈(app/flags.ts)을 불러오므로 jsdom 에서 돈다.
    environment: 'jsdom',
    // IndexedDB 는 브라우저에만 있으므로 fake-indexeddb 로 흉내 낸다.
    setupFiles: ['./src/data/test-setup.ts'],
  },
})
