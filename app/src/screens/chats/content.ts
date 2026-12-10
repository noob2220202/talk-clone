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

import { isAdLayoutKey, type AdLayoutKey } from '@/screens/chats/adLayouts'

/** 화면 내용 키: 맨 위 광고 카드(값 = AdCard). 검사 플래그 chatsAd 가 있으면 그 카드를 대신 그린다 */
export const CHATS_AD_CARD_KEY = 'chats.adCard'
/** 화면 내용 키: 목록 사이 광고 줄(값 = ListAd) */
export const CHATS_LIST_AD_KEY = 'chats.listAd'
/** 화면 내용 키: 미리보기 줄의 이모티콘 작은 그림(값 = 이모티콘 이름 → 그림 표) */
export const CHATS_EMOTICON_THUMBS_KEY = 'chats.emoticonThumbs'

/**
 * 광고 카드(본문 맨 위, 660 x 187). 영상에서는 볼 때마다 다른 광고가 나왔다(명세 5.2절·10.2절 — 바뀌는 규칙은 미확인).
 * 짜임(글·그림을 어디에 놓는가)은 광고마다 잰 값이 adLayouts.ts 에 있고, 여기에는 글·그림 내용만 둔다.
 */
export type AdCard =
  /** 글자·작은 칩은 코드로, 그림만 자산으로 그리는 카드(chats.jpg 의 광고 A, 영상 1 의 광고 C, 영상 3 의 여섯 광고) */
  | {
      kind: 'composed'
      /** 짜임(adLayouts.ts). 짜임에 자리가 없는 칸(머리줄·회색 큰 줄·칩)은 그리지 않는다 */
      layout: AdLayoutKey
      label: string
      /** 머리줄 글(작은 그림 + 회색 글 + 꺾쇠). 빈 글자면 머리줄을 그리지 않는다 */
      eyebrow: string
      /** 머리줄 그림(자산 경로 또는 'img:<id>'). 빈 글자면 같은 크기의 빈 자리 */
      eyebrowIcon: string
      title: string
      /** 회색 큰 줄(제목 아래 또는 위 — 짜임이 정한다). 빈 글자면 그리지 않는다 */
      subtitle: string
      /** 작은 회색 글 줄들(줄마다 따로, 짜임에 잰 줄 수까지) */
      notes: string[]
      /** 회색 작은 칩들 */
      tags: string[]
      /** 그림(자산 경로 또는 편집에서 고른 사진 'img:<id>'). 빈 글자면 같은 크기·모서리의 빈 자리 */
      art: string
    }
  /** 카드 전체가 그림 한 장(영상 1 의 광고 D — 글이 세 칸으로 흩어진 짜임이라 그림 한 장으로 둔다). src 가 빈 글자면 카드 바탕만(자리 표시) */
  | { kind: 'image'; label: string; src: string }

/** 검사 플래그 chatsAd 로 고르는 광고 이름: 영상 1 의 a·c·d, 영상 3 의 장면 번호 k… */
export type AdCardKey = 'a' | 'c' | 'd' | 'k024' | 'k033' | 'k084' | 'k089' | 'k112' | 'k118'

/** 글 + 그림 카드의 빈 칸들(카드마다 쓰는 칸만 덮어쓴다) */
const EMPTY_COMPOSED = { eyebrow: '', eyebrowIcon: '', subtitle: '', notes: [] as string[], tags: [] as string[], art: '' }

/** 광고 A·C 의 작은 글 두 줄(같은 광고의 다른 짜임). 첫 줄의 "대개봉" 과 "©" 사이는 잉크로 12 떨어져 있다 → 빈칸 3개 */
const SPIDER_NOTES = ['2027년 6월 극장 대개봉   © & ™ 2027 MARVEL.', '©2027 SPAI. All Rights Reserved.']

/** 영상 3 ②④ 의 머리줄 글(그림은 영상에만 있어 빈 자리) */
const CASTLE_EYEBROW = '성지키기 온라인 앱에서 보상받기'

export const AD_CARDS: Record<AdCardKey, AdCard> = {
  // chats.jpg 30,262,660,187 (영상 t106~t108·video2 에서도 같은 광고)
  a: {
    ...EMPTY_COMPOSED,
    kind: 'composed',
    layout: 'a',
    label: '광고: 스파이더맨: 비욘드 더 유니버스',
    title: '스파이더맨: 비욘드 더 유니버스',
    notes: SPIDER_NOTES,
    tags: ['스파이더버스', '예고편', '최초공개'],
    art: '/assets/chats/ad-a-art.png',
  },
  // video1 t085 (안읽음 필터 장면 t081~t085 의 광고. t084 는 맨 위에서 당겨 카드가 191 로 늘어난 장면이라 쓰지 않는다).
  // 그림은 영상에만 있어 빈 자리다(전에 쓰던 카드 전체 그림 ad-c-card.png 는 영상에서 잘라 흐려서 지웠다, 2026-12-11).
  // 글은 영상에서 읽히므로 짜임 c 로 다시 짰다(2026-12-11 — 전에는 그림이 비면 AD 표시도 없는 빈 회색 카드였다)
  c: {
    ...EMPTY_COMPOSED,
    kind: 'composed',
    layout: 'c',
    label: '광고: 스파이더맨: 비욘드 더 유니버스',
    subtitle: '모든 유니버스가 충돌한다!',
    title: '스파이더맨: 비욘드 더 유니버스',
    notes: SPIDER_NOTES,
  },
  // video1 t100 (t086·t100~t102 의 광고). 글이 왼쪽·가운데 그림·오른쪽 세 칸으로 흩어진 짜임이라 그림 한 장 카드의 자리 표시로 둔다
  // (전에 쓰던 ad-d-card.png 는 영상에서 잘라 흐려서 지움). 편집 모드의 광고 카드 시트에서 그림을 고를 수 있다
  d: { kind: 'image', label: '광고: 스파이더맨: 비욘드 더 유니버스', src: '' },
  // 영상 3 k024 f0960(같은 광고가 스크린샷 3 #01 친구 탭 맨 위에 선명하게 있어 글 자리는 #01 에서 쟀다).
  // 회색 줄의 사람 이름(3자)은 옮기지 않고 같은 글자 수의 가상 이름으로 바꿨다(COMMON 1.2). 그림도 그 사람의 사진이라 옮기지 않고 빈 자리로 둔다
  k024: {
    ...EMPTY_COMPOSED,
    kind: 'composed',
    layout: 'k024',
    label: '광고: 내 소득에 맞춰, 보험료 정산!',
    title: '내 소득에 맞춰, 보험료 정산!',
    subtitle: '김민준과 알아보는 소득 정산제도!',
  },
  // 영상 3 k032·k033 f1323. 머리줄 그림·오른쪽 캐릭터 그림은 영상에만 있어 빈 자리.
  // 작은 글은 흐리지만 ⑤⑥ 의 더 큰 같은 문구("※확률형 아이템 포함")와 글자 묶음(3·3·2자, 잉크 폭 31·30·21)이 같다
  k033: {
    ...EMPTY_COMPOSED,
    kind: 'composed',
    layout: 'k033',
    label: '광고: 지금 접속 시 추석 선물준다.',
    eyebrow: CASTLE_EYEBROW,
    title: '지금 접속 시 추석 선물준다.',
    notes: ['확률형 아이템 포함'],
  },
  // 영상 3 k084 f3367. 왼쪽 그림(캐릭터 + 기관 이름)은 영상에만 있어 빈 자리
  k084: {
    ...EMPTY_COMPOSED,
    kind: 'composed',
    layout: 'k084',
    label: '광고: 미래를 준비하는 미래대응기금',
    title: '미래를 준비하는 미래대응기금',
    subtitle: '오늘의 준비로 더 든든한 대한민국',
  },
  // 영상 3 k089 f3536. ②와 같은 광고주의 다른 광고. 그림은 영상에만 있어 빈 자리
  k089: {
    ...EMPTY_COMPOSED,
    kind: 'composed',
    layout: 'k089',
    label: '광고: 성 지키기 7살 생일 파티!!',
    eyebrow: CASTLE_EYEBROW,
    title: '성 지키기 7살 생일 파티!!',
    notes: ['확률형 아이템 포함'],
  },
  // 영상 3 k112 f4401. 그림은 영상에만 있어 빈 자리. 작은 글의 "ⓒ" 와 "Elementa" 사이는 잉크로 2 떨어져 있다(⑥은 붙어 있음)
  k112: {
    ...EMPTY_COMPOSED,
    kind: 'composed',
    layout: 'k112',
    label: '광고: 실버 팰리스 12/14 오픈',
    title: '실버 팰리스 12/14 오픈',
    subtitle: '진실을 밝혀 주시겠습니까?',
    notes: ['ⓒ Elementa ※확률형 아이템 포함'],
  },
  // 영상 3 k118 f4593. 그림은 영상에만 있어 빈 자리
  k118: {
    ...EMPTY_COMPOSED,
    kind: 'composed',
    layout: 'k118',
    label: '광고: 실버 팰리스 12/14 출시!',
    title: '실버 팰리스 12/14 출시!',
    notes: ['ⓒElementa ※확률형 아이템 포함'],
    tags: ['추리 게임', '어드벤처 RPG', '신작 게임'],
  },
}

/** 검사 플래그 값이 광고 이름인가 */
export function isAdCardKey(value: unknown): value is AdCardKey {
  return typeof value === 'string' && Object.hasOwn(AD_CARDS, value)
}

/**
 * 앱의 기본 광고. 광고가 바뀌는 규칙은 미확인이라 하나로 둔다(영상 3 에서는 탭에 돌아올 때(k024→k032→k084)뿐 아니라 탭에 머무는 동안에도
 * 바뀌었다: k088→k089 f3518→f3519, k111→k112 — 언제·어떤 차례로 바뀌는지 정할 근거가 없다). 검사에서는 플래그 chatsAd 로 고른다
 */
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
  // 광고주 로고는 영상(video1 t076)에만 있어 흐린 그림을 쓰지 않으려고 빈 글자(= 옅은 회색 면, 자리 표시)로 둔다(2026-12-11).
  // 편집 모드의 목록 광고 시트 "광고주 그림" 칸에서 바꿀 수 있다. 전에 쓰던 logo-ad-byeolkong.png(영상 잘라 냄)는 지웠다
  logo: '',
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
 * 기준에서 잘라 온 로고 그림인가(/assets/chats/logo-*.png — 예시 데이터의 채널 방. 지금은 chats.jpg 에서 자른 선물하기·KFC·지갑 셋).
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

/**
 * 저장된 광고 카드 → 그릴 카드. 모르는 모양이면 기본 카드, 틀린 칸은 기본 카드의 그 칸(없으면 빈 글자).
 * 짜임(layout)이 없거나 모르는 이름이면 'a'(짜임을 고르기 전에 저장한 값 = 광고 A 의 짜임이었다)
 */
export function sanitizeAdCard(value: unknown): AdCard {
  const base = AD_CARDS[DEFAULT_AD_CARD]
  if (!isRecord(value)) return base
  const label = text(value.label, base.label)
  if (value.kind === 'image') return { kind: 'image', label, src: text(value.src, '') }
  if (value.kind !== 'composed') return base
  const composed = base.kind === 'composed' ? base : undefined
  return {
    kind: 'composed',
    layout: isAdLayoutKey(value.layout) ? value.layout : 'a',
    label,
    eyebrow: text(value.eyebrow, composed?.eyebrow ?? ''),
    eyebrowIcon: text(value.eyebrowIcon, composed?.eyebrowIcon ?? ''),
    title: text(value.title, composed?.title ?? ''),
    subtitle: text(value.subtitle, composed?.subtitle ?? ''),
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
