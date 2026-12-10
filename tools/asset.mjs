#!/usr/bin/env node
// 기준 이미지에서 일부를 잘라 앱 자산으로 저장한다(로고, 캐릭터, 광고 이미지, 서비스 아이콘).
// 사람 이름·프로필 사진·대화 내용·전화번호·QR 등 개인정보가 담긴 영역은 절대 자르지 않는다.
//
// 사용법:
//   node tools/asset.mjs <이미지|video1@12.5> <x,y,w,h> <app/public/assets/.../name.png>
//   확장자(.png/.webp/.jpg)에 따라 형식이 정해진다. 좌표는 720x1600 기준.
import sharp from 'sharp'
import path from 'node:path'
import { abs, clampRect, ensureDir, openNormalized, parseArgs, parseRect, resolveRef } from './lib.mjs'

const { positional } = parseArgs(process.argv.slice(2))
const [src, rectStr, out] = positional
if (!src || !rectStr || !out) {
  console.error('사용법: node tools/asset.mjs <이미지> <x,y,w,h> <out>')
  process.exit(2)
}
const { img, width, height } = await openNormalized(resolveRef(src))
const r = clampRect(parseRect(rectStr), width, height)
const file = abs(out)
ensureDir(file)
const buf = await img.extract({ left: r.x, top: r.y, width: r.w, height: r.h }).png().toBuffer()
const ext = path.extname(file).toLowerCase()
let p = sharp(buf)
if (ext === '.webp') p = p.webp({ quality: 95 })
else if (ext === '.jpg' || ext === '.jpeg') p = p.jpeg({ quality: 95 })
else p = p.png()
await p.toFile(file)
console.log(`저장: ${file}  (${r.w}x${r.h}u, 원본 위치 ${r.x},${r.y})`)
