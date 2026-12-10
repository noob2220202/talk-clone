import { describe, expect, it } from 'vitest'
import { CHANNEL_AD, GAME, MORE_AD, MORE_CONTENT_KEY, PAY_BALANCE, WEATHER, formatWon } from '@/screens/more/content'
import { parseMoreTab } from '@/screens/more/moreTabs'
import { NOW_CARDS } from '@/screens/more/nowCards'
import {
  LIST_MAX,
  sanitizeAd,
  sanitizeChannelAd,
  sanitizeGame,
  sanitizeNowCards,
  sanitizeServicePages,
  sanitizeWeather,
  storeAd,
  storeChannelAd,
  storeGame,
  storeNowCards,
  storeServicePages,
  storeWeather,
} from '@/screens/more/sanitize'
import { LOADING_HIDDEN_ICONS, SERVICE_PAGES, SERVICES_PER_PAGE } from '@/screens/more/services'
import { WALLET_CARDS } from '@/screens/more/walletCards'

/*
 * 더보기 탭: 칩 주소, 저장값 다듬기(옛 값·잘못된 값이 와도 화면이 깨지지 않게), 기본값과 그림 파일.
 */

describe('칩 주소(?tab=)', () => {
  it('지갑·게임만 알아보고 나머지는 홈', () => {
    expect(parseMoreTab('wallet')).toBe('wallet')
    expect(parseMoreTab('game')).toBe('game')
    expect(parseMoreTab(null)).toBe('home')
    expect(parseMoreTab('')).toBe('home')
    expect(parseMoreTab('Wallet')).toBe('home')
  })
})

describe('돈은 모양만', () => {
  it('pay 잔액은 0원으로 고정이고 편집 키가 없다', () => {
    expect(PAY_BALANCE).toBe(0)
    expect(formatWon(PAY_BALANCE)).toBe('0원')
    expect(formatWon(1234567)).toBe('1,234,567원')
    expect(Object.values(MORE_CONTENT_KEY)).toEqual(['more.services', 'more.ad', 'more.nowCards', 'more.weather', 'more.channelAd', 'more.game'])
  })
})

describe('저장값 다듬기', () => {
  it('기본값은 그대로 지나간다', () => {
    expect(sanitizeServicePages(SERVICE_PAGES)).toEqual(SERVICE_PAGES)
    expect(sanitizeAd(MORE_AD)).toEqual(MORE_AD)
    expect(sanitizeNowCards(NOW_CARDS)).toEqual(NOW_CARDS)
    expect(sanitizeWeather(WEATHER)).toEqual(WEATHER)
    expect(sanitizeChannelAd(CHANNEL_AD)).toEqual(CHANNEL_AD)
    expect(sanitizeGame(GAME)).toEqual(GAME)
  })

  it('값이 없거나 형이 다르면 기본값', () => {
    for (const junk of [undefined, null, 3, 'x']) {
      expect(sanitizeServicePages(junk)).toEqual(SERVICE_PAGES)
      expect(sanitizeAd(junk)).toEqual(MORE_AD)
      expect(sanitizeNowCards(junk)).toEqual(NOW_CARDS)
      expect(sanitizeWeather(junk)).toEqual(WEATHER)
      expect(sanitizeChannelAd(junk)).toEqual(CHANNEL_AD)
      expect(sanitizeGame(junk)).toEqual(GAME)
    }
    // 빈 목록은 "모두 지움"이라 그대로 둔다(객체 칸은 기본값)
    expect(sanitizeNowCards([])).toEqual([])
    expect(sanitizeAd([])).toEqual(MORE_AD)
  })

  it('숫자는 범위 안으로, 모르는 상태는 기본 상태로', () => {
    const ad = sanitizeAd({ state: 'stopped', progress: 9999, kind: 'banner' })
    expect(ad.state).toBe(MORE_AD.state)
    expect(ad.progress).toBe(660)
    expect(ad.kind).toBe('video')
    expect(sanitizeAd({ kind: 'products', state: 'paused', progress: -5 })).toMatchObject({ kind: 'products', state: 'paused', progress: 0 })
    expect(sanitizeWeather({ now: { temp: -150 } }).now.temp).toBe(-99)
    expect(sanitizeWeather({ now: { temp: Number.NaN } }).now.temp).toBe(WEATHER.now.temp)
    expect(sanitizeGame({ dotCount: 3.6 }).dotCount).toBe(4)
    expect(sanitizeGame({ dotCount: 50 }).dotCount).toBe(10)
  })

  it('그림 칸: 지운 값은 빈 자리, 칸이 없으면 기본 그림', () => {
    expect(sanitizeAd({ poster: '' }).poster).toBeUndefined()
    expect(sanitizeAd({}).poster).toBe(MORE_AD.poster)
    expect(sanitizeWeather({ now: { icon: undefined } }).now.icon).toBeUndefined()
    expect(sanitizeChannelAd({ shopImage: 'img:abc' }).shopImage).toBe('img:abc')
  })

  it('목록은 정한 개수까지만, 빠진 칸은 채운다', () => {
    const pages = sanitizeServicePages([Array.from({ length: 20 }, (_, i) => ({ name: `칸${i}` }))])
    expect(pages).toHaveLength(SERVICE_PAGES.length)
    expect(pages[0]).toHaveLength(SERVICES_PER_PAGE)
    expect(pages[0][0]).toMatchObject({ key: SERVICE_PAGES[0][0].key, name: '칸0', dot: SERVICE_PAGES[0][0].dot })
    expect(pages[1]).toEqual(SERVICE_PAGES[1])
    const game = sanitizeGame({ banners: [{}, {}, {}], genres: ['가', 1] })
    expect(game.banners).toHaveLength(2)
    expect(game.genres).toEqual(['가', ''])
    const cards = sanitizeNowCards([{ title: ['한 줄'], layout: 'weird', background: 'red' }])
    expect(cards).toHaveLength(1)
    expect(cards[0].title).toEqual(['한 줄', NOW_CARDS[0].title[1]])
    expect(cards[0].layout).toBe(NOW_CARDS[0].layout)
    expect(cards[0].background).toBe(NOW_CARDS[0].background)
  })
})

/** 백업 파일(JSON)을 거친 값: undefined 인 칸은 사라진다 */
const viaJson = <T,>(v: T): unknown => JSON.parse(JSON.stringify(v))

describe('목록 항목의 기본값은 key 로 찾는다(검수 2026-12-11)', () => {
  it('첫 칸을 지우고 새 칸을 더해도 새 칸은 남의 그림을 물려받지 않는다', () => {
    const [first, ...rest] = SERVICE_PAGES[0]
    const added = { key: 'service-new-1', name: '새 서비스', icon: '', dot: false }
    const pages = sanitizeServicePages([[...rest, added]])
    expect(pages[0].map((s) => s.key)).toEqual([...rest.map((s) => s.key), 'service-new-1'])
    expect(pages[0].slice(0, -1)).toEqual(rest)
    expect(pages[0].at(-1)).toEqual({ key: 'service-new-1', name: '새 서비스', icon: undefined, dot: false })
    expect(pages[0].some((s) => s.key === first.key)).toBe(false)
  })

  it('새 칸에 그림 칸이 아예 없어도(옛 저장값) 기본 그림을 붙이지 않는다', () => {
    const pages = sanitizeServicePages([[{ key: 'service-new-2', name: '새 서비스' }]])
    expect(pages[0][0].icon).toBeUndefined()
    const cards = sanitizeNowCards([...NOW_CARDS.slice(1), { key: 'now-new-1', title: ['', ''] }])
    expect(cards.slice(0, -1)).toEqual(NOW_CARDS.slice(1))
    expect(cards.at(-1)?.image).toBeUndefined()
  })

  it('순서를 바꿔도 각 항목은 제 기본값을 쓴다', () => {
    const reversed = [...NOW_CARDS].reverse().map(({ key, title }) => ({ key, title }))
    expect(sanitizeNowCards(reversed)).toEqual([...NOW_CARDS].reverse())
  })

  it('key 가 겹치면 뒤의 것에 새 key 를 준다', () => {
    const one = SERVICE_PAGES[0][0]
    const pages = sanitizeServicePages([[one, { ...one, name: '복사' }]])
    expect(pages[0][0].key).toBe(one.key)
    expect(pages[0][1].key).not.toBe(one.key)
    expect(new Set(sanitizeNowCards([NOW_CARDS[0], NOW_CARDS[0]]).map((c) => c.key)).size).toBe(2)
  })
})

describe('지운 그림은 백업(JSON)을 거쳐도 지운 채로 돌아온다(검수 2026-12-11)', () => {
  it('저장 꼴(store…)은 지운 그림을 빈 글자로 적는다', () => {
    const ad = sanitizeAd({ poster: '' })
    expect(ad.poster).toBeUndefined()
    expect(storeAd(ad).poster).toBe('')
    expect(sanitizeAd(viaJson(storeAd(ad))).poster).toBeUndefined()
    // 고치기 전처럼 undefined 로 저장하면 JSON 에서 칸이 사라져 기본 그림이 돌아온다
    expect(sanitizeAd(viaJson(ad)).poster).toBe(MORE_AD.poster)
  })

  it('모든 그림 칸', () => {
    const pages = sanitizeServicePages(viaJson(storeServicePages([[{ ...SERVICE_PAGES[0][0], icon: undefined }]])))
    expect(pages[0][0].icon).toBeUndefined()
    const cards = sanitizeNowCards(viaJson(storeNowCards([{ ...NOW_CARDS[0], image: undefined }])))
    expect(cards[0].image).toBeUndefined()
    const weather = sanitizeWeather(
      viaJson(storeWeather({ ...WEATHER, now: { ...WEATHER.now, icon: undefined }, forecasts: WEATHER.forecasts.map((f) => ({ ...f, icon: undefined })) })),
    )
    expect([weather.now.icon, ...weather.forecasts.map((f) => f.icon)]).toEqual([undefined, undefined, undefined])
    expect(sanitizeChannelAd(viaJson(storeChannelAd({ ...CHANNEL_AD, shopImage: undefined }))).shopImage).toBeUndefined()
    const game = sanitizeGame(
      viaJson(storeGame({ ...GAME, banners: [{ title: 'A', description: '', best: false, image: undefined, icon: undefined }], card: { ...GAME.card, image: undefined } })),
    )
    expect([game.banners[0].image, game.banners[0].icon, game.card.image]).toEqual([undefined, undefined, undefined])
    const products = sanitizeAd(viaJson(storeAd({ ...MORE_AD, products: [{ caption: 'x', image: undefined }] }))).products
    expect(products).toEqual([{ caption: 'x', image: undefined }])
  })

  it('저장 꼴을 다시 다듬어도 같은 값(기본값 그대로 저장해도 보이는 것이 같다)', () => {
    expect(sanitizeServicePages(viaJson(storeServicePages(SERVICE_PAGES)))).toEqual(SERVICE_PAGES)
    expect(sanitizeNowCards(viaJson(storeNowCards(NOW_CARDS)))).toEqual(NOW_CARDS)
    expect(sanitizeAd(viaJson(storeAd(MORE_AD)))).toEqual(MORE_AD)
    expect(sanitizeWeather(viaJson(storeWeather(WEATHER)))).toEqual(WEATHER)
    expect(sanitizeChannelAd(viaJson(storeChannelAd(CHANNEL_AD)))).toEqual(CHANNEL_AD)
    expect(sanitizeGame(viaJson(storeGame(GAME)))).toEqual(GAME)
  })
})

describe('목록마다 넣을 수 있는 수', () => {
  it('LIST_MAX 와 읽을 때 자르는 수가 같다', () => {
    expect(LIST_MAX).toEqual({ services: SERVICES_PER_PAGE, products: 3, nowCards: 12, banners: 2, genres: 10 })
    const many = <T,>(n: number, f: (i: number) => T) => Array.from({ length: n }, (_, i) => f(i))
    expect(sanitizeServicePages([many(20, (i) => ({ key: `s${i}` }))])[0]).toHaveLength(LIST_MAX.services)
    expect(sanitizeAd({ products: many(9, () => ({})) }).products).toHaveLength(LIST_MAX.products)
    expect(sanitizeNowCards(many(30, (i) => ({ key: `n${i}` })))).toHaveLength(LIST_MAX.nowCards)
    expect(sanitizeGame({ banners: many(5, () => ({})), genres: many(20, () => '가') })).toMatchObject({
      banners: { length: LIST_MAX.banners },
      genres: { length: LIST_MAX.genres },
    })
  })
})

describe('기본값', () => {
  it('서비스 그리드: 쪽마다 12칸 이하, 열 때 그림이 늦는 칸은 1쪽 칸만', () => {
    expect(SERVICE_PAGES.map((p) => p.length)).toEqual([12, 12, 7])
    const page1 = new Set(SERVICE_PAGES[0].map((s) => s.key))
    for (const key of LOADING_HIDDEN_ICONS) expect(page1.has(key)).toBe(true)
  })

  it('기본 그림은 더보기 자산 폴더의 파일', () => {
    const srcs = [
      ...SERVICE_PAGES.flat().map((s) => s.icon),
      MORE_AD.poster,
      MORE_AD.playingImage,
      ...NOW_CARDS.map((c) => c.image),
      WEATHER.now.icon,
      ...WEATHER.forecasts.map((f) => f.icon),
    ]
    for (const src of srcs) expect(src).toMatch(/^\/assets\/more\/[a-z0-9/-]+\.png$/)
  })

  it('지갑 카드 묶음은 고정값이다(편집 키가 없다)', () => {
    expect(WALLET_CARDS.length).toBeGreaterThan(0)
    expect(Object.values(MORE_CONTENT_KEY).some((k) => k.includes('wallet'))).toBe(false)
  })
})
