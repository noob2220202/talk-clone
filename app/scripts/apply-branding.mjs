// branding/ 의 앱 이름·아이콘을 안드로이드 프로젝트에 적용한다. 사용법: npm run brand (branding/README.md)
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'
import sharp from 'sharp'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const res = join(root, 'android/app/src/main/res')
// 다른 이름·아이콘으로 한 번 만들어 볼 때: BRAND_DIR=<폴더> npm run brand (그 폴더의 app-name.txt · icon.png 를 쓴다)
const brandDir = process.env.BRAND_DIR || join(root, 'branding')

// 1) 이름
const name = readFileSync(join(brandDir, 'app-name.txt'), 'utf8').split(/\r?\n/)[0].trim()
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
const iconPath = join(brandDir, 'icon.png')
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

// 3) 앱을 켤 때의 시작 화면(splash). branding 과 상관없이 늘 만든다.
//  2026-12-15: 처음엔 Capacitor 기본 그림(파란 X)이 늘어나 보였고, 그다음엔 아이콘(노란 바탕)으로 만들었더니
//  "노란 거 까만 거 두 번 뜬다" — 시스템 시작 화면(노랑) 뒤에 앱 안 시작 화면(#111111 + 흰 TALK, screens/splash)이 또 떴다.
//  → 시스템 시작 화면을 앱 안 시작 화면과 같은 그림으로 만든다: 바탕 #fae100(2026-12-21 전에는 #111111 + 흰 로고), 가운데 갈색 TALK 로고(assets-hd/feed/splash-logo.png).
//  로고 크기는 앱 안과 같게 화면 폭의 164/720(폭 360dp 폰에서 82dp). 웹 쪽이 같은 그림을 그린 뒤 걷으므로(src/app/native.ts) 한 장으로 보인다.
//  - Android 12+: styles.xml 의 windowSplashScreenAnimatedIcon(@drawable/splash_icon) — 288dp 칸 가운데에 82dp 로고.
//  - 11 이하·창 바탕: drawable*/splash.png(지금 있는 파일과 같은 크기)를 시작 화면 바탕 + 가운데 로고(폭의 164/720)로 다시 그린다.
// 2026-12-21: 실제 앱 영상(13d4b091 · 0a5f623c)은 노란 바탕 #fae100 + 갈색 말풍선·노란 TALK → 그 색으로 바꿈
const SPLASH_BG = '#fae100'
const logoPath = join(root, 'assets-hd/feed/splash-logo.png')
if (!existsSync(logoPath)) {
  console.log('assets-hd/feed/splash-logo.png 없음 → 시작 화면은 그대로')
} else {
  const logo = readFileSync(logoPath)
  const logoMeta = await sharp(logo).metadata()
  const logoAt = (w) => sharp(logo).resize(w, Math.round((w * logoMeta.height) / logoMeta.width)).png().toBuffer()
  const bgRgb = { r: parseInt(SPLASH_BG.slice(1, 3), 16), g: parseInt(SPLASH_BG.slice(3, 5), 16), b: parseInt(SPLASH_BG.slice(5, 7), 16), alpha: 1 }
  for (const [d, k] of Object.entries({ mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 })) {
    const dir = join(res, `drawable-${d}`)
    mkdirSync(dir, { recursive: true })
    const canvas = Math.round(288 * k)
    await sharp({ create: { width: canvas, height: canvas, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite([{ input: await logoAt(Math.round(82 * k)), gravity: 'centre' }])
      .png()
      .toFile(join(dir, 'splash_icon.png'))
  }
  for (const dir of readdirSync(res).filter((n) => n.startsWith('drawable'))) {
    const file = join(res, dir, 'splash.png')
    if (!existsSync(file)) continue
    const { width, height } = await sharp(file).metadata()
    await sharp({ create: { width, height, channels: 4, background: bgRgb } })
      .composite([{ input: await logoAt(Math.round((Math.min(width, height) * 164) / 720)), gravity: 'centre' }])
      .png()
      .toFile(file + '.tmp')
    renameSync(file + '.tmp', file)
  }
  writeFileSync(
    join(res, 'values/splash_background.xml'),
    `<?xml version="1.0" encoding="utf-8"?>\n<resources>\n    <color name="splash_background">${SPLASH_BG}</color>\n</resources>\n`,
  )
  console.log(`시작 화면: 바탕 ${SPLASH_BG}, 가운데 TALK 로고(앱 안 시작 화면과 같은 그림)`)
}

// 4) 웹 전용 파일은 앱에서 뺀다: 녹화 인트로 영상(public/intro — 녹화 도구는 웹에서만 뜬다, src/app/device/intro.ts)
const webOnly = join(root, 'android/app/src/main/assets/public/intro')
if (existsSync(webOnly)) {
  rmSync(webOnly, { recursive: true, force: true })
  console.log('웹 전용 파일 뺌: assets/public/intro')
}
