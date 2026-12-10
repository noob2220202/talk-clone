/*
 * 친구 탭의 "화면 내용": 사람이 만든 것(친구·나)은 아니지만 바뀔 수 있는 광고·고정 카드·숫자.
 * ARCHITECTURE 10.1절: 이런 내용도 JSX 에 직접 쓰지 않고 여기에 자료로 모은다.
 * 글자·그림은 기준(friends.jpg, video1 t010)에 보이는 그대로다(광고·기업·서비스 이름이라 개인정보가 아니다).
 * 그림은 기준에서 잘라 온 자산이다(자른 자리는 docs/spec/friends.md 5절).
 *
 * 여기 값은 **기본값**이다(편집 단계, docs/EDITING.md 1절 "화면 내용"). 편집 모드에서 바꾼 값은 저장소 content 표에
 * 아래 키(FRIENDS_CONTENT_KEY)로 들어가고, 화면은 useContent(키, 기본값)로 읽는다. 바꾼 값이 없으면 이 값 그대로라
 * 평소 화면이 기준과 같다. 키와 값의 꼴은 docs/api/friends.md 2절.
 */

/** 화면 내용 키(content 표). 값의 꼴은 같은 이름의 기본값과 같다 */
export const FRIENDS_CONTENT_KEY = {
  banner: 'friends.banner',
  updateAd: 'friends.updateAd',
  topbarGift: 'friends.topbarGift',
  birthdayCheck: 'friends.birthdayCheck',
  listShortcuts: 'friends.listShortcuts',
} as const

/** 그림 한 장 + 화면 읽기용 이름. src 는 자산 경로 또는 편집에서 고른 사진('img:<id>'), 빈 글자면 그림 없음 */
export type ImageContent = {
  src: string
  label: string
}

/** 맨 위 광고 배너(그림 한 장에 글자까지 들어 있다). friends.jpg 30,262,660,187 */
export const BANNER: ImageContent = {
  src: '/assets/friends/ad-banner-bmart.png',
  label: '광고 배너',
}

/**
 * 업데이트 프로필 목록 사이에 끼어 있는 광고 칸(friends.jpg 3번째 칸).
 * 그림 한 장에 아바타·"AD" 원·빨간 점이 모두 들어 있다(299,553,97,97).
 * position: 목록에서 몇 번째 자리에 끼우는지(0부터). 친구가 그보다 적으면 맨 끝에 붙는다.
 * 편집에서 null 로 두면 광고 칸이 없다(형에 null 을 넣어 둔 까닭 — docs/api/data.md E3 "null 은 숨김").
 */
export type UpdateAdContent = {
  name: string
  src: string
  position: number
}

export const UPDATE_AD: UpdateAdContent | null = {
  name: '메리츠화재 보…',
  src: '/assets/friends/update-ad-meritz.png',
  position: 2,
}

/** 상단바 선물 그림(friends.jpg 571,82,37,46). 영상에서는 때때로 다른 그림으로 바뀌지만 규칙을 몰라 한 장이다 */
export const TOPBAR_GIFT: ImageContent = {
  src: '/assets/friends/topbar-gift.png',
  label: '선물하기',
}

/** 생일 구역 끝의 고정 줄(video1 t010 생일 확인 줄) */
export type BirthdayCheckContent = {
  text: string
  label: string
  avatarSrc: string
}

export const BIRTHDAY_CHECK: BirthdayCheckContent = {
  text: '친구의 생일을 확인해 보세요.',
  label: '친구의 생일 확인하기',
  avatarSrc: '/assets/friends/avatar-birthday-check.png',
}

export type ListShortcut = {
  /** 검수용 이름(data-testid="friends-<key>")이자 React key */
  key: string
  title: string
  /** 제목 뒤 회색 숫자 */
  count: number
  /** 자산 경로 또는 고른 사진('img:<id>'). 빈 글자면 그림 자리에 옅은 회색 칸 */
  avatarSrc: string
  /** 자른 그림의 높이(91~92). 90 자리의 왼쪽 위에 원래 크기로 놓는다(자산 그림일 때만 쓴다) */
  avatarHeight: number
}

/**
 * "친구 N" 머리줄 아래의 고정 줄 두 개(video1 t010): 추천친구 35, 채널 26.
 * 숫자가 무엇을 센 것인지 기준에 나오지 않아 데이터에서 계산하지 않고 보이는 값을 그대로 둔다.
 */
export const LIST_SHORTCUTS: ListShortcut[] = [
  { key: 'recommend', title: '추천친구', count: 35, avatarSrc: '/assets/friends/avatar-recommend.png', avatarHeight: 92 },
  { key: 'channel', title: '채널', count: 26, avatarSrc: '/assets/friends/avatar-channel.png', avatarHeight: 91 },
]

/** 자른 그림(흰 바탕이 든 자산)의 기본 높이. 새로 더한 줄처럼 높이를 모를 때 */
export const SHORTCUT_AVATAR_H = 91

/** 기준에서 잘라 온 자산 그림인지(자산은 자른 그대로의 크기·자리에 그려야 기준과 같다. 고른 사진은 아바타 모양으로 그린다) */
export function isAssetSrc(src: string): boolean {
  return src.startsWith('/assets/')
}

/*
 * 저장소에서 읽은 값을 그릴 수 있는 꼴로 맞춘다. 저장소(useContent)는 "배열인지·객체인지"까지만 본다(docs/api/data.md E3) —
 * 다른 판의 백업 등으로 칸이 빠져 있어도 화면이 죽지 않게 빈 글자·0 으로 채운다. 편집 시트가 저장하는 값은 늘 모든 칸이 차 있어
 * 보통은 그대로 지나간다(feed 의 sanitizeAds 와 같은 방법).
 */
const text = (v: unknown, fallback = '') => (typeof v === 'string' ? v : fallback)
const count = (v: unknown) => (typeof v === 'number' && Number.isFinite(v) ? Math.max(0, Math.round(v)) : 0)
const record = (v: unknown): Record<string, unknown> => (typeof v === 'object' && v !== null ? (v as Record<string, unknown>) : {})

export function sanitizeImage(value: unknown, defaults: ImageContent): ImageContent {
  const v = record(value)
  return { src: text(v.src), label: text(v.label) || defaults.label }
}

export function sanitizeUpdateAd(value: unknown): UpdateAdContent | null {
  if (value === null) return null
  const v = record(value)
  return { name: text(v.name), src: text(v.src), position: count(v.position) }
}

export function sanitizeBirthdayCheck(value: unknown): BirthdayCheckContent {
  const v = record(value)
  return { text: text(v.text), label: text(v.label) || BIRTHDAY_CHECK.label, avatarSrc: text(v.avatarSrc) }
}

/** 줄 목록. key 는 React key 라 겹치지 않게 한다(빠졌거나 앞 줄과 같으면 자리 번호로 새로 짓는다) */
export function sanitizeShortcuts(value: readonly unknown[]): ListShortcut[] {
  const used = new Set<string>()
  return value.flatMap((item, i) => {
    if (typeof item !== 'object' || item === null) return []
    const v = record(item)
    let key = text(v.key)
    if (!key || used.has(key)) key = `shortcut-${i + 1}`
    for (let n = 2; used.has(key); n++) key = `shortcut-${i + 1}-${n}`
    used.add(key)
    const height = typeof v.avatarHeight === 'number' && Number.isFinite(v.avatarHeight) ? v.avatarHeight : SHORTCUT_AVATAR_H
    return [{ key, title: text(v.title), count: count(v.count), avatarSrc: text(v.avatarSrc), avatarHeight: height }]
  })
}
