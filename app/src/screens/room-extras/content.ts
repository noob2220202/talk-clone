/*
 * 첨부 시트·사진 고르기·이모티콘 패널에 "고정으로" 그리는 내용의 기본값(docs/EDITING.md 1절 "화면 내용").
 * 편집 모드에서 바꾼 값은 저장소 content 표에 아래 키로 들어가고, 화면은 useContent(키, 기본값)로 읽는다.
 *
 * 개인 사진(최근 사진·사진첩)·이모티콘 그림은 기준 화면의 것을 옮기지 않는다(COMMON 1.2절, 이모티콘은 선명한 스크린샷이 없음):
 * 기본값은 빈 칸(그림 없음 = 회색 자리표시)이고, 편집 모드에서 사진을 넣을 수 있다.
 * 글자는 기준 화면에 보이는 앱·상품 고정 문구 그대로다(video2 @24.3·@26.5·@27.4·@29.0, screenshots3 #14).
 * 단, 검색 탭의 "자주 사용하는 키워드"는 사람마다 다른 말이라 같은 글자 수의 더미로 바꿨다.
 * 저장소는 "배열인가·자료형이 같은가"까지만 보므로 화면은 sanitize… 로 칸마다 다듬어 쓴다(틀린 칸은 기본값).
 */

/** 사진 한 칸: image = 'img:<id>'(편집에서 고른 사진) 또는 비움(자리표시) */
export type PhotoSlot = { image?: string }

/** 화면 내용 키: 첨부 시트(최근 사진 줄 + 툴바 카드 글자) */
export const ATTACH_CONTENT_KEY = 'room-extras.attach'
export type AttachContent = {
  /** 최근 사진 줄의 사진들(카메라 칸 뒤). 기준 화면은 개인 사진 → 빈 칸. 몇 장인지는 휴대폰마다 다름(video2 S2 에서 7장 이상) */
  recentPhotos: PhotoSlot[]
  /** 툴바 카드 첫 줄(#14 굵게) */
  toolbarTitle: string
  /** 툴바 카드 둘째 줄(회색, 뒤에 >) */
  toolbarLink: string
}
export const ATTACH_DEFAULT: AttachContent = {
  recentPhotos: Array.from({ length: 9 }, () => ({})),
  toolbarTitle: '맞춤법, 번역 그리고 챗봇까지!',
  toolbarLink: '툴바 써보기',
}

/** 화면 내용 키: 사진 고르기(video2 P1 @20.8) */
export const PICKER_CONTENT_KEY = 'room-extras.picker'
export type PickerContent = {
  /** 머리줄 앨범 이름 */
  album: string
  /** 앨범 사진 수(머리줄 굵은 숫자). 기준 화면의 수는 개인 사진첩 정보라 같은 자릿수의 가상 값 */
  count: string
  /** 격자 사진(카메라 칸 뒤) */
  photos: PhotoSlot[]
}
export const PICKER_DEFAULT: PickerContent = {
  album: '전체보기',
  count: '120',
  photos: Array.from({ length: 17 }, () => ({})),
}

/** 화면 내용 키: 이모티콘 패널(video2 E1~E4) */
export const EMOJI_CONTENT_KEY = 'room-extras.emoji'
export type EmojiContent = {
  /** 발견 탭의 빨간 점(새 소식). 발견 탭을 한 번 열면 사라진다(video2 @27.4 뒤) */
  discoverDot: boolean
  /** 이모티콘 탭: 묶음 줄의 묶음 그림들(가운데 선택된 칸 포함). 기준: 7개 + "+" (video2 @24.3) */
  packs: PhotoSlot[]
  /** 이모티콘 탭: 맨 앞 묶음의 빨간 점(새 묶음) */
  newPackDot: boolean
  /** 이모티콘 탭: 선택된 묶음의 번호(packs 안) */
  selectedPack: number
  /** 이모티콘 탭: 묶음 이름·만든 곳 */
  packTitle: string
  packMaker: string
  /** 이모티콘 탭: 격자 그림들 */
  emoticons: PhotoSlot[]
  /** 검색 탭 */
  searchPromo: string
  keywords: string[]
  previews: PhotoSlot[]
  /** 미니 탭: 추천 조합 칸 그림들 */
  miniCombos: PhotoSlot[]
  /** 발견 탭 */
  discoverChips: string[]
  discoverImage?: string
  discoverLine1: string
  discoverLine2: string
  discoverButton: string
}
export const EMOJI_DEFAULT: EmojiContent = {
  discoverDot: true,
  packs: Array.from({ length: 7 }, () => ({})),
  newPackDot: true,
  selectedPack: 4,
  packTitle: '안녕 카카오프렌즈',
  packMaker: '카카오',
  emoticons: Array.from({ length: 12 }, () => ({})),
  searchPromo: '모든 이모티콘을 자유롭게!',
  // "자주 사용하는 키워드"는 그 사람이 자주 쓴 말이라 기준 화면의 낱말을 옮기지 않는다 — 칩마다 같은 글자 수(2·2·5·1·2)의 더미
  keywords: ['점심', 'ㅋㅋ', '안녕하세요', '응', 'ㄱㄱ'],
  previews: Array.from({ length: 4 }, () => ({})),
  miniCombos: Array.from({ length: 6 }, () => ({})),
  discoverChips: ['굿즈', '추천', '랭킹', '월요일 무료'],
  discoverLine1: '망곰이 임티',
  discoverLine2: '1일 무료로 받자!',
  discoverButton: '자세히 보기',
}

function text(v: unknown, fallback: string): string {
  return typeof v === 'string' ? v : fallback
}
function slots(v: unknown, fallback: PhotoSlot[]): PhotoSlot[] {
  if (!Array.isArray(v)) return fallback
  return v.map((s: unknown) => {
    const image = s && typeof s === 'object' ? (s as Record<string, unknown>).image : undefined
    return typeof image === 'string' && image ? { image } : {}
  })
}
function texts(v: unknown, fallback: string[]): string[] {
  return Array.isArray(v) ? v.filter((s): s is string => typeof s === 'string') : fallback
}
function record(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' ? (v as Record<string, unknown>) : {}
}

export function sanitizeAttach(v: unknown): AttachContent {
  const r = record(v)
  return {
    recentPhotos: slots(r.recentPhotos, ATTACH_DEFAULT.recentPhotos),
    toolbarTitle: text(r.toolbarTitle, ATTACH_DEFAULT.toolbarTitle),
    toolbarLink: text(r.toolbarLink, ATTACH_DEFAULT.toolbarLink),
  }
}

export function sanitizePicker(v: unknown): PickerContent {
  const r = record(v)
  return {
    album: text(r.album, PICKER_DEFAULT.album),
    count: text(r.count, PICKER_DEFAULT.count),
    photos: slots(r.photos, PICKER_DEFAULT.photos),
  }
}

export function sanitizeEmoji(v: unknown): EmojiContent {
  const r = record(v)
  const d = EMOJI_DEFAULT
  const packs = slots(r.packs, d.packs)
  const sel = typeof r.selectedPack === 'number' && Number.isInteger(r.selectedPack) ? r.selectedPack : d.selectedPack
  return {
    discoverDot: typeof r.discoverDot === 'boolean' ? r.discoverDot : d.discoverDot,
    packs,
    newPackDot: typeof r.newPackDot === 'boolean' ? r.newPackDot : d.newPackDot,
    selectedPack: Math.min(Math.max(0, sel), Math.max(0, packs.length - 1)),
    packTitle: text(r.packTitle, d.packTitle),
    packMaker: text(r.packMaker, d.packMaker),
    emoticons: slots(r.emoticons, d.emoticons),
    searchPromo: text(r.searchPromo, d.searchPromo),
    keywords: texts(r.keywords, d.keywords),
    previews: slots(r.previews, d.previews),
    miniCombos: slots(r.miniCombos, d.miniCombos),
    discoverChips: texts(r.discoverChips, d.discoverChips),
    discoverImage: typeof r.discoverImage === 'string' && r.discoverImage ? r.discoverImage : undefined,
    discoverLine1: text(r.discoverLine1, d.discoverLine1),
    discoverLine2: text(r.discoverLine2, d.discoverLine2),
    discoverButton: text(r.discoverButton, d.discoverButton),
  }
}
