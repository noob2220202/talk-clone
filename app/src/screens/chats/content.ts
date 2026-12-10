/*
 * 채팅 탭에 "고정으로" 그리는 화면 내용: 맨 위 광고 카드, 목록 사이 광고 줄, 미리보기 이모티콘 그림.
 * 사람이 만든 내용(방·메시지)은 데이터 층(@/data/hooks)에서 읽고, 여기에는 광고처럼 화면이 정하는 내용만 둔다.
 * 편집 단계에서 이 자료를 저장소로 옮길 수 있게 JSX 가 아닌 형이 있는 자료로 모았다(ARCHITECTURE 10.1절).
 * 글자는 기준 화면에 보이는 그대로다(광고 문구·기업 이름은 개인정보가 아니다, COMMON 1.2절).
 *
 * 여기 값은 **기본값**이다. 편집 모드에서 바꾼 값은 저장소 content 표에 아래 키로 들어가고, 화면은 useContent(키, 기본값)로 읽는다
 * (바꾼 값이 없으면 이 값 그대로 → 평소 화면이 기준과 같다. docs/EDITING.md 1절 "화면 내용", docs/api/chats.md "편집 모드").
 * 저장소는 "배열인가·자료형이 같은가"까지만 본다(useContent). 그래서 화면은 sanitize… 로 칸마다 다듬어 쓴다
 * (백업을 손으로 고친 값 등 꼴이 틀린 값이어도 화면이 죽지 않게 — 틀린 칸은 기본값으로).
 */

/** 화면 내용 키: 맨 위 광고 카드(값 = AdCard). 검사 플래그 chatsAd 가 있으면 그 카드를 대신 그린다 */
export const CHATS_AD_CARD_KEY = 'chats.adCard'
/** 화면 내용 키: 목록 사이 광고 줄(값 = ListAd) */
export const CHATS_LIST_AD_KEY = 'chats.listAd'
/** 화면 내용 키: 미리보기 줄의 이모티콘 작은 그림(값 = 이모티콘 이름 → 그림 표) */
export const CHATS_EMOTICON_THUMBS_KEY = 'chats.emoticonThumbs'

/** 광고 카드(본문 맨 위, 660 x 187). 영상에서는 볼 때마다 다른 광고가 나왔다(명세 5.2절) */
export type AdCard =
  /** 글자·작은 칩은 코드로, 오른쪽 그림만 자산으로 그리는 카드(chats.jpg 의 광고 A) */
  | {
      kind: 'composed'
      label: string
      title: string
      /** 제목 아래 작은 회색 글 줄들(줄마다 따로, 자리는 두 줄까지 잰 값 — AdCard.tsx NOTE_LINES) */
      notes: string[]
      /** 회색 작은 칩들 */
      tags: string[]
      /** 오른쪽 그림(자산 경로 또는 편집에서 고른 사진 'img:<id>'). 빈 글자면 그리지 않는다 */
      art: string
    }
  /** 카드 전체가 그림 한 장(영상에서만 본 광고 C·D, 검사용). src 가 빈 글자면 카드 바탕만 */
  | { kind: 'image'; label: string; src: string }

export type AdCardKey = 'a' | 'c' | 'd'

export const AD_CARDS: Record<AdCardKey, AdCard> = {
  // chats.jpg 30,262,660,187 (영상 t106~t108·video2 에서도 같은 광고)
  a: {
    kind: 'composed',
    label: '광고: 스파이더맨: 비욘드 더 유니버스',
    title: '스파이더맨: 비욘드 더 유니버스',
    // 첫 줄의 "대개봉" 과 "©" 사이는 잉크로 12 떨어져 있다 → 빈칸 3개
    notes: ['2027년 6월 극장 대개봉   © & ™ 2027 MARVEL.', '©2027 SPAI. All Rights Reserved.'],
    tags: ['스파이더버스', '예고편', '최초공개'],
    art: '/assets/chats/ad-a-art.png',
  },
  // video1 t085 (안읽음 필터 장면 t081~t085 의 광고. t084 는 맨 위에서 당겨 카드가 191 로 늘어난 장면이라 쓰지 않는다)
  c: { kind: 'image', label: '광고: 스파이더맨: 비욘드 더 유니버스', src: '/assets/chats/ad-c-card.png' },
  // video1 t100 (t086·t100~t102 의 광고)
  d: { kind: 'image', label: '광고: 스파이더맨: 비욘드 더 유니버스', src: '/assets/chats/ad-d-card.png' },
}

/** 앱의 기본 광고. 광고가 바뀌는 규칙은 미확인이라 하나로 둔다. 검사에서는 플래그 chatsAd 로 고른다 */
export const DEFAULT_AD_CARD: AdCardKey = 'a'

/** 목록 사이 광고 줄의 내용 */
export type ListAd = {
  /** 몇 번째 방 줄 다음에 끼우는지. 0 이면 끼우지 않는다(편집에서 광고 줄을 뺄 때 — 기준에 없는 값) */
  afterRooms: number
  /** 광고주 그림(자산 경로 또는 'img:<id>'). 빈 글자면 옅은 회색 면(공용 Avatar) */
  logo: string
  title: string
  advertiser: string
  /** 오른쪽 알약 단추의 글자 */
  action: string
}

/**
 * 목록 사이의 광고 줄(video1 t076·t077). 시각·배지가 없고 오른쪽에 "알아보기" 버튼이 있다.
 * afterRooms: 몇 번째 방 줄 다음에 끼우는지. 영상에서는 15번째 방(오르조) 다음이었다.
 * 방이 그보다 적을 때 어디에 나오는지는 미확인 → 방이 afterRooms 개 이상일 때만 그 자리에 끼운다.
 * 안읽음 필터에서는 빠진다(t083: 오르조 다음이 바로 카카오뱅크).
 */
export const LIST_AD: ListAd = {
  afterRooms: 15,
  logo: '/assets/chats/logo-ad-byeolkong.png',
  title: '청소년 모델 해볼 사람?',
  advertiser: '별콩패밀리',
  action: '알아보기',
}

/**
 * 미리보기 줄에 그리는 이모티콘 작은 그림(이모티콘 이름 → 자산). chats.jpg 5번 줄(145,1062,40,40).
 * 이름은 메시지의 emoticon 값(@/data/types). 채팅방 안의 큰 그림은 room 화면이 따로 정한다(screens/room/emoticons.ts).
 * 모르는 이름이면 그림 없이 같은 크기의 빈자리만 둔다(줄 모양이 바뀌지 않게).
 */
export const EMOTICON_THUMBS: Record<string, string> = {
  'sticker-1': '/assets/chats/preview-emoticon.png',
}

/**
 * 기준에서 잘라 온 로고 그림인가(/assets/chats/logo-*.png — 예시 데이터의 채널 방, 목록 광고 줄).
 * 이런 그림은 자기 가장자리를 이미 품고 있어 공용 Avatar 의 가장자리 선을 끈다(rim={false}, docs/requests/ui.md 4 · chats.md 8-2).
 * 잰 값: chats.jpg x=30 의 선물하기·지갑 로고 가장자리 — 선을 그리면 #d2c12c · #aabed8, 끄면 기준과 같은 #dfcd2f · #b5cae5.
 * 편집에서 고른 사진('img:<id>')과 기본 그림에는 선을 그대로 그린다(기준의 기본 그림 가장자리에는 선이 있다).
 */
export function isCroppedLogo(src: string): boolean {
  return src.startsWith('/assets/chats/logo-')
}

/** 숫자 칸의 위 끝(정한 값 — 방 시트·탭 배지 시트와 같은 99999) */
const COUNT_MAX = 99_999

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function texts(value: unknown, fallback: readonly string[]): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [...fallback]
}

/** 저장된 광고 카드 → 그릴 카드. 모르는 모양이면 기본 카드, 틀린 칸은 기본 카드의 그 칸(없으면 빈 글자) */
export function sanitizeAdCard(value: unknown): AdCard {
  const base = AD_CARDS[DEFAULT_AD_CARD]
  if (!isRecord(value)) return base
  const label = text(value.label, base.label)
  if (value.kind === 'image') return { kind: 'image', label, src: text(value.src, '') }
  if (value.kind !== 'composed') return base
  const composed = base.kind === 'composed' ? base : undefined
  return {
    kind: 'composed',
    label,
    title: text(value.title, composed?.title ?? ''),
    notes: texts(value.notes, composed?.notes ?? []),
    tags: texts(value.tags, composed?.tags ?? []),
    art: text(value.art, composed?.art ?? ''),
  }
}

/** 저장된 목록 광고 줄 → 그릴 값. 틀린 칸은 기본값(LIST_AD)의 그 칸 */
export function sanitizeListAd(value: unknown): ListAd {
  if (!isRecord(value)) return LIST_AD
  const after = value.afterRooms
  return {
    afterRooms: typeof after === 'number' && Number.isFinite(after) ? Math.min(COUNT_MAX, Math.max(0, Math.floor(after))) : LIST_AD.afterRooms,
    logo: text(value.logo, LIST_AD.logo),
    title: text(value.title, LIST_AD.title),
    advertiser: text(value.advertiser, LIST_AD.advertiser),
    action: text(value.action, LIST_AD.action),
  }
}

/** 저장된 이모티콘 작은 그림 표 → 그릴 표(글자가 아닌 값은 뺀다) */
export function sanitizeEmoticonThumbs(value: unknown): Record<string, string> {
  if (!isRecord(value)) return EMOTICON_THUMBS
  return Object.fromEntries(Object.entries(value).filter((entry): entry is [string, string] => typeof entry[1] === 'string'))
}
