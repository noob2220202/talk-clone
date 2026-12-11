import { describe, expect, it } from 'vitest'
import { ME_ID, type FeedPost } from '@/data/types'
import { fromAdView, newAdView, toAdView } from '@/screens/feed/adSheets'
import { FEED_ADS, FEED_BANNER, sanitizeAds, sanitizeBanner } from '@/screens/feed/content'
import { newPostView, photosOf, shapeOf, toPostInput, toPostView } from '@/screens/feed/postSheet'

/*
 * 소식 편집 시트의 값 바꾸기(저장된 꼴 ↔ 시트의 꼴). 시트 자체(열기·저장 단추)는 edit-core 의 시험이 본다.
 */

const SQUARE = { width: 1080, height: 1080 }
const PORTRAIT = { width: 1080, height: 1350 }

const post = (over: Partial<FeedPost> = {}): FeedPost => ({
  id: 'post-x',
  authorId: 'friend-a',
  kind: 'profileUpdate',
  createdAt: 1_000,
  photos: [SQUARE],
  likeCount: 2,
  commentCount: 0,
  authorName: '이름',
  authorAvatar: { kind: 'default', tone: 'blue' },
  ...over,
})

/** 저장소 없이: 'img:big' 만 크기를 안다 */
const fakeSize = async (ref: string) => (ref === 'img:big' ? { width: 900, height: 1600 } : undefined)

describe('사진 모양(shapeOf)', () => {
  it('첫 사진의 비율: 1:1, 4:5, 그 밖', () => {
    expect(shapeOf([SQUARE], 'post')).toBe('square')
    expect(shapeOf([PORTRAIT, SQUARE], 'profileUpdate')).toBe('portrait')
    expect(shapeOf([{ width: 900, height: 1600 }], 'post')).toBe('original')
  })
  it('사진이 없으면 종류에 따라(기준: 프로필 업데이트 1:1, 글 4:5)', () => {
    expect(shapeOf([], 'profileUpdate')).toBe('square')
    expect(shapeOf([], 'post')).toBe('portrait')
  })
})

describe('게시물 ↔ 시트 값', () => {
  it('쓴 사람: 친구 글은 friend, 내 글은 me(이름·그림은 지금 것)', () => {
    expect(toPostView(post()).author).toEqual({ id: 'friend-a', name: '이름', avatar: { kind: 'default', tone: 'blue' }, kind: 'friend' })
    expect(toPostView(post({ authorId: ME_ID })).author.kind).toBe('me')
  })
  it('바꾸지 않고 저장하면 저장 값이 그대로다(예시 데이터 게시물)', async () => {
    const original = post({ text: '본문\n둘째 줄', photos: [PORTRAIT, PORTRAIT] })
    expect(await toPostInput(toPostView(original), fakeSize)).toEqual({
      authorId: 'friend-a',
      kind: 'profileUpdate',
      createdAt: 1_000,
      photos: [PORTRAIT, PORTRAIT],
      text: '본문\n둘째 줄',
      likeCount: 2,
      commentCount: 0,
    })
  })
  it('본문이 띄어쓰기·줄바꿈뿐이면 본문 없음(undefined = 지우기), 아니면 그대로', async () => {
    const view = toPostView(post())
    expect((await toPostInput({ ...view, text: ' \n ' }, fakeSize)).text).toBeUndefined()
    expect((await toPostInput({ ...view, text: ' 앞뒤 띄어쓰기 ' }, fakeSize)).text).toBe(' 앞뒤 띄어쓰기 ')
  })
  it('친구가 아닌 사람은 쓴 사람이 될 수 없다', async () => {
    const view = toPostView(post())
    await expect(toPostInput({ ...view, author: { ...view.author, id: 'person-1', kind: 'other' } }, fakeSize)).rejects.toThrow()
  })
  it('새 게시물: 나, 그 시각, 글, 사진 없음 → 4:5', () => {
    const v = newPostView(undefined, 5_000)
    expect(v.author).toMatchObject({ id: ME_ID, name: '나', kind: 'me' })
    expect(v).toMatchObject({ createdAt: 5_000, kind: 'post', photos: [], shape: 'portrait', text: '', likeCount: 0, commentCount: 0 })
  })
})

describe('사진 저장(photosOf)', () => {
  const photos = [{ src: 'img:big', width: 1080, height: 1080 }, { width: 700, height: 500 }]
  it('1:1·4:5 는 정한 크기(사진은 틀에 맞춰 잘림), 사진 참조는 그대로', async () => {
    expect(await photosOf({ shape: 'square', photos }, fakeSize)).toEqual([{ ...SQUARE, src: 'img:big' }, SQUARE])
    expect(await photosOf({ shape: 'portrait', photos }, fakeSize)).toEqual([{ ...PORTRAIT, src: 'img:big' }, PORTRAIT])
  })
  it('사진 그대로: 고른 사진의 크기, 모르면(사진 없음) 그 자리의 크기', async () => {
    expect(await photosOf({ shape: 'original', photos }, fakeSize)).toEqual([
      { width: 900, height: 1600, src: 'img:big' },
      { width: 700, height: 500 },
    ])
  })
})

describe('광고 게시물 값', () => {
  it('기본값은 다듬어도 같다', () => {
    expect(sanitizeAds(FEED_ADS)).toEqual(FEED_ADS)
  })
  it('칸이 빠지거나 틀린 항목은 빈 글자·0 으로, 객체가 아닌 항목은 뺀다', () => {
    expect(sanitizeAds([null, 3, { position: -2.4, likeCount: 'x', title: '제목' }])).toEqual([
      { id: 'ad-3', position: 0, advertiser: '', logoSrc: '', imageSrc: '', buttonLabel: '', title: '제목', description: '', likeCount: 0 },
    ])
  })
  it('id(React key)는 겹치지 않는다: 빠졌거나 앞 항목과 같으면 새로 짓는다(verify-feed)', () => {
    const ids = sanitizeAds([{}, { id: 'ad-1' }, { id: 'x' }, { id: 'x' }, { id: 'ad-5' }]).map((a) => a.id)
    expect(ids).toEqual(['ad-1', 'ad-2', 'x', 'ad-4', 'ad-5'])
    expect(sanitizeAds([{ id: 'ad-2' }, {}]).map((a) => a.id)).toEqual(['ad-2', 'ad-2-2'])
  })
  it('시트 값 ↔ 저장 값: 지운 그림은 빈 글자로 저장, 빈 글자 그림은 시트에서 "사진 없음"', () => {
    const view = toAdView({ ...FEED_ADS[0], logoSrc: '' })
    expect(view.logoSrc).toBeUndefined()
    expect(fromAdView({ ...view, imageSrc: undefined })).toEqual({ ...FEED_ADS[0], logoSrc: '', imageSrc: '' })
  })
  it('새 광고는 id 가 서로 다르고 게시물 2개 뒤', () => {
    const a = newAdView()
    const b = newAdView()
    expect(a.id).not.toBe(b.id)
    expect(a.position).toBe(2)
  })
  it('옛 기본 그림 경로(2026-12-11 에 뺀 흐린 그림)는 빈 글자 = 회색 빈 자리로, 고른 사진 · 다른 경로는 그대로', () => {
    const saved = { ...FEED_ADS[0], logoSrc: '/assets/feed/ad-post-logo.png', imageSrc: '/assets/feed/ad-post-image.png' }
    expect(sanitizeAds([saved])).toEqual(FEED_ADS)
    expect(sanitizeAds([{ ...saved, logoSrc: 'img:logo', imageSrc: '/assets/friends/ad-banner-bmart.png' }])[0]).toMatchObject({
      logoSrc: 'img:logo',
      imageSrc: '/assets/friends/ad-banner-bmart.png',
    })
  })
})

describe('소식 배너 값', () => {
  it('기본값은 다듬어도 같다', () => {
    expect(sanitizeBanner(FEED_BANNER)).toEqual(FEED_BANNER)
  })
  it('옛 기본 그림 경로는 지금 기본 그림으로, 고른 사진 · 빈 글자는 그대로', () => {
    expect(sanitizeBanner({ src: '/assets/feed/ad-banner-bmart-feed.png', label: '광고 배너' })).toEqual(FEED_BANNER)
    expect(sanitizeBanner({ src: 'img:banner', label: '배너' })).toEqual({ src: 'img:banner', label: '배너' })
    expect(sanitizeBanner({ src: '', label: '광고 배너' }).src).toBe('')
  })
  it('칸이 빠지거나 틀리면: 그림은 빈 글자(회색 자리), 이름은 기본 이름', () => {
    expect(sanitizeBanner({ src: 3 })).toEqual({ src: '', label: FEED_BANNER.label })
    expect(sanitizeBanner([])).toEqual({ src: '', label: FEED_BANNER.label })
  })
})
