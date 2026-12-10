// 폰용 선명한 그림(assets-hd/)을 웹 빌드 결과(dist/assets/)에 덮어쓴다. 안드로이드 APK 빌드에서만 쓴다(.github/workflows/android.yml).
// public/assets 의 그림은 기준 스크린샷에서 1배로 자른 것이라 겹쳐 비교(1배 캡처)에는 정확하지만, 폰(화면 배율 2.5~3)에서는 흐리다.
// assets-hd 에는 같은 이름으로 3~4배 그림이 있다: 작은 아이콘은 원본에 맞춰 다시 그린 벡터를 4배로, 사진류는 3배로 키운 것.
// 화면에서 그림이 차지하는 크기는 코드가 정하므로(u 단위) 그림 해상도가 달라도 배치는 같다.
import { copyFileSync, existsSync, mkdirSync, readdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist/assets')
if (!existsSync(dist)) throw new Error('dist/assets 가 없습니다. 먼저 npm run build')

// cpSync 는 윈도의 한글 경로에서 node 가 죽어서(2026-12-10, Node 22) 직접 복사한다.
let count = 0
function copyDir(from, to) {
  mkdirSync(to, { recursive: true })
  for (const entry of readdirSync(from, { withFileTypes: true })) {
    const src = join(from, entry.name)
    const dst = join(to, entry.name)
    if (entry.isDirectory()) copyDir(src, dst)
    else {
      copyFileSync(src, dst)
      count++
    }
  }
}
copyDir(join(root, 'assets-hd'), dist)
console.log(`assets-hd → dist/assets: 그림 ${count}개`)
