// 쇼핑 홈 내용(content.ts)의 맞추기 함수와 숫자 표기(format.ts).
// 편집 모드로 저장한 값은 어떤 꼴로 올지 모른다(예전 판의 칸 수, 잘못된 형) → 화면이 깨지지 않게 맞춰지는지 본다.
import { describe, expect, it } from 'vitest'
import { formatCount, formatWon } from '@/screens/shop/format'
import { coerceLike, sanitizeDeals, type ShopChips, type ShopDeals, type ShopIcons } from '@/screens/shop/home/content'
import { SHOP_CHIPS, SHOP_DEALS, SHOP_FORME, SHOP_ICONS } from '@/screens/shop/home/defaults'

describe('coerceLike', () => {
  it('형이 다르면 빈 값, 수는 0 이상 정수', () => {
    const out = coerceLike({ a: 3, b: -2.6, c: 'x', d: 'true' }, { a: '', b: 0, c: 0, d: false })
    expect(out).toEqual({ a: '', b: 0, c: 0, d: false })
    expect(coerceLike({ n: 12.4 }, { n: 0 })).toEqual({ n: 12 })
  })

  it('객체가 아니면 모두 빈 값', () => {
    expect(coerceLike(null, { a: 'x', b: 1 })).toEqual({ a: '', b: 0 })
  })
})

describe('sanitizeDeals', () => {
  it('예전 판(표·꼬리표·표 그림 칸 없음)도 받는다', () => {
    const old = { items: [{ id: 'a', name: '상품', kind: 'talkdeal', social: 'sold', price: 1000 }] } as unknown as ShopDeals
    const out = sanitizeDeals(old)
    expect(out.badgeImage).toBe('')
    expect(out.items[0]).toMatchObject({ id: 'a', kind: 'talkdeal', social: 'sold', badge: false, cornerLabel: '' })
  })

  it('모르는 값 모양·아래 줄은 기본으로, 겹친 id 는 새로 짓는다', () => {
    const out = sanitizeDeals({
      badgeImage: 'img:1',
      items: [
        { ...SHOP_DEALS.items[0], kind: 'weird' as never, social: 'nope' as never },
        { ...SHOP_DEALS.items[0] },
      ],
    })
    expect(out.badgeImage).toBe('img:1')
    expect(out.items[0].kind).toBe('plain')
    expect(out.items[0].social).toBe('orders')
    expect(out.items[1].id).not.toBe(out.items[0].id)
  })

  it('기본 목록은 id 가 겹치지 않고 그대로 통과한다', () => {
    const ids = SHOP_DEALS.items.map((d) => d.id)
    expect(new Set(ids).size).toBe(ids.length)
    expect(sanitizeDeals(SHOP_DEALS)).toEqual(SHOP_DEALS)
  })
})

describe('For me 기본값', () => {
  it('예전 판(칸 세 개)에 빠진 칸만 기본값으로 채운다', () => {
    const merged = coerceLike({ ...SHOP_FORME, ...{ position: 3, image1: '', image2: '' } }, SHOP_FORME)
    expect(merged.position).toBe(3)
    expect(merged.chip1).toBe(SHOP_FORME.chip1)
    const cleared = coerceLike({ ...SHOP_FORME, title1: '' }, SHOP_FORME)
    expect(cleared.title1).toBe('')
  })
})

describe('아이콘 판 · 칩 줄(숨기기 없음)', () => {
  it('null 이 저장돼 있으면 기본값 그대로', () => {
    const stored = null as ShopIcons | null
    expect(coerceLike({ ...SHOP_ICONS, ...stored }, SHOP_ICONS)).toEqual(SHOP_ICONS)
    const chips = null as ShopChips | null
    expect(coerceLike({ ...SHOP_CHIPS, ...chips }, SHOP_CHIPS)).toEqual(SHOP_CHIPS)
  })

  it('예전 판(칸 일부만)은 빠진 칸만 기본값, 비운 칸은 빈 글자로 남는다', () => {
    const merged = coerceLike({ ...SHOP_ICONS, ...{ giftLabel: '선물', tooltip: '' } }, SHOP_ICONS)
    expect(merged.giftLabel).toBe('선물')
    expect(merged.tooltip).toBe('')
    expect(merged.groceryIcon2).toBe(SHOP_ICONS.groceryIcon2)
    const chips = coerceLike({ ...SHOP_CHIPS, ...{ talkdealBadge: '', home: 7 } }, SHOP_CHIPS)
    expect(chips.talkdealBadge).toBe('')
    expect(chips.home).toBe('')
    expect(chips.gift).toBe(SHOP_CHIPS.gift)
  })
})

describe('format', () => {
  it('쉼표와 단위', () => {
    expect(formatWon(25500)).toBe('25,500원')
    expect(formatCount(1234567)).toBe('1,234,567')
    expect(formatWon(0)).toBe('0원')
  })
})
