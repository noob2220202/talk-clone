import {
  type ChannelAd,
  type GameBanner,
  type GameContent,
  type MoreAd,
  type ProductItem,
  type VideoAdState,
  type Weather,
  CHANNEL_AD,
  GAME,
  MORE_AD,
  WEATHER,
} from '@/screens/more/content'
import { type NowCard, NOW_CARDS } from '@/screens/more/nowCards'
import { type ServiceItem, SERVICE_PAGES, SERVICES_PER_PAGE } from '@/screens/more/services'

/*
 * 저장소에서 읽은 화면 내용을 화면이 믿고 쓸 수 있는 꼴로 고른다(옛 저장값·잘못된 값이 와도 화면이 깨지지 않게).
 * 값이 없거나 형이 다르면 그 칸만 기본값으로 둔다. 저장할 때는 아래 store… 함수의 꼴로 적는다(moreSheets.ts).
 *
 * 그림 칸
 *   - 읽기: 칸이 있으면 그 값(지운 그림 '' 와 undefined 는 "그림 없음" = 빈 자리), 칸이 아예 없으면 기본 그림.
 *   - 저장: 지운 그림은 '' 로 적는다(store…). 백업(JSON)은 값이 undefined 인 칸을 버려서, undefined 로 저장하면 백업을
 *     되살렸을 때 칸이 없는 것으로 읽혀 지운 그림 대신 기본 그림이 돌아왔다(검수 2026-12-11). '' 는 JSON 을 거쳐도 남는다.
 * 목록 항목의 기본값
 *   - key 가 있는 항목은 같은 key 의 기본 항목에서 빠진 칸을 채운다. 새로 더한 항목은 key 가 새것이라 기본 항목이 없다.
 *     순번으로 찾던 때는 첫 칸을 지우고 새 칸을 더하면 새 칸이 그 순번 기본 칸의 그림을 물려받았다
 *     (새 서비스 칸에 예약하기 그림, 새 나우 카드에 6번 카드 그림 — 검수 2026-12-11).
 *   - key 가 없는 항목(코드로 넣은 일부 값, 예 `[[{ name: 'A' }]]`)만 같은 순번의 기본 항목에서 채운다.
 */

type Bag = Record<string, unknown>

const bag = (v: unknown): Bag => (v !== null && typeof v === 'object' && !Array.isArray(v) ? (v as Bag) : {})
const str = (v: unknown, fallback: string): string => (typeof v === 'string' ? v : fallback)
const bool = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback)
const num = (v: unknown, fallback: number, min: number, max: number): number =>
  typeof v === 'number' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : fallback
const color = (v: unknown, fallback: string): string => (typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) ? v : fallback)

/** 그림 칸 읽기: 칸이 있으면(지운 값 '' · undefined 포함) 그 값, 칸이 없으면 기본값 */
function image(o: Bag, key: string, fallback: string | undefined): string | undefined {
  if (!(key in o)) return fallback
  const v = o[key]
  return typeof v === 'string' && v !== '' ? v : undefined
}

/** 그림 칸 저장: 지운 그림(undefined)은 '' */
const keep = (src: string | undefined): string => src ?? ''

function list<T>(v: unknown, fallback: T[], item: (raw: unknown, i: number) => T, max: number): T[] {
  return Array.isArray(v) ? v.slice(0, max).map(item) : fallback
}

/** 빠진 칸을 채울 기본 항목: key 가 있으면 같은 key 의 것(없으면 새 항목이라 없음), key 가 없으면 같은 순번의 것 */
function defaultOf<T extends { key: string }>(o: Bag, all: readonly T[], sameIndex: T | undefined): T | undefined {
  return typeof o.key === 'string' && o.key !== '' ? all.find((d) => d.key === o.key) : sameIndex
}

/** 한 목록 안에서 key 가 겹치면(잘못된 값) 뒤의 것에 새 key 를 준다 — 화면의 목록 key 가 겹치지 않게 */
function uniqueKeys<T extends { key: string }>(items: T[], prefix: string): T[] {
  const seen = new Set<string>()
  return items.map((item, i) => {
    const key = seen.has(item.key) ? `${prefix}-${i}` : item.key
    seen.add(key)
    return key === item.key ? item : { ...item, key }
  })
}

/**
 * 목록마다 넣을 수 있는 수. 넘는 항목은 읽을 때 버린다 → 편집 시트는 저장할 때 넘으면 알리고 저장하지 않는다(moreSheets.ts).
 *   services 한 쪽 4열 × 3줄 · products 상품 추천 광고의 칸(영상3 f2667) · banners 게임 배너(첫째는 다 보이고 둘째는 화면 끝에 걸침, 영상3 f3013)
 *   nowCards·genres 는 기준(6장·6개)보다 넉넉히 둔 앱의 값(카드는 2열로 늘어나고, 장르 줄은 화면 밖으로 넘치면 잘린다)
 */
export const LIST_MAX = { services: SERVICES_PER_PAGE, products: 3, nowCards: 12, banners: 2, genres: 10 } as const

const ALL_SERVICES = SERVICE_PAGES.flat()

export function sanitizeServicePages(v: unknown): ServiceItem[][] {
  const pages = Array.isArray(v) ? v : []
  return SERVICE_PAGES.map((defaults, p) => {
    if (!Array.isArray(pages[p])) return defaults
    const items = list(pages[p], defaults, (raw, i) => sanitizeService(bag(raw), defaults[i], `custom-${p}-${i}`), LIST_MAX.services)
    return uniqueKeys(items, `custom-${p}`)
  })
}

function sanitizeService(o: Bag, sameIndex: ServiceItem | undefined, newKey: string): ServiceItem {
  const fallback = defaultOf(o, ALL_SERVICES, sameIndex)
  return {
    key: str(o.key, '') || fallback?.key || newKey,
    name: str(o.name, fallback?.name ?? ''),
    icon: image(o, 'icon', fallback?.icon),
    dot: bool(o.dot, fallback?.dot ?? false),
  }
}

export const storeServicePages = (pages: ServiceItem[][]): ServiceItem[][] =>
  pages.map((items) => items.map((s) => ({ ...s, icon: keep(s.icon) })))

const AD_STATES: VideoAdState[] = ['poster', 'playing', 'paused']

export function sanitizeAd(v: unknown): MoreAd {
  const o = bag(v)
  return {
    kind: o.kind === 'products' ? 'products' : 'video',
    state: AD_STATES.find((s) => s === o.state) ?? MORE_AD.state,
    poster: image(o, 'poster', MORE_AD.poster),
    playingImage: image(o, 'playingImage', MORE_AD.playingImage),
    progress: num(o.progress, MORE_AD.progress, 0, 660),
    title: str(o.title, MORE_AD.title),
    button: str(o.button, MORE_AD.button),
    headline: str(o.headline, MORE_AD.headline),
    products: list(o.products, MORE_AD.products, (raw): ProductItem => sanitizeProduct(raw), LIST_MAX.products),
    advertiser: str(o.advertiser, MORE_AD.advertiser),
    advertiserLogo: image(o, 'advertiserLogo', MORE_AD.advertiserLogo),
  }
}

function sanitizeProduct(raw: unknown): ProductItem {
  const o = bag(raw)
  return { caption: str(o.caption, ''), image: image(o, 'image', undefined) }
}

export const storeAd = (ad: MoreAd): MoreAd => ({
  ...ad,
  poster: keep(ad.poster),
  playingImage: keep(ad.playingImage),
  products: ad.products.map((p) => ({ ...p, image: keep(p.image) })),
  advertiserLogo: keep(ad.advertiserLogo),
})

export function sanitizeNowCards(v: unknown): NowCard[] {
  if (!Array.isArray(v)) return NOW_CARDS
  return uniqueKeys(
    list(v, NOW_CARDS, (raw, i) => sanitizeNowCard(bag(raw), NOW_CARDS[i], i), LIST_MAX.nowCards),
    'card',
  )
}

function sanitizeNowCard(o: Bag, sameIndex: NowCard | undefined, i: number): NowCard {
  const fallback = defaultOf(o, NOW_CARDS, sameIndex)
  const title = Array.isArray(o.title) ? o.title : []
  return {
    key: str(o.key, '') || fallback?.key || `card-${i}`,
    title: [str(title[0], fallback?.title[0] ?? ''), str(title[1], fallback?.title[1] ?? '')],
    description: str(o.description, fallback?.description ?? ''),
    boldDescription: bool(o.boldDescription, fallback?.boldDescription ?? false),
    layout: o.layout === 'notice' ? 'notice' : o.layout === 'normal' ? 'normal' : (fallback?.layout ?? 'normal'),
    background: color(o.background, fallback?.background ?? '#ffffff'),
    border: color(o.border, fallback?.border ?? '#e0e0e0'),
    image: image(o, 'image', fallback?.image),
  }
}

export const storeNowCards = (cards: NowCard[]): NowCard[] => cards.map((c) => ({ ...c, image: keep(c.image) }))

export function sanitizeWeather(v: unknown): Weather {
  const o = bag(v)
  const now = bag(o.now)
  return {
    region: str(o.region, WEATHER.region),
    now: { temp: num(now.temp, WEATHER.now.temp, -99, 99), icon: image(now, 'icon', WEATHER.now.icon) },
    forecasts: WEATHER.forecasts.map((fallback, i) => {
      const f = bag(Array.isArray(o.forecasts) ? o.forecasts[i] : undefined)
      return { label: str(f.label, fallback.label), temp: num(f.temp, fallback.temp, -99, 99), icon: image(f, 'icon', fallback.icon) }
    }),
  }
}

export const storeWeather = (w: Weather): Weather => ({
  ...w,
  now: { ...w.now, icon: keep(w.now.icon) },
  forecasts: w.forecasts.map((f) => ({ ...f, icon: keep(f.icon) })),
})

export function sanitizeChannelAd(v: unknown): ChannelAd {
  const o = bag(v)
  return {
    area: str(o.area, CHANNEL_AD.area),
    category: str(o.category, CHANNEL_AD.category),
    title: str(o.title, CHANNEL_AD.title),
    shopName: str(o.shopName, CHANNEL_AD.shopName),
    shopImage: image(o, 'shopImage', CHANNEL_AD.shopImage),
  }
}

export const storeChannelAd = (ad: ChannelAd): ChannelAd => ({ ...ad, shopImage: keep(ad.shopImage) })

export function sanitizeGame(v: unknown): GameContent {
  const o = bag(v)
  const card = bag(o.card)
  return {
    banners: list(o.banners, GAME.banners, (raw, i) => sanitizeBanner(raw, GAME.banners[i]), LIST_MAX.banners),
    dotCount: Math.round(num(o.dotCount, GAME.dotCount, 1, 10)),
    sectionTitle: str(o.sectionTitle, GAME.sectionTitle),
    genres: list(o.genres, GAME.genres, (raw) => str(raw, ''), LIST_MAX.genres),
    card: { image: image(card, 'image', GAME.card.image), players: str(card.players, GAME.card.players) },
  }
}

/** 배너에는 key 가 없어 같은 순번의 기본 배너에서 채운다(기본 배너에는 그림이 없어 그림을 물려받는 일은 없다) */
function sanitizeBanner(raw: unknown, fallback: GameBanner | undefined): GameBanner {
  const o = bag(raw)
  return {
    title: str(o.title, fallback?.title ?? ''),
    description: str(o.description, fallback?.description ?? ''),
    image: image(o, 'image', fallback?.image),
    icon: image(o, 'icon', fallback?.icon),
    best: bool(o.best, fallback?.best ?? false),
  }
}

export const storeGame = (game: GameContent): GameContent => ({
  ...game,
  banners: game.banners.map((b) => ({ ...b, image: keep(b.image), icon: keep(b.icon) })),
  card: { ...game.card, image: keep(game.card.image) },
})
