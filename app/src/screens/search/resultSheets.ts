import { openEditSheet } from '@/components/edit/editSheets'
import type { Field } from '@/components/edit/editTypes'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { FIXED_RESULTS_KEY, type ChannelResult, type FixedResults, type ProfileResult, type ReserveResult, type ShopResult } from '@/screens/search/content'
import { setContent } from '@/data/edit'
import { newId } from '@/data/newId'
import { DEFAULT_SHOP_PHOTO_H, sanitizeFixedResults } from '@/screens/search/contentGuards'
import { DEFAULT_FACE } from '@/screens/search/metrics'
import { readFixedResults } from '@/screens/search/useSearchContent'

/*
 * 검색 결과의 고정 카드(프로필·채널·예약·쇼핑) 편집 시트(docs/api/search.md "편집 모드").
 * 이 카드들은 서버 결과 대신 "검색어 → 결과"로 적어 둔 화면 내용이다(content.ts FIXED_RESULTS, 키 search.fixedResults).
 *
 *   openFixedResultsSheet(query, section?)
 *     section 을 주면 그 카드만(카드를 눌렀을 때), 주지 않으면 네 카드 모두 + 검색어 칸("+" 고정 결과 추가·고치기).
 *     저장하면 목록에서 그 검색어의 항목을 바꾸고(없으면 맨 뒤에 더하고) setContent 로 목록 전체를 저장한다.
 *     "삭제"(그 검색어의 항목이 있을 때) = 그 검색어의 고정 결과를 지운다. "기본값으로" = 모든 검색어의 고정 결과를 처음대로.
 *
 * 채팅방·친구·메시지 카드는 여기서 고치지 않는다: 저장소에서 검색해 그리므로 채팅·친구 탭에서 고치면 저절로 바뀐다.
 */

export type FixedSection = 'profiles' | 'channels' | 'reserve' | 'shop'

/** 프로필 한 줄(시트 안): 태그는 쉼표로 이은 글자 하나로 고친다 */
type ProfileView = Omit<ProfileResult, 'tags'> & { tags: string }
/** 시트 값: 결과 꼴 그대로, 프로필 태그만 글자 */
export type FixedView = Omit<FixedResults, 'profiles'> & { profiles: { items: ProfileView[]; more: boolean } }

/** 태그 글자 → 태그들: 쉼표(, ，)로 나누고 앞뒤 빈칸을 떼고 빈 것은 뺀다 */
export function splitTags(text: string): string[] {
  return text
    .split(/[,，]/)
    .map((t) => t.trim())
    .filter(Boolean)
}

export function toFixedView(entry: FixedResults): FixedView {
  return { ...entry, profiles: { ...entry.profiles, items: entry.profiles.items.map((p) => ({ ...p, tags: p.tags.join(', ') })) } }
}

/** 시트 값 → 저장할 항목. 빈 글자 칸(상태 메시지·주소 등)은 "없음"으로 맞춘다(contentGuards) */
export function fromFixedView(view: FixedView): FixedResults | undefined {
  const entry = { ...view, profiles: { ...view.profiles, items: view.profiles.items.map((p) => ({ ...p, tags: splitTags(p.tags) })) } }
  return sanitizeFixedResults([entry])[0]
}

/** 아무 결과도 없는 새 항목(검색어만) */
export function emptyFixedResults(query: string): FixedResults {
  return {
    query,
    profiles: { items: [], more: false },
    channels: { business: [], others: [], more: false },
    reserve: { items: [], more: false },
    shop: { items: [], more: false },
  }
}

/**
 * 목록에서 검색어 `original` 의 항목을 `next` 로 바꾼다(없으면 맨 뒤에 더함). next 가 undefined 면 지운다.
 * 검색어를 바꾸어 다른 항목과 같아지면 오류(어느 쪽을 남길지 모르므로 — 시트가 알림으로 보이고 닫히지 않는다).
 */
export function replaceFixedEntry(list: readonly FixedResults[], original: string, next: FixedResults | undefined): FixedResults[] {
  const index = list.findIndex((r) => r.query === original)
  if (next && next.query !== original && list.some((r) => r.query === next.query)) {
    throw new Error(`"${next.query}" 의 고정 결과가 이미 있습니다`)
  }
  if (!next) return list.filter((_, i) => i !== index)
  if (index < 0) return [...list, next]
  return list.map((r, i) => (i === index ? next : r))
}

const PROFILE_FIELDS: Field[] = [
  { kind: 'avatar', key: 'avatar', label: '프로필 그림' },
  { kind: 'text', key: 'name', label: '이름' },
  { kind: 'text', key: 'statusMessage', label: '상태 메시지', help: '비우면 그 줄을 그리지 않습니다(줄 높이가 줄어듭니다).' },
  { kind: 'text', key: 'tags', label: '태그', help: '쉼표로 나눕니다. 예) 남, 여행' },
]

const CHANNEL_FIELDS: Field[] = [
  { kind: 'avatar', key: 'logo', label: '로고' },
  { kind: 'text', key: 'name', label: '채널 이름' },
  { kind: 'toggle', key: 'verified', label: '이름 뒤 인증 표시' },
  { kind: 'text', key: 'friendsLabel', label: '친구 수', help: '"친구" 뒤에 그대로 씁니다. 예) 9.2만' },
  { kind: 'toggle', key: 'consult', label: '"상담" 표시' },
  { kind: 'text', key: 'address', label: '주소(셋째 줄)', help: '비우면 그 줄을 그리지 않습니다.' },
  { kind: 'text', key: 'coupon', label: '쿠폰 띠 글자', help: '비우면 쿠폰 띠를 그리지 않습니다.' },
]

const RESERVE_FIELDS: Field[] = [
  { kind: 'image', key: 'photo', label: '사진', shape: 'rounded', help: '233 × 232 자리에 꽉 채워 보입니다. 없으면 회색 자리.' },
  { kind: 'text', key: 'name', label: '이름' },
  { kind: 'text', key: 'category', label: '분류', help: '비우면 그 줄을 그리지 않습니다.' },
  { kind: 'text', key: 'discount', label: '할인율(주황)', help: '예) 40%. 비우면 쓰지 않습니다.' },
  { kind: 'text', key: 'price', label: '가격', help: '예) 12,000원~' },
  { kind: 'text', key: 'address', label: '주소' },
  { kind: 'text', key: 'hours', label: '영업시간', help: '비우면 쓰지 않습니다.' },
  { kind: 'text', key: 'tag', label: '아래 회색 알약', help: '비우면 그리지 않습니다.' },
]

const SHOP_FIELDS: Field[] = [
  { kind: 'image', key: 'photo', label: '사진', shape: 'rounded', help: '폭 233 자리에 꽉 채워 보입니다. 없으면 회색 자리.' },
  { kind: 'number', key: 'photoHeight', label: '사진 높이', min: 60, max: 600 },
  { kind: 'text', key: 'name', label: '상품 이름' },
  { kind: 'text', key: 'price', label: '가격', help: '예) 25,900원' },
  { kind: 'text', key: 'shipping', label: '배송(트럭 그림 뒤)', help: '비우면 그 줄을 그리지 않습니다.' },
  { kind: 'text', key: 'seller', label: '판매처' },
  { kind: 'text', key: 'sellerLabel', label: '판매처 뒤 글자', help: '예) 톡딜. 비우면 구분선째 쓰지 않습니다.' },
]

const newProfile = (): ProfileView => ({ id: newId('profile'), name: '', tags: '', avatar: DEFAULT_FACE })
const newChannel = (): ChannelResult => ({ id: newId('channel'), name: '', logo: DEFAULT_FACE, verified: false, friendsLabel: '', consult: false })
const newReserve = (): ReserveResult => ({ id: newId('reserve'), name: '', price: '', address: '' })
const newShop = (): ShopResult => ({ id: newId('shop'), name: '', price: '', seller: '', photoHeight: DEFAULT_SHOP_PHOTO_H })

const MORE_HELP = '카드 아래 "더보기 >" 줄. 끄면 그 자리가 빈 여백이 됩니다.'

const SECTION_FIELDS: Record<FixedSection, Field[]> = {
  profiles: [
    { kind: 'list', key: 'profiles.items', label: '프로필', item: PROFILE_FIELDS, newItem: newProfile, help: '모두 빼면 프로필 카드가 없어집니다.' },
    { kind: 'toggle', key: 'profiles.more', label: '"더보기" 줄', help: MORE_HELP },
  ],
  channels: [
    {
      kind: 'list',
      key: 'channels.business',
      label: '비즈니스 채널',
      item: CHANNEL_FIELDS,
      newItem: newChannel,
      help: '이 목록 뒤에 "비즈니스 채널 전체 >" 줄이 옵니다(비어 있으면 그 줄도 없음).',
    },
    { kind: 'list', key: 'channels.others', label: '그 밖의 채널', item: CHANNEL_FIELDS, newItem: newChannel, help: '두 목록을 모두 비우면 채널 카드가 없어집니다.' },
    { kind: 'toggle', key: 'channels.more', label: '"더보기" 줄', help: MORE_HELP },
  ],
  reserve: [
    { kind: 'list', key: 'reserve.items', label: '예약', item: RESERVE_FIELDS, newItem: newReserve, help: '모두 빼면 예약 카드가 없어집니다.' },
    { kind: 'toggle', key: 'reserve.more', label: '"더보기" 줄', help: MORE_HELP },
  ],
  shop: [
    { kind: 'list', key: 'shop.items', label: '쇼핑', item: SHOP_FIELDS, newItem: newShop, help: '모두 빼면 쇼핑 카드가 없어집니다.' },
    { kind: 'toggle', key: 'shop.more', label: '"더보기" 줄', help: MORE_HELP },
  ],
}

const SECTION_TITLE: Record<FixedSection, string> = { profiles: '프로필', channels: '채널', reserve: '예약', shop: '쇼핑' }

const QUERY_FIELD: Field = { kind: 'text', key: 'query', label: '검색어', help: '이 글자를 그대로(앞뒤 빈칸은 무시) 입력했을 때 아래 카드들이 보입니다.' }

/** 고정 카드를 누르면(section) 또는 결과 화면의 "+"(section 없음). query = 지금 입력한 검색어 */
export function openFixedResultsSheet(query: string, section?: FixedSection): void {
  const q = query.trim()
  const list = readFixedResults()
  const existing = list.find((r) => r.query === q)
  const fields = section ? SECTION_FIELDS[section] : [QUERY_FIELD, ...SECTION_FIELDS.profiles, ...SECTION_FIELDS.channels, ...SECTION_FIELDS.reserve, ...SECTION_FIELDS.shop]
  openEditSheet<FixedView>({
    title: section ? `"${q}" ${SECTION_TITLE[section]} 결과` : `"${q}" 고정 결과`,
    value: toFixedView(existing ?? emptyFixedResults(q)),
    fields,
    onSave: async (v) => {
      const next = fromFixedView(v)
      if (!next) throw new Error('검색어를 적어 주세요')
      // 시트를 여는 동안 다른 곳에서 바뀌었을 수 있어 저장 때 목록을 다시 읽는다
      await setContent(FIXED_RESULTS_KEY, replaceFixedEntry(readFixedResults(), q, next))
    },
    // "삭제"는 네 카드를 함께 지우므로 전체 시트("+")에만 둔다. 카드 시트에서는 목록에서 항목을 빼면 된다
    onDelete: existing && !section ? () => setContent(FIXED_RESULTS_KEY, replaceFixedEntry(readFixedResults(), q, undefined)) : undefined,
    deleteMessage: `"${q}" 의 프로필·채널·예약·쇼핑 결과를 모두 지웁니다. "기본값으로"로 처음 결과를 되살릴 수 있습니다.`,
    actions: [resetContentAction(FIXED_RESULTS_KEY, '모든 검색어의 고정 결과를 기본값으로')],
    testId: section ? `edit-sheet-search-${section}` : 'edit-sheet-search-fixed',
  })
}
