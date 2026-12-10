/*
 * 친구 탭의 "화면 내용": 사람이 만든 것(친구·나)은 아니지만 바뀔 수 있는 광고·고정 카드·숫자.
 * ARCHITECTURE 10.1절: 이런 내용도 JSX 에 직접 쓰지 않고 여기에 자료로 모은다.
 * 글자·그림은 기준에 보이는 그대로다(광고·기업·서비스 이름이라 개인정보가 아니다). 새 기준 screenshots3 #01·#03 이
 * 옛 기준(friends.jpg, video1 t010)과 다른 곳은 새 기준을 따른다(배너·광고 칸·추천친구 수).
 * 그림은 스크린샷에서 잘라 온 자산이거나 잰 값으로 그린 SVG 다(자른 자리는 docs/spec/friends.md 5절).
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

/**
 * 맨 위 광고 배너(그림 한 장에 글자까지 들어 있다). screenshots3 #01 30,262,660,187(옛 friends.jpg 와 같은 자리).
 * 광고는 들어올 때마다 바뀐다(video3 k000·k005·k113 이 모두 다름). 기본은 스크린샷이 있는 #01 의 광고다.
 * 옛 기준(friends.jpg)의 배너·광고 칸 그림(ad-banner-bmart.png · update-ad-meritz.png, 스크린샷에서 잘라 흐리지 않음)은
 * 옛 검사(tools/specs/friends.json friends-top)가 편집 손잡이(__talkEdit.setContent)로 바꿔 넣어 쓴다.
 */
export const BANNER: ImageContent = {
  src: '/assets/friends/ad-banner-insurance.png',
  label: '광고 배너',
}

/**
 * 업데이트 프로필 목록 사이에 끼어 있는 광고 칸(screenshots3 #01 3번째 칸 "NICE지키미", 옛 friends.jpg 는 "메리츠화재 보…").
 * 그림 한 장에 아바타·"AD" 원·빨간 점이 모두 들어 있다(#01 284,554,97,97 · 옛 friends.jpg 299,553,97,97).
 * position: 목록에서 몇 번째 자리에 끼우는지(0부터). 친구가 그보다 적으면 맨 끝에 붙는다.
 * 편집에서 null 로 두면 광고 칸이 없다(형에 null 을 넣어 둔 까닭 — docs/api/data.md E3 "null 은 숨김").
 */
export type UpdateAdContent = {
  name: string
  src: string
  position: number
}

export const UPDATE_AD: UpdateAdContent | null = {
  name: 'NICE지키미',
  src: '/assets/friends/update-ad-nice.png',
  position: 2,
}

/**
 * 상단바 셋째 그림. 기본은 선물 상자(friends.jpg 571,82,37,46 — #02 와 같은 그림·자리).
 * 같은 자리가 "%" 쿠폰 그림으로 바뀌기도 한다(#01 은 파랑 쿠폰). video3 에서 본 것(명세 friends.md 9.5):
 *   - k021~k022: 선물 상자가 f0895~f0901 에 줄어들고 f0902~f0909 에 주황 쿠폰이 작게 나타나 커진다(그 뒤 f0929 까지 주황).
 *   - k113~k116: 주황(f4416~f4437) → 초록(f4441~f4442, 사이 f4438~f4440 은 섞인 색) → 상단바 숨음(f4443~f4508)
 *     → 파랑(f4509~f4524) → 빨강(f4531~f4567, 사이 f4525~f4530 은 섞인 색 #7c74b2 · #d46c72) → 줄었다가 선물 상자(f4568~f4571).
 *     보라처럼 보이는 f4525~f4527 은 파랑 → 빨강 사이의 섞인 색이라 따로 된 색으로 보지 않았다.
 * 무엇이 바뀌게 하는지·한 바퀴의 길이는 미확인(k000 에서는 6.8초 동안 선물 상자 그대로) → 움직임은 만들지 않았다.
 * 기본은 선물 상자, 쿠폰은 편집 시트의 단추로 넣는 그림(TOPBAR_COUPON_SRC).
 * 쿠폰 그림은 스크린샷이 있는 파랑(#01 564,80,48,48)만 있다. 다른 색은 영상뿐이라 만들지 않았다.
 */
export const TOPBAR_GIFT: ImageContent = {
  src: '/assets/friends/topbar-gift.png',
  label: '선물하기',
}

/** 상단바 셋째 그림의 쿠폰(파랑, #01). 편집 시트(openTopbarGiftSheet)의 "쿠폰 그림으로" 단추가 넣는다 */
export const TOPBAR_COUPON_SRC = '/assets/friends/topbar-coupon.png'

/** 생일 구역 끝의 고정 줄(video1 t010 생일 확인 줄) */
export type BirthdayCheckContent = {
  text: string
  label: string
  avatarSrc: string
}

/**
 * 그림은 SVG(케이크): 옛 그림은 영상(video1 t010)에서 잘라 흐렸다. 스크린샷에는 위 30 줄(#01 y 1436..1466)만 보여
 * 자를 수 없어 잰 값으로 그렸다(파일 안에 근거). 모양 테두리(초타원·옅은 선)는 Avatar 가 씌운다(BirthdaySection).
 */
export const BIRTHDAY_CHECK: BirthdayCheckContent = {
  text: '친구의 생일을 확인해 보세요.',
  label: '친구의 생일 확인하기',
  avatarSrc: '/assets/friends/avatar-birthday-check.svg',
}

export type ListShortcut = {
  /** 검수용 이름(data-testid="friends-<key>")이자 React key */
  key: string
  title: string
  /** 제목 뒤 회색 숫자 */
  count: number
  /** 자산 경로 또는 고른 사진('img:<id>'). 빈 글자면 그림 자리에 옅은 회색 칸 */
  avatarSrc: string
  /** 자른 그림의 높이(지금 기본 그림은 90). 90 자리의 왼쪽 위에 원래 크기로 놓는다(자산 그림일 때만 쓴다) */
  avatarHeight: number
}

/**
 * "친구 N" 머리줄 아래의 고정 줄 두 개: 추천친구 34, 채널 26(screenshots3 #03. 옛 video1 t010·video3 k113 은 추천친구 35 —
 * 새 스크린샷을 따른다). 숫자가 무엇을 센 것인지 기준에 나오지 않아 데이터에서 계산하지 않고 보이는 값을 그대로 둔다.
 * 그림: #03 의 90 자리 그대로(30,153 · 30,276, 90 x 90 — 모양 가장자리 선이 자리 끝 줄에 있다).
 */
export const LIST_SHORTCUTS: ListShortcut[] = [
  { key: 'recommend', title: '추천친구', count: 34, avatarSrc: '/assets/friends/avatar-recommend.png', avatarHeight: 90 },
  { key: 'channel', title: '채널', count: 26, avatarSrc: '/assets/friends/avatar-channel.png', avatarHeight: 90 },
]

/** 자른 그림(흰 바탕이 든 자산)의 기본 높이. 새로 더한 줄처럼 높이를 모를 때 */
export const SHORTCUT_AVATAR_H = 90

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
