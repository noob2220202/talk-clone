/**
 * 사용자가 고른 사진. docs/EDITING.md 1절 "사진", 2.4절 putImage, useImageSrc.
 *
 * - 사진은 긴 변 1280px 로 줄여 저장소 표 images 에 Blob 으로 넣고, 데이터에는 참조 문자열 'img:<id>' 만 적는다
 *   (나·친구·방의 그림, 사진 메시지, 게시물 사진, 화면 내용 어디든 같은 참조를 쓴다).
 * - 화면은 useImageSrc(참조)로 <img src> 에 넣을 주소를 얻는다. 'img:' 가 아닌 문자열(자산 경로 '/assets/…', data: 주소)은 그대로다.
 * - 사진을 지운 뒤: 그 참조를 쓰는 곳의 useImageSrc 는 undefined 를 돌려준다(그 자리는 그리지 않는다 — 그릴 대신 그림은 기준에 없다).
 *   데이터 속 참조는 그대로 남는다. 참조가 바뀌어(프로필 사진 바꾸기 등) 아무 데서도 쓰지 않는 사진은 앱을 열 때 지운다(pruneUnusedImages).
 */
import { liveQuery } from 'dexie'
import { useEffect, useSyncExternalStore } from 'react'
import { db, type ImageRow } from '@/data/db'
import { newId } from '@/data/newId'
import { markUserData } from '@/data/settings'
import { now } from '@/lib/clock'

/** 데이터 속 사진 참조의 머리 */
export const IMAGE_REF_PREFIX = 'img:'
/** 저장할 때 긴 변의 최대 길이(px). EDITING 1절 */
export const MAX_IMAGE_SIDE = 1280
/** 줄일 때 JPEG 품질(정한 값. 0.9 는 눈으로 차이가 거의 없으면서 크기가 많이 준다) */
const JPEG_QUALITY = 0.9
/** 아무도 쓰지 않게 된 주소를 걷기 전에 기다리는 시간(ms). 가상화 목록에서 같은 사진이 곧 다시 그려지면 주소를 다시 쓴다 */
const RELEASE_DELAY_MS = 5_000

export function isImageRef(ref: unknown): ref is string {
  return typeof ref === 'string' && ref.startsWith(IMAGE_REF_PREFIX) && ref.length > IMAGE_REF_PREFIX.length
}

/** 'img:<id>' → id. 사진 참조가 아니면 undefined */
export function imageIdOf(ref: string | undefined): string | undefined {
  return isImageRef(ref) ? ref.slice(IMAGE_REF_PREFIX.length) : undefined
}

export function imageRefOf(id: string): string {
  return IMAGE_REF_PREFIX + id
}

/** 긴 변이 maxSide 를 넘으면 비율을 지켜 줄인 크기. 넘지 않으면 그대로 */
export function fitWithin(width: number, height: number, maxSide: number = MAX_IMAGE_SIDE): { width: number; height: number } {
  const longest = Math.max(width, height)
  if (longest <= maxSide) return { width, height }
  const scale = maxSide / longest
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) }
}

/** 줄인 사진과 그 크기. 그림을 읽을 수 없는 곳(테스트의 jsdom 에는 createImageBitmap 이 없다)에서는 원본 그대로, 크기 없음 */
async function shrinkImage(file: Blob): Promise<{ blob: Blob; width?: number; height?: number }> {
  if (typeof createImageBitmap !== 'function') return { blob: file }
  // EXIF 회전 값대로 돌려서 읽는다(휴대폰 사진이 눕지 않게).
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' }).catch(() => {
    throw new Error('사진을 열 수 없습니다(지원하지 않는 형식)')
  })
  try {
    const size = fitWithin(bitmap.width, bitmap.height)
    if (size.width === bitmap.width && size.height === bitmap.height) return { blob: file, ...size }
    const canvas = document.createElement('canvas')
    canvas.width = size.width
    canvas.height = size.height
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('사진을 줄일 수 없습니다(canvas 없음)')
    ctx.drawImage(bitmap, 0, 0, size.width, size.height)
    // 투명한 부분이 있을 수 있는 PNG 는 PNG 로, 그 밖(사진)은 JPEG 로 저장한다.
    const type = file.type === 'image/png' ? 'image/png' : 'image/jpeg'
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, JPEG_QUALITY))
    if (!blob) throw new Error('사진을 줄일 수 없습니다')
    return { blob, ...size }
  } finally {
    bitmap.close()
  }
}

/** 사진을 저장하고 참조 'img:<id>' 를 돌려준다. 긴 변을 1280px 로 줄인다(작으면 그대로) */
export async function putImage(file: Blob): Promise<string> {
  const { blob, width, height } = await shrinkImage(file)
  const row: ImageRow = { id: newId('photo'), blob, createdAt: now() }
  if (width !== undefined && height !== undefined) {
    row.width = width
    row.height = height
  }
  await db.transaction('rw', db.images, db.settings, async () => {
    await db.images.add(row)
    await markUserData()
  })
  return imageRefOf(row.id)
}

/** 저장한 사진의 크기(px). 사진 메시지·게시물 사진의 비율(width·height)을 정할 때 쓴다. 모르면 undefined */
export async function getImageSize(ref: string): Promise<{ width: number; height: number } | undefined> {
  const id = imageIdOf(ref)
  const row = id ? await db.images.get(id) : undefined
  return row?.width !== undefined && row.height !== undefined ? { width: row.width, height: row.height } : undefined
}

/** 사진을 지운다. 그 참조를 쓰는 곳은 그림이 빈다(데이터 속 참조는 남는다) */
export async function deleteImage(ref: string): Promise<void> {
  const id = imageIdOf(ref)
  if (!id) return
  await db.transaction('rw', db.images, db.settings, async () => {
    await db.images.delete(id)
    await markUserData()
  })
}

/** 값 속(객체·배열 어디든)의 사진 참조 id 를 모두 모은다 */
function collectImageIds(value: unknown, into: Set<string>): void {
  if (typeof value === 'string') {
    const id = imageIdOf(value)
    if (id) into.add(id)
  } else if (Array.isArray(value)) {
    for (const item of value) collectImageIds(item, into)
  } else if (typeof value === 'object' && value !== null && !(value instanceof Blob)) {
    for (const item of Object.values(value)) collectImageIds(item, into)
  }
}

/**
 * 아무 데서도 참조하지 않는 사진을 지우고 지운 수를 돌려준다. 앱을 열 때(prepareData) 한 번 부른다.
 * 왜: 프로필 사진을 바꾸거나 편집 시트에서 사진을 고르고 취소하면 옛 사진이 남아 백업이 커진다.
 * 사진 표를 뺀 모든 표의 모든 값을 훑으므로(앞으로 더해질 표 포함) 어딘가에서 쓰는 사진은 지우지 않는다.
 */
export async function pruneUnusedImages(): Promise<number> {
  if ((await db.images.count()) === 0) return 0
  const others = db.tables.filter((t) => t.name !== db.images.name)
  return db.transaction('rw', [db.images, ...others], async () => {
    const used = new Set<string>()
    for (const table of others) await table.each((row: unknown) => collectImageIds(row, used))
    const unused = (await db.images.toCollection().primaryKeys()).filter((id) => !used.has(id))
    await db.images.bulkDelete(unused)
    return unused.length
  })
}

// ── useImageSrc: 'img:<id>' → object URL ────────────────────────────────────────────────
// 같은 사진은 주소를 한 번만 만들고(쓰는 곳 수를 센다), 아무도 쓰지 않게 되면 잠깐 뒤 걷는다(URL.revokeObjectURL).
// 사진 줄이 바뀌거나 지워지면(liveQuery 가 알려 준다) 주소를 새로 만들거나 비운다.

interface UrlEntry {
  /** 지금 주소. 읽기 전이거나 지워진 사진이면 undefined */
  url: string | undefined
  /** 이 사진을 쓰는 부품 수 */
  users: number
  stopWatching: () => void
  releaseTimer: number | undefined
}

const entries = new Map<string, UrlEntry>()
const urlListeners = new Set<() => void>()

function notifyUrls(): void {
  for (const listener of [...urlListeners]) listener()
}

function subscribeUrls(listener: () => void): () => void {
  urlListeners.add(listener)
  return () => {
    urlListeners.delete(listener)
  }
}

function acquire(id: string): void {
  let entry = entries.get(id)
  if (!entry) {
    const created: UrlEntry = { url: undefined, users: 0, stopWatching: () => undefined, releaseTimer: undefined }
    const subscription = liveQuery(() => db.images.get(id)).subscribe({
      next: (row) => {
        if (created.url) URL.revokeObjectURL(created.url)
        created.url = row ? URL.createObjectURL(row.blob) : undefined
        notifyUrls()
      },
      error: () => undefined,
    })
    created.stopWatching = () => subscription.unsubscribe()
    entries.set(id, created)
    entry = created
  }
  if (entry.releaseTimer !== undefined) {
    window.clearTimeout(entry.releaseTimer)
    entry.releaseTimer = undefined
  }
  entry.users++
}

function release(id: string): void {
  const entry = entries.get(id)
  if (!entry) return
  entry.users--
  if (entry.users > 0) return
  entry.releaseTimer = window.setTimeout(() => {
    if (entry.users > 0) return
    entry.stopWatching()
    if (entry.url) URL.revokeObjectURL(entry.url)
    entries.delete(id)
    notifyUrls()
  }, RELEASE_DELAY_MS)
}

/**
 * 그림 참조 → <img src> 에 넣을 주소. 'img:<id>' 는 저장소의 사진을 object URL 로 풀고(읽는 동안·지워진 사진이면 undefined),
 * 그 밖의 문자열(자산 경로, data: 주소)은 그대로, 없으면 undefined.
 */
export function useImageSrc(ref?: string): string | undefined {
  const id = imageIdOf(ref)
  useEffect(() => {
    if (!id) return
    acquire(id)
    return () => release(id)
  }, [id])
  const url = useSyncExternalStore(subscribeUrls, () => (id ? entries.get(id)?.url : undefined))
  return id ? url : ref
}
