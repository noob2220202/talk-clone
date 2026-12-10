// branding/ 의 앱 이름·아이콘을 안드로이드 프로젝트에 적용한다. 사용법: npm run brand (branding/README.md)
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const res = join(root, 'android/app/src/main/res')

// 1) 이름
const name = readFileSync(join(root, 'branding/app-name.txt'), 'utf8').split(/\r?\n/)[0].trim()
if (!name) throw new Error('branding/app-name.txt 첫 줄이 비어 있습니다')
const xmlName = name
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/"/g, '\\"')
const stringsPath = join(res, 'values/strings.xml')
const strings = readFileSync(stringsPath, 'utf8')
  .replace(/(<string name="app_name">)[^<]*(<\/string>)/, `$1${xmlName}$2`)
  .replace(/(<string name="title_activity_main">)[^<]*(<\/string>)/, `$1${xmlName}$2`)
writeFileSync(stringsPath, strings)
console.log(`앱 이름: ${name}`)

// 2) 아이콘 (branding/icon.png 가 있을 때만)
const iconPath = join(root, 'branding/icon.png')
if (!existsSync(iconPath)) {
  console.log('branding/icon.png 없음 → 아이콘은 그대로')
} else {
  const src = readFileSync(iconPath)
  // 정사각형으로 가운데를 잘라 쓴다
  const square = (size) => sharp(src).rotate().resize(size, size, { fit: 'cover' })
  const densities = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 }
  for (const [d, k] of Object.entries(densities)) {
    const dir = join(res, `mipmap-${d}`)
    const legacy = Math.round(48 * k)
    const fg = Math.round(108 * k)
    await square(legacy).png().toFile(join(dir, 'ic_launcher.png'))
    const circle = Buffer.from(`<svg width="${legacy}" height="${legacy}"><circle cx="${legacy / 2}" cy="${legacy / 2}" r="${legacy / 2}"/></svg>`)
    await square(legacy).composite([{ input: circle, blend: 'dest-in' }]).png().toFile(join(dir, 'ic_launcher_round.png'))
    // 적응형 아이콘의 앞 층(108dp): 폰은 가운데 72dp 쯤만 보여 준다 → 그림을 그 크기로 가운데에 놓고 둘레는 비운다
    // (둘레는 뒤 층 색 = 그림 왼쪽 위 색으로 채워져 보인다). 108dp 를 꽉 채우면 그림이 확대돼 가장자리가 잘린다.
    const inner = Math.round(72 * k)
    const pad = Math.round((fg - inner) / 2)
    await square(inner)
      .extend({ top: pad, bottom: fg - inner - pad, left: pad, right: fg - inner - pad, background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toFile(join(dir, 'ic_launcher_foreground.png'))
  }
  // 뒤 층 색: 그림 왼쪽 위 점의 색(앞 층이 꽉 차서 거의 안 보이지만, 투명한 그림일 때를 위해)
  const { data } = await sharp(src).rotate().extract({ left: 0, top: 0, width: 1, height: 1 }).removeAlpha().raw().toBuffer({ resolveWithObject: true })
  const hex = '#' + [...data.subarray(0, 3)].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()
  writeFileSync(
    join(res, 'values/ic_launcher_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="ic_launcher_background">${hex}</color>\n</resources>\n`,
  )
  console.log(`아이콘: branding/icon.png 적용 (뒤 층 ${hex})`)
}
