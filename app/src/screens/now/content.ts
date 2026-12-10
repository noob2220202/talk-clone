import type { AvatarSpec } from '@/data/avatar'

/*
 * 지금 탭의 내용. 근거는 docs/spec/now.md(기준: 스크린샷 3 #22 = 지금 탭 맨 위, 영상 3 k034·k085, 옛 video1 t109~t125).
 *
 * 두 가지가 있다.
 *  - 화면 내용(광고 배너·광고 줄): 기본값은 여기, 바꾼 값은 저장소 content 표(useContent). 글자는 기준 화면 그대로(광고 문구는 개인정보가 아니다).
 *  - 사람이 만든 내용(오픈채팅 목록 줄): 원래는 데이터 층 몫이지만(ARCHITECTURE 10절) 데이터 층에 오픈채팅이 없어서
 *    같은 content 표의 'now.rows' 에 둔다(docs/requests/video3-now.md 1). 예시 데이터일 때의 기본 줄은 sample.ts, 빈 계정은 줄 없음.
 * 저장소는 "배열인가·자료형이 같은가"까지만 본다(data/content.ts). 그래서 화면은 sanitize… 로 칸마다 다듬어 쓴다
 * (백업을 손으로 고친 값처럼 꼴이 틀려도 화면이 죽지 않게 — 틀린 칸은 기본값).
 */

/** 화면 내용 키: 맨 위 광고 배너(값 = NowBanner) */
export const NOW_BANNER_KEY = 'now.banner'
/** 화면 내용 키: 목록 사이 광고 줄들(값 = NowAd[]) */
export const NOW_ADS_KEY = 'now.ads'
/** 사람이 만든 내용 키: 오픈채팅 목록 줄(값 = OpenChatRow[]). 없으면 예시 데이터의 줄(또는 빈 계정이면 없음) */
export const NOW_ROWS_KEY = 'now.rows'

/**
 * 배너 안 그림 자리(배너 왼쪽 위에서 잰 u). 광고마다 다르다:
 *   #22 · 영상 3 f3386: 화면 435..634 × 286..424 → 405, 24, 200, 139
 *   영상 3 f1367:       화면 413..610 × 294..417 → 383, 32, 198, 124(영상 ±2 — 가장자리 색이 반쯤 바뀐 자리)
 */
export type BannerImageBox = { left: number; top: number; width: number; height: number }

export const BANNER_IMAGE_BOX: BannerImageBox = { left: 405, top: 24, width: 200, height: 139 }

/** 맨 위 광고 배너(30,262,660,187). 줄마다 비우면 그 줄을 빼고 나머지를 세로 가운데에 모은다(NowBanner.tsx) */
export type NowBanner = {
  /** 머리줄 앞 작은 그림(27 x 27, 자산 경로·'img:<id>'). 빈 글자면 없음 */
  eyebrowIcon: string
  /** 작은 머리줄 글자. 빈 글자면 머리줄이 없다. 뒤에 꺾쇠 ">" */
  eyebrow: string
  title: string
  /**
   * 제목 글자 크기(u, 굵게). 광고마다 잰 값이 다르다(채팅 탭 광고 카드와 같은 사정 — screens/chats/adLayouts.ts):
   * #22 27.5(textfit 27.6) · 스크린샷 3 #01 = 영상 3 f3386 의 같은 광고 27(textfit 26.9~27.2, 27.5 로 그리면 글이 6 길어 오른쪽 끝 405 / 기준 399)
   * · 영상 3 f1367 27(textfit 27.1, 끝 글자 "스" 194 / 27.5 로는 196). 기준에 없는 새 광고는 27.5 를 쓴다
   */
  titleSize: number
  subtitle: string
  /** 맨 아래 작은 회색 글(법적 문구 등). 빈 글자면 없음 */
  note: string
  /** 오른쪽 그림. 빈 글자면 같은 크기·모서리의 회색 빈 자리 */
  image: string
  /** 그림 자리 */
  imageBox: BannerImageBox
}

/** 목록 사이 광고 줄 하나 */
export type NowAd = {
  /** 몇 번째 오픈채팅 줄 다음에 끼우는지(0 = 맨 위). 줄이 그보다 적으면 보이지 않는다 */
  afterRows: number
  /** 광고주 그림(자산 경로·'img:<id>'). 빈 글자면 옅은 회색 빈 자리 */
  logo: string
  title: string
  advertiser: string
  /** 오른쪽 알약 단추의 글자(구매하기·알아보기·신청하기·바로가기) */
  action: string
}

/** 오픈채팅 목록 줄 하나(사람이 만든 내용) */
export type OpenChatRow = {
  id: string
  title: string
  avatar: AvatarSpec
  /** 제목 앞 진회색 원 + 흰 왕관(내가 방장인 방, #22 7번 줄) */
  host: boolean
  /** 제목 뒤 회색 인원 수. 0 이면 없음 */
  memberCount: number
  /** 인원 수 뒤 알림 끔 표시 */
  muted: boolean
  /** 미리보기(최대 2줄). 빈 글자면 빈 줄(제목 자리는 그대로, video1 t124 27번 줄) */
  preview: string
  /** 미리보기 앞 작은 이모티콘 그림(자산 경로·'img:<id>'). 빈 글자면 없음 */
  sticker: string
  /** 마지막 메시지 시각(ms). 오른쪽 위 표기는 앱 시계 기준(formatListTime) */
  at: number
  /** 안 읽은 수(빨간 배지). 0 이면 없음 */
  unread: number
  /** 빨간 원 "N"(새 글). 안 읽은 수 배지 자리에 그린다 */
  fresh: boolean
  /** 흐린 줄(내보내진 방, video1 t113 16번 줄): 시각만 빼고 옅게 */
  dimmed: boolean
  /** 누르면 들어갈 오픈채팅방 id(room-open 의 'now.openRooms'). 빈 글자면 눌러도 아무 일 없음(기준에 그 방 화면이 없다) */
  openId: string
}

/*
 * 광고 묶음. 기준마다 다른 광고가 나왔다(광고가 바뀌는 규칙은 미확인). 기본은 스크린샷 3 #22,
 * 검사에서는 플래그 nowAds 로 영상 3 의 광고를 고른다. 영상에만 있는 그림은 자르지 않고 빈 자리로 둔다(흐린 그림 금지 — 사진이 오면 바꾼다).
 */
export type NowAdSet = { banner: NowBanner; ads: NowAd[] }
export type NowAdSetKey = 'shot' | 'video3a' | 'video3b'

/**
 * 영상 1 의 12번 칸 광고(t113, 9번 오픈채팅 줄 다음). 새 기준(#22·f1367·f3386)은 8번 칸까지만 보여 이 자리에 지금도 광고가 있는지,
 * 있다면 어떤 광고인지 확인되지 않았다(광고는 들어갈 때마다 바뀐다 — 3·8번 칸도 세 기준이 모두 다름). 7~25번 줄을 video1 에서 가져온 것과 같이
 * 이 칸만은 옛 자료를 따라 세 묶음에 같이 둔다(미확인 — docs/spec/now.md 7절). 그림은 영상에만 있어 빈 자리
 */
const AD_1336: NowAd = { afterRows: 9, logo: '', title: '도박중독 상담 1336', advertiser: '사행산업통합감독위원회', action: '바로가기' }

export const NOW_AD_SETS: Record<NowAdSetKey, NowAdSet> = {
  // 스크린샷 3 #22(지금 탭 맨 위, 2026-12-10 23:17)
  shot: {
    banner: {
      eyebrowIcon: '/assets/now/banner-talk-icon.png',
      eyebrow: '카카오톡에서 예약하기',
      title: '겨울 DDP 건축투어',
      titleSize: 27.5,
      subtitle: '도슨트 투어 지금 예약하기',
      note: '',
      image: '/assets/now/banner-ddp.png',
      imageBox: BANNER_IMAGE_BOX,
    },
    ads: [
      { afterRows: 2, logo: '/assets/now/logo-xexymix.png', title: '매일 입을 겨울 슬랙스', advertiser: '젝시믹스', action: '구매하기' },
      { afterRows: 6, logo: '/assets/now/logo-ups.png', title: '‘단순한 발송물’이 아니죠', advertiser: 'UPS', action: '알아보기' },
      AD_1336,
    ],
  },
  // 영상 3 처음 들어갔을 때(f1351~f1388, 56.9~60.5초). 그림은 모두 영상에만 있다 → 빈 자리
  video3a: {
    banner: {
      eyebrowIcon: '',
      eyebrow: '',
      title: '실버 팰리스',
      titleSize: 27,
      subtitle: '12월 14일 GRAND OPEN',
      note: 'ⓒ Elementa ※확률형 아이템 포함',
      image: '',
      imageBox: { left: 383, top: 32, width: 198, height: 124 },
    },
    ads: [
      { afterRows: 2, logo: '', title: '청소년 모델 해볼 사람?', advertiser: '별콩패밀리', action: '알아보기' },
      { afterRows: 6, logo: '', title: '협찬 청소년모델 모집', advertiser: '별콩패밀리', action: '신청하기' },
      AD_1336,
    ],
  },
  // 영상 3 두 번째로 들어갔을 때(f3377~f3396, 122.4~125.6초). 3번 줄 광고는 #22 와 같아 자른 그림을 쓴다.
  // 배너는 스크린샷 3 #01(친구 탭 맨 위)에 같은 광고가 같은 자리로 선명하게 있다(그림 상자 435..634 × 286..424, 글 잉크 배치도 1 안에서 같음) →
  // 그림은 #01 에서 자른 것(banner-insurance.png), 제목 크기도 #01 에서 잰 값
  video3b: {
    banner: {
      eyebrowIcon: '',
      eyebrow: '',
      title: '내 소득에 맞춰, 보험료 정산!',
      titleSize: 27,
      subtitle: '김규원과 알아보는 소득 정산제도!',
      note: '',
      image: '/assets/now/banner-insurance.png',
      imageBox: BANNER_IMAGE_BOX,
    },
    ads: [
      { afterRows: 2, logo: '/assets/now/logo-xexymix.png', title: '매일 입을 겨울 슬랙스', advertiser: '젝시믹스', action: '구매하기' },
      { afterRows: 6, logo: '', title: '청소년 모델 해볼 사람?', advertiser: '별콩패밀리', action: '알아보기' },
      AD_1336,
    ],
  },
}

export function isAdSetKey(value: string): value is NowAdSetKey {
  return Object.hasOwn(NOW_AD_SETS, value)
}

/**
 * 기준에서 잘라 오거나 그린 기본 그림(/assets/now/…)인가. 이런 그림은 자기 가장자리를 이미 품고 있어 공용 Avatar 의 가장자리 선을 끈다
 * (#22 에서 자른 로고·초록 기본 그림). 그린 SVG(파랑 기본 그림·댓글 모아보기)는 가장자리가 없지만 영상에서 선이 보이지 않아 같이 끈다.
 */
export function isBuiltInPicture(src: string): boolean {
  return src.startsWith('/assets/now/')
}

/** 배너 제목 크기의 범위(u). 이보다 작거나 크면 기본값의 크기(줄 높이 36 안에 들어가게) */
export const TITLE_SIZE_MIN = 10
export const TITLE_SIZE_MAX = 36

/** 숫자 칸의 위 끝(편집 시트의 다른 숫자 칸과 같은 99999) */
const COUNT_MAX = 99_999

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function count(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(COUNT_MAX, Math.max(0, Math.floor(value))) : fallback
}

function flag(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback
}

/** 그림 자리의 한 칸: 0 이상의 유한한 수(배너 밖으로 나가는 값도 받는다 — 배너가 넘침을 자른다) */
function length(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : fallback
}

function imageBoxOf(value: unknown, base: BannerImageBox): BannerImageBox {
  if (!isRecord(value)) return base
  return {
    left: length(value.left, base.left),
    top: length(value.top, base.top),
    width: length(value.width, base.width),
    height: length(value.height, base.height),
  }
}

/** 저장된 배너 → 그릴 값. 틀린 칸은 기본값의 그 칸 */
export function sanitizeBanner(value: unknown, base: NowBanner): NowBanner {
  if (!isRecord(value)) return base
  return {
    eyebrowIcon: text(value.eyebrowIcon, base.eyebrowIcon),
    eyebrow: text(value.eyebrow, base.eyebrow),
    title: text(value.title, base.title),
    titleSize:
      typeof value.titleSize === 'number' && value.titleSize >= TITLE_SIZE_MIN && value.titleSize <= TITLE_SIZE_MAX ? value.titleSize : base.titleSize,
    subtitle: text(value.subtitle, base.subtitle),
    note: text(value.note, base.note),
    image: text(value.image, base.image),
    imageBox: imageBoxOf(value.imageBox, base.imageBox),
  }
}

/** 저장된 광고 줄들 → 그릴 값. 배열이 아니면 기본값, 객체가 아닌 칸은 뺀다 */
export function sanitizeAds(value: unknown, base: readonly NowAd[]): NowAd[] {
  if (!Array.isArray(value)) return [...base]
  return value.filter(isRecord).map((ad) => ({
    afterRows: count(ad.afterRows, 0),
    logo: text(ad.logo, ''),
    title: text(ad.title, ''),
    advertiser: text(ad.advertiser, ''),
    action: text(ad.action, ''),
  }))
}

/** 그림 값(AvatarSpec)인지 대강 본다. 모르는 꼴이면 기본 그림(파랑) */
function avatarOf(value: unknown): AvatarSpec {
  if (isRecord(value)) {
    if (value.kind === 'image' && typeof value.src === 'string') return { kind: 'image', src: value.src }
    if (value.kind === 'placeholder' && typeof value.hue === 'number') return { kind: 'placeholder', hue: value.hue }
    if (value.kind === 'default' && (value.tone === 'mint' || value.tone === 'blue' || value.tone === 'purple')) return { kind: 'default', tone: value.tone }
  }
  return { kind: 'default', tone: 'blue' }
}

/** 저장된 오픈채팅 줄들 → 그릴 값. 객체가 아닌 칸은 빼고, 틀린 칸은 빈 값 */
export function sanitizeRows(value: unknown): OpenChatRow[] {
  if (!Array.isArray(value)) return []
  return value.filter(isRecord).map((row, i) => ({
    id: text(row.id, `row-${i}`),
    title: text(row.title, ''),
    avatar: avatarOf(row.avatar),
    host: flag(row.host, false),
    memberCount: count(row.memberCount, 0),
    muted: flag(row.muted, false),
    preview: text(row.preview, ''),
    sticker: text(row.sticker, ''),
    at: typeof row.at === 'number' && Number.isFinite(row.at) ? row.at : 0,
    unread: count(row.unread, 0),
    fresh: flag(row.fresh, false),
    dimmed: flag(row.dimmed, false),
    openId: text(row.openId, ''),
  }))
}
