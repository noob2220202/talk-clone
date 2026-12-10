import { isAvatarSpec } from '@/components/edit/guards'
import type { AvatarSpec } from '@/data/avatar'
import type { ChannelResult, EmoticonStyle, FixedResults, ProfileResult, ReserveResult, SearchAd, ShopResult } from '@/screens/search/content'
import { DEFAULT_FACE } from '@/screens/search/metrics'

/*
 * 저장소(content 표)에서 읽은 검색 화면 내용을 그릴 수 있는 꼴로 맞춘다.
 * 저장소는 "배열인지·객체인지"까지만 본다(docs/api/data.md E3). 다른 판의 백업 등으로 칸이 빠지거나 형이 틀려도
 * 화면이 죽지 않게: 빠진 글자는 빈 글자, 참거짓은 false, 목록은 빈 배열로 채우고, 객체가 아닌 항목은 뺀다.
 * 편집 시트(initialSheets.ts·resultSheets.ts)가 저장하는 값은 늘 모든 칸이 차 있으므로 보통은 그대로 지나간다.
 * 기본값(content.ts)도 이 함수를 지나는데, 결과가 기본값과 같은 내용이라 평소 화면은 그대로다(searchContent.test.ts).
 */

type Loose = Record<string, unknown>

const isObject = (v: unknown): v is Loose => typeof v === 'object' && v !== null && !Array.isArray(v)
const text = (v: unknown): string => (typeof v === 'string' ? v : '')
/** 빈 글자면 없음(그 줄·표시를 그리지 않는 칸) */
const optText = (v: unknown): string | undefined => (typeof v === 'string' && v !== '' ? v : undefined)
const flag = (v: unknown): boolean => v === true
const positive = (v: unknown): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : undefined)
const objects = (v: unknown): Loose[] => (Array.isArray(v) ? v.filter(isObject) : [])

/** 그릴 수 없는 그림 값이면 파랑 기본 그림(모양 확인은 편집 부품과 같은 isAvatarSpec) */
const avatarOf = (v: unknown): AvatarSpec => (isAvatarSpec(v) ? v : DEFAULT_FACE)

/**
 * 목록 항목의 id 를 겹치지 않게 짓는 함수를 만든다(id 는 React key 다).
 * 빠졌거나 앞 항목과 같으면 `<prefix>-<자리 번호>` 로 새로 짓는다(feed 의 sanitizeAds 와 같은 규칙).
 */
function idMaker(prefix: string): (raw: unknown, index: number) => string {
  const used = new Set<string>()
  return (raw, index) => {
    let id = typeof raw === 'string' && raw && !used.has(raw) ? raw : `${prefix}-${index + 1}`
    for (let n = 2; used.has(id); n++) id = `${prefix}-${index + 1}-${n}`
    used.add(id)
    return id
  }
}

/** 광고 카드. 그림이 없으면 카드를 그리지 않는다(null) — 그림이 카드의 전부라서 */
export function sanitizeAd(value: unknown): SearchAd | null {
  if (!isObject(value)) return null
  const src = text(value.src)
  if (!src) return null
  const width = positive(value.width)
  const height = positive(value.height)
  return width && height ? { src, label: text(value.label), width, height } : { src, label: text(value.label) }
}

export function sanitizeEmoticonStyles(value: readonly unknown[]): EmoticonStyle[] {
  const idOf = idMaker('style')
  return value.filter(isObject).map((s, i) => {
    const imageWidth = positive(s.imageWidth)
    const style: EmoticonStyle = { key: idOf(s.key, i), label: text(s.label), image: text(s.image) }
    return imageWidth ? { ...style, imageWidth } : style
  })
}

function profilesOf(v: unknown): ProfileResult[] {
  const idOf = idMaker('profile')
  return objects(v).map((p, i) => ({
    id: idOf(p.id, i),
    name: text(p.name),
    statusMessage: optText(p.statusMessage),
    tags: Array.isArray(p.tags) ? p.tags.filter((t): t is string => typeof t === 'string' && t !== '') : [],
    avatar: avatarOf(p.avatar),
  }))
}

function channelsOf(v: unknown, idOf: (raw: unknown, index: number) => string, offset: number): ChannelResult[] {
  return objects(v).map((c, i) => ({
    id: idOf(c.id, offset + i),
    name: text(c.name),
    logo: avatarOf(c.logo),
    verified: flag(c.verified),
    friendsLabel: text(c.friendsLabel),
    consult: flag(c.consult),
    address: optText(c.address),
    coupon: optText(c.coupon),
  }))
}

function reserveOf(v: unknown): ReserveResult[] {
  const idOf = idMaker('reserve')
  return objects(v).map((r, i) => ({
    id: idOf(r.id, i),
    name: text(r.name),
    category: optText(r.category),
    discount: optText(r.discount),
    price: text(r.price),
    address: text(r.address),
    hours: optText(r.hours),
    tag: optText(r.tag),
    photo: optText(r.photo),
  }))
}

/**
 * 쇼핑 사진의 높이가 없거나 틀릴 때, 그리고 편집에서 새로 더한 상품의 사진 높이: 예약 사진과 같은 232.
 * 기준의 상품 사진은 화면 아래 끝에 잘려 원래 높이를 몰라 정한 값이다.
 */
export const DEFAULT_SHOP_PHOTO_H = 232

function shopOf(v: unknown): ShopResult[] {
  const idOf = idMaker('shop')
  return objects(v).map((s, i) => ({
    id: idOf(s.id, i),
    name: text(s.name),
    price: text(s.price),
    shipping: optText(s.shipping),
    seller: text(s.seller),
    sellerLabel: optText(s.sellerLabel),
    photo: optText(s.photo),
    photoHeight: positive(s.photoHeight) ?? DEFAULT_SHOP_PHOTO_H,
  }))
}

/**
 * 검색어별 고정 결과. 검색어가 비었거나 앞에 같은 검색어가 있으면 뺀다(fixedResultsFor 는 앞의 것을 찾으므로 뒤의 것은 보일 일이 없다).
 * 채널은 위(비즈니스)·아래 두 목록이 한 카드 안이라 id 를 함께 짓는다.
 */
export function sanitizeFixedResults(value: readonly unknown[]): FixedResults[] {
  const seen = new Set<string>()
  return value.filter(isObject).flatMap((r) => {
    const query = text(r.query).trim()
    if (!query || seen.has(query)) return []
    seen.add(query)
    const profiles = isObject(r.profiles) ? r.profiles : {}
    const channels = isObject(r.channels) ? r.channels : {}
    const reserve = isObject(r.reserve) ? r.reserve : {}
    const shop = isObject(r.shop) ? r.shop : {}
    const channelId = idMaker('channel')
    const business = channelsOf(channels.business, channelId, 0)
    return [
      {
        query,
        profiles: { items: profilesOf(profiles.items), more: flag(profiles.more) },
        channels: { business, others: channelsOf(channels.others, channelId, business.length), more: flag(channels.more) },
        reserve: { items: reserveOf(reserve.items), more: flag(reserve.more) },
        shop: { items: shopOf(shop.items), more: flag(shop.more) },
      },
    ]
  })
}
