// 채팅 탭 화면 내용(광고 카드·목록 광고 줄·이모티콘 작은 그림): 저장된 값 다듬기와 편집 시트 값 바꾸기.
import { describe, expect, it } from 'vitest'
import { emoticonNames, fromAdCardView, fromEmoticonThumbsView, toAdCardView } from '@/screens/chats/adSheets'
import { AD_LAYOUTS, isAdLayoutKey } from '@/screens/chats/adLayouts'
import {
  AD_CARDS,
  DEFAULT_AD_CARD,
  EMOTICON_THUMBS,
  isAdCardKey,
  isCroppedLogo,
  LIST_AD,
  sanitizeAdCard,
  sanitizeEmoticonThumbs,
  sanitizeListAd,
} from '@/screens/chats/content'

const BASE = AD_CARDS[DEFAULT_AD_CARD]

describe('저장된 값 다듬기(꼴이 틀려도 화면이 죽지 않게)', () => {
  it('광고 카드: 모르는 꼴은 기본 카드, 그림 한 장은 그대로, 글 + 그림의 틀린 칸은 기본 카드의 칸', () => {
    expect(sanitizeAdCard(null)).toBe(BASE)
    expect(sanitizeAdCard({ kind: 'video' })).toBe(BASE)
    expect(sanitizeAdCard({ kind: 'image', label: '광고', src: 'img:x' })).toEqual({ kind: 'image', label: '광고', src: 'img:x' })
    const fixed = sanitizeAdCard({ kind: 'composed', title: '새 제목', notes: 'not-array', tags: ['가', 3, '나'], art: 7 })
    expect(fixed).toMatchObject({ kind: 'composed', title: '새 제목', tags: ['가', '나'] })
    if (fixed.kind !== 'composed' || BASE.kind !== 'composed') throw new Error('composed')
    expect(fixed.notes).toEqual(BASE.notes)
    expect(fixed.art).toBe(BASE.art)
    expect(fixed.label).toBe(BASE.label)
  })

  it('광고 카드 짜임: 없거나 모르는 이름이면 광고 A 의 짜임(짜임을 고르기 전에 저장한 값), 아는 이름은 그대로', () => {
    const old = { kind: 'composed', label: '광고', title: '옛 카드', notes: [], tags: [], art: '' }
    expect(sanitizeAdCard(old)).toMatchObject({ layout: 'a', eyebrow: '', eyebrowIcon: '', subtitle: '' })
    expect(sanitizeAdCard({ ...old, layout: 'zzz' })).toMatchObject({ layout: 'a' })
    expect(sanitizeAdCard({ ...old, layout: 'k118', subtitle: '회색 줄', eyebrow: 3 })).toMatchObject({ layout: 'k118', subtitle: '회색 줄', eyebrow: '' })
    expect(isAdLayoutKey('k033')).toBe(true)
    expect(isAdLayoutKey('toString')).toBe(false)
  })

  it('검사 플래그 이름: 영상 1 의 a·c·d 와 영상 3 장면 여섯', () => {
    for (const key of ['a', 'c', 'd', 'k024', 'k033', 'k084', 'k089', 'k112', 'k118']) expect(isAdCardKey(key)).toBe(true)
    expect(isAdCardKey('b')).toBe(false)
    expect(isAdCardKey('constructor')).toBe(false)
  })

  it('기본 광고들은 짜임에 자리가 있는 칸만 채운다(평소 화면에 안 보이는 글이 없게)', () => {
    for (const card of Object.values(AD_CARDS)) {
      if (card.kind !== 'composed') continue
      const layout = AD_LAYOUTS[card.layout]
      expect(card.notes.length).toBeLessThanOrEqual(layout.notes.length)
      if (!layout.eyebrow) expect(card.eyebrow).toBe('')
      if (!layout.subtitle) expect(card.subtitle).toBe('')
      if (!layout.tags) expect(card.tags).toEqual([])
      expect(card.title).not.toBe('')
    }
  })

  it('목록 광고 줄: 자리는 0..99999 정수, 글자가 아닌 칸은 기본값', () => {
    expect(sanitizeListAd('x')).toBe(LIST_AD)
    expect(sanitizeListAd({ ...LIST_AD, afterRooms: -3 }).afterRooms).toBe(0)
    expect(sanitizeListAd({ ...LIST_AD, afterRooms: 2.7 }).afterRooms).toBe(2)
    expect(sanitizeListAd({ ...LIST_AD, afterRooms: 1e9 }).afterRooms).toBe(99_999)
    expect(sanitizeListAd({ afterRooms: 'a', title: '', logo: null })).toEqual({ ...LIST_AD, title: '' })
  })

  it('이모티콘 작은 그림: 글자가 아닌 값은 뺀다', () => {
    expect(sanitizeEmoticonThumbs([])).toBe(EMOTICON_THUMBS)
    expect(sanitizeEmoticonThumbs({ a: 'img:1', b: 2, c: '' })).toEqual({ a: 'img:1', c: '' })
  })

  it('잘라 온 로고만 가장자리 선을 끈다(편집에서 고른 사진·다른 자산은 선을 그린다)', () => {
    expect(isCroppedLogo('/assets/chats/logo-gift.png')).toBe(true)
    expect(isCroppedLogo(LIST_AD.logo)).toBe(false)
    expect(isCroppedLogo('img:abc')).toBe(false)
    expect(isCroppedLogo('/assets/chats/ad-a-art.png')).toBe(false)
  })
})

describe('편집 시트 값', () => {
  it('기본 카드 → 시트 값 → 카드: 그대로 저장하면 기본 카드와 같다', () => {
    expect(fromAdCardView(toAdCardView(BASE), BASE)).toEqual(BASE)
    for (const card of Object.values(AD_CARDS)) expect(fromAdCardView(toAdCardView(card), card)).toEqual(card)
  })

  it('모양을 바꾸면 그 모양의 칸만 쓴다. 지운 그림은 빈 글자, 제목이 없으면 화면 읽기 이름은 "광고"', () => {
    const view = toAdCardView(BASE)
    expect(fromAdCardView({ ...view, kind: 'image', src: undefined }, BASE)).toEqual({ kind: 'image', label: BASE.label, src: '' })
    expect(fromAdCardView({ ...view, title: ' ', art: undefined }, BASE)).toMatchObject({ kind: 'composed', label: '광고', art: '' })
    expect(() => fromAdCardView({ ...view, kind: '' }, BASE)).toThrow('모양을 고르세요')
  })

  it('짜임을 바꾸면 그 짜임으로 저장하고, 다른 칸의 글은 남긴다(그 짜임에 자리가 없으면 안 보일 뿐)', () => {
    const view = { ...toAdCardView(BASE), kind: 'k033', eyebrow: '머리줄', eyebrowIcon: undefined }
    expect(fromAdCardView(view, BASE)).toMatchObject({ kind: 'composed', layout: 'k033', eyebrow: '머리줄', eyebrowIcon: '', tags: ['스파이더버스', '예고편', '최초공개'] })
  })

  it('이모티콘 이름: 채팅방이 그리는 이름 + 표의 이름(점이 든 이름은 뺀다), 그림이 빈 이름은 저장하지 않는다', () => {
    const names = emoticonNames({ 'sticker-1': 'a', 'my.name': 'b', extra: 'c' })
    expect(names).toEqual(expect.arrayContaining(['sticker-1', 'big-emoji-1', 'extra']))
    expect(names).not.toContain('my.name')
    expect(fromEmoticonThumbsView({ thumbs: { 'sticker-1': 'img:1', 'big-emoji-1': undefined, x: '' } })).toEqual({ 'sticker-1': 'img:1' })
  })
})
