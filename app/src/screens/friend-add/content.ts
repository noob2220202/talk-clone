/*
 * 친구 추가 화면들에 "내용으로" 그리는 것의 기본값. 편집 모드에서 바꾼 값은 저장소 content 표에 아래 키로 두고
 * 화면은 useContent(키, 기본값)으로 읽는다(docs/EDITING.md 1절 "화면 내용", 쓰는 법 docs/api/friend-add.md "편집 모드").
 * 사람이 만든 내용 — 내 이름·아이디, 친구와 그 전화번호 — 은 여기가 아니라 데이터 층에서 읽는다
 * (useMe, findFriendByPhone). 메뉴 이름·버튼 글자·안내 문구 같은 앱 자체의 글자는 화면 코드에 그대로 둔다.
 */

export type QrCardContent = {
  /**
   * 카드 오른쪽 위 캐릭터 그림. 자산 경로 또는 편집에서 고른 사진('img:<id>').
   * 카드의 (232,11) 자리에 112 x 103 으로 그린다(화면 412,626). null 이면 그리지 않는다.
   */
  character: string | null
  /** QR 에 담는 주소의 앞부분. 뒤에 내 아이디를 붙인다 */
  linkBase: string
}

/** 내 QR 카드의 content 키 */
export const QR_CARD_KEY = 'friend-add.qrCard'

/** 내 QR 카드(friend-add-qr.jpg) */
export const QR_CARD: QrCardContent = {
  // 아래 끝이 QR 흰 판에 가린 모양 그대로 잘라 온 그림(명세 5절)
  character: '/assets/friend-add/qr-card-character.png',
  // 기준의 QR 은 개인정보라 읽지 않았다. example.com 은 RFC 2606 이 예시용으로 남겨 둔 이름이다(실제로 열리는 주소가 아니다)
  linkBase: 'https://example.com/',
}

export type Country = {
  name: string
  dialCode: string
}

/** 연락처로 추가의 국가 줄 content 키 */
export const COUNTRY_KEY = 'friend-add.country'

/**
 * 연락처로 추가: 국가 줄에 처음 보이는 나라(video1 t035). ∨ 로 다른 나라를 고르는 값이라(고르는 화면은 기준에 없음)
 * 고정 문구가 아니라 내용으로 둔다.
 */
export const DEFAULT_COUNTRY: Country = {
  name: '대한민국',
  dialCode: '+82',
}

/*
 * 저장소에서 읽은 값 다듬기. 저장소(useContent)는 값이 객체인지만 보므로(docs/api/data.md E3 "깊이 보지는 않는다"),
 * 다른 판의 백업처럼 칸의 형이 틀린 값이 와도 화면이 깨지지 않게 그 칸만 기본값으로 바꾼다.
 * 바꾼 값이 없을 때(기본값 객체 그대로)는 같은 객체를 돌려준다.
 * 값 전체가 null 이어도 기본값이다: 저장소는 어느 키든 null 을 그대로 준다(E3 "null 은 늘 받는다" — 숨김 뜻).
 * 이 두 키의 형에는 숨김이 없으므로 null 은 틀린 값으로 본다. 전에는 null 에서 칸을 읽다가 화면 전체가 오류 화면이 됐다
 * (verify-friend-add 가 setContent('friend-add.country', null) 로 확인).
 */

function fieldOf(value: unknown, key: string): unknown {
  return typeof value === 'object' && value !== null ? (value as Record<string, unknown>)[key] : undefined
}

function textOr(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

export function qrCardOf(value: unknown): QrCardContent {
  if (value === QR_CARD) return QR_CARD
  const character = fieldOf(value, 'character')
  return {
    character: typeof character === 'string' || character === null ? character : QR_CARD.character,
    linkBase: textOr(fieldOf(value, 'linkBase'), QR_CARD.linkBase),
  }
}

export function countryOf(value: unknown): Country {
  if (value === DEFAULT_COUNTRY) return DEFAULT_COUNTRY
  return {
    name: textOr(fieldOf(value, 'name'), DEFAULT_COUNTRY.name),
    dialCode: textOr(fieldOf(value, 'dialCode'), DEFAULT_COUNTRY.dialCode),
  }
}
