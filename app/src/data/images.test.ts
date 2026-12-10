import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { setContent } from '@/data/content'
import { db } from '@/data/db'
import { updateMe } from '@/data/edit'
import { deleteImage, fitWithin, getImageSize, imageIdOf, isImageRef, pruneUnusedImages, putImage, useImageSrc } from '@/data/images'
import { seedIfNeeded } from '@/data/seeding'
import { readDataset } from '@/data/settings'

// jsdom 의 Blob 은 가짜 IndexedDB 에 넣으면 빈 객체로 돌아온다(구조화 복제가 모르는 객체). Node 의 Blob 은 그대로 돌아온다.
// 그래서 이 파일에서는 전역 Blob 을 Node 것으로 바꾼다(앱 코드의 new Blob 도 같은 것을 쓰게).
// Node 의 Blob 은 fetch 의 Response 가 만들어 주는 것에서 얻는다(앱 tsconfig 에는 Node 타입이 없어 'node:buffer' 를 부를 수 없다).
let NodeBlob: typeof Blob
beforeAll(async () => {
  NodeBlob = (await new Response('').blob()).constructor as typeof Blob
  vi.stubGlobal('Blob', NodeBlob)
})

/** 저장된 사진의 Blob(없으면 실패) */
async function storedBlob(ref: string): Promise<Blob> {
  const row = await db.images.get(imageIdOf(ref) ?? '')
  if (!row) throw new Error(`사진이 저장되지 않았습니다: ${ref}`)
  return row.blob
}

const PNG_BYTES = Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10, 1, 2, 3)

function pngBlob(): Blob {
  return new Blob([PNG_BYTES], { type: 'image/png' })
}

beforeEach(async () => {
  await seedIfNeeded({ force: true })
})

describe('참조', () => {
  it("'img:<id>' 꼴만 사진 참조다", () => {
    expect(isImageRef('img:abc')).toBe(true)
    expect(isImageRef('img:')).toBe(false)
    expect(isImageRef('/assets/chats/ad.png')).toBe(false)
    expect(imageIdOf('img:abc')).toBe('abc')
    expect(imageIdOf(undefined)).toBeUndefined()
  })
  it('fitWithin: 긴 변을 1280 으로(비율 유지), 작으면 그대로', () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1280, height: 960 })
    expect(fitWithin(1080, 1920)).toEqual({ width: 720, height: 1280 })
    expect(fitWithin(800, 600)).toEqual({ width: 800, height: 600 })
    expect(fitWithin(1280, 1280)).toEqual({ width: 1280, height: 1280 })
  })
})

describe('putImage', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.stubGlobal('Blob', NodeBlob)
    vi.restoreAllMocks()
  })
  it('그림을 읽을 수 없는 곳(jsdom)에서는 원본 그대로 넣고 참조를 돌려준다. 사용자 데이터가 된다', async () => {
    const ref = await putImage(pngBlob())
    expect(isImageRef(ref)).toBe(true)
    const blob = await storedBlob(ref)
    expect(new Uint8Array(await blob.arrayBuffer())).toEqual(PNG_BYTES)
    expect(blob.type).toBe('image/png')
    expect(await getImageSize(ref)).toBeUndefined()
    expect(await readDataset()).toBe('user')
  })
  it('브라우저에서는 긴 변 1280 으로 줄여 넣는다(createImageBitmap + canvas)', async () => {
    const close = vi.fn()
    const drawImage = vi.fn()
    vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 4000, height: 3000, close })))
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage } as unknown as CanvasRenderingContext2D)
    vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation(function (this: HTMLCanvasElement, done, type) {
      done(new Blob([`${this.width}x${this.height}`], { type }))
    })
    const ref = await putImage(new Blob([PNG_BYTES], { type: 'image/jpeg' }))
    expect(drawImage).toHaveBeenCalledWith(expect.anything(), 0, 0, 1280, 960)
    expect(close).toHaveBeenCalled()
    const blob = await storedBlob(ref)
    expect(await blob.text()).toBe('1280x960')
    expect(blob.type).toBe('image/jpeg')
    expect(await getImageSize(ref)).toEqual({ width: 1280, height: 960 })
  })
  it('줄일 필요가 없으면 원본 그대로(크기는 적는다)', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn(async () => ({ width: 640, height: 480, close: vi.fn() })))
    const toBlob = vi.spyOn(HTMLCanvasElement.prototype, 'toBlob')
    const ref = await putImage(pngBlob())
    expect(toBlob).not.toHaveBeenCalled()
    expect(await getImageSize(ref)).toEqual({ width: 640, height: 480 })
  })
  it('열 수 없는 사진이면 알 수 있는 오류', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn(async () => Promise.reject(new Error('decode'))))
    await expect(putImage(pngBlob())).rejects.toThrow('사진을 열 수 없습니다')
  })
})

describe('useImageSrc', () => {
  it("'img:' 가 아닌 문자열은 그대로, 없으면 undefined", () => {
    expect(renderHook(() => useImageSrc('/assets/chats/ad.png')).result.current).toBe('/assets/chats/ad.png')
    expect(renderHook(() => useImageSrc('data:image/png;base64,AAAA')).result.current).toBe('data:image/png;base64,AAAA')
    expect(renderHook(() => useImageSrc(undefined)).result.current).toBeUndefined()
  })
  it("'img:' 는 object URL(같은 사진은 같은 주소), 사진을 지우면 undefined", async () => {
    const ref = await putImage(pngBlob())
    const first = renderHook(() => useImageSrc(ref))
    await waitFor(() => expect(first.result.current).toMatch(/^blob:/))
    const second = renderHook(() => useImageSrc(ref))
    await waitFor(() => expect(second.result.current).toBe(first.result.current))
    await deleteImage(ref)
    await waitFor(() => expect(first.result.current).toBeUndefined())
    expect(second.result.current).toBeUndefined()
  })
  it('없는 사진 참조는 undefined', async () => {
    const { result } = renderHook(() => useImageSrc('img:nothing'))
    await new Promise((r) => setTimeout(r, 50))
    expect(result.current).toBeUndefined()
  })
})

describe('pruneUnusedImages', () => {
  it('어딘가에서 쓰는 사진은 남기고, 아무도 안 쓰는 사진만 지운다', async () => {
    const avatar = await putImage(pngBlob())
    const inContent = await putImage(pngBlob())
    const unused = await putImage(pngBlob())
    await updateMe({ avatar: { kind: 'image', src: avatar } })
    await setContent('chats.adCards', [{ title: '광고', image: inContent }])
    expect(await pruneUnusedImages()).toBe(1)
    const left = await db.images.toCollection().primaryKeys()
    expect(left.sort()).toEqual([imageIdOf(avatar), imageIdOf(inContent)].sort())
    expect(left).not.toContain(imageIdOf(unused))
  })
  it('사진이 없으면 아무것도 읽지 않고 0', async () => {
    expect(await pruneUnusedImages()).toBe(0)
  })
})
