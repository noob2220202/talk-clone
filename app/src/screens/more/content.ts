/*
 * 더보기 탭의 화면 내용 기본값(docs/EDITING.md 1절 "화면 내용"). 화면은 useContent(키, 기본값)으로 읽고,
 * 편집 모드에서 바꾼 값만 저장소 content 표에 남는다(moreSheets.ts). 서비스 칸은 services.ts, 나우 카드는 nowCards.ts.
 *
 * 편집하지 못하게 고정한 것(돈·증명서는 모양만): pay 잔액(0원), 지갑 카드 묶음(walletCards.ts).
 *
 * 개인정보: 기준 화면의 지역명·동 이름·가게 이름·가게 사진은 옮기지 않고 더미로 바꿨다(docs/spec/more.md 7절).
 * 글자 수만 기준과 맞췄다(지역명 공백 포함 8자, 동 이름 3자, 가게 이름 12자).
 */

/** 저장소 content 표의 키(docs/api/more.md) */
export const MORE_CONTENT_KEY = {
  services: 'more.services',
  ad: 'more.ad',
  nowCards: 'more.nowCards',
  weather: 'more.weather',
  channelAd: 'more.channelAd',
  game: 'more.game',
} as const

/** pay 잔액(원). 스크린샷3 #27 "0원". 편집 모드로도 바꾸지 않는다 */
export const PAY_BALANCE = 0

/** 금액 표기: 세 자리마다 쉼표 + "원" (0 → "0원", 1234567 → "1,234,567원") */
export function formatWon(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`
}

export type Forecast = {
  label: string
  temp: number
  /** 그림(자산 경로 또는 'img:<id>'). 지우면 빈 자리 */
  icon?: string
}

export type Weather = {
  region: string
  now: { temp: number; icon?: string }
  forecasts: Forecast[]
}

/** 날씨 카드(스크린샷3 #30). 날씨 숫자·그림은 개인정보가 아니라 기준 그대로, 지역명만 더미 */
export const WEATHER: Weather = {
  region: '서울시 신당2동',
  now: { temp: 6, icon: '/assets/more/weather-now.png' },
  forecasts: [
    { label: '내일 오전', temp: 5, icon: '/assets/more/weather-am.png' },
    { label: '내일 오후', temp: 10, icon: '/assets/more/weather-pm.png' },
  ],
}

export type ChannelAd = {
  area: string
  category: string
  title: string
  shopName: string
  /** 가게 사진. 기본은 빈 자리(지역 가게 사진이라 옮기지 않음) */
  shopImage?: string
}

/** 채널 광고 카드(스크린샷3 #30 아래). 첫 줄 = "<area>, <category>" */
export const CHANNEL_AD: ChannelAd = {
  area: '신당동',
  category: '꽃집/꽃배달',
  title: '채널 추가하면 쇼핑포인트 100원!',
  shopName: '하늘꽃집블루밍가든꽃배달',
}

/**
 * 동영상 광고의 세 모습(스크린샷3):
 *   poster  = 재생 전 그림(#27: 안내 글 2줄·"AD" 가 그림에 있음)
 *   playing = 재생 중(#28: 음소거 단추·"AD" 가 그림에 있음, 아래 막대에 파란 진행)
 *   paused  = 멈춤(#31: 재생 전 그림 위 가운데에 재생 삼각형)
 */
export type VideoAdState = 'poster' | 'playing' | 'paused'

export type ProductItem = {
  caption: string
  /** 상품 그림. 영상에만 있어 기본은 빈 자리 */
  image?: string
}

export type MoreAd = {
  /** video = 스크린샷3 의 동영상 광고, products = 영상3 k064 의 상품 추천 광고 */
  kind: 'video' | 'products'
  state: VideoAdState
  /** poster·paused 의 그림 */
  poster?: string
  /** playing 의 그림(#28 재생 화면을 자른 것. 음소거 단추가 그림에 들어 있다) */
  playingImage?: string
  /** playing 의 진행 막대 길이(카드 폭 660 중 u) — #28 은 12.5 */
  progress: number
  title: string
  button: string
  headline: string
  products: ProductItem[]
  advertiser: string
  /** 광고주 로고(원 안). 영상에만 있어 기본은 빈 자리 */
  advertiserLogo?: string
}

export const MORE_AD: MoreAd = {
  kind: 'video',
  state: 'poster',
  poster: '/assets/more/ad-never-change.png',
  playingImage: '/assets/more/ad-never-change-playing.png',
  progress: 12.5,
  title: 'NEVER CHANGE',
  button: '알아보기',
  // 영상3 f2667(k064). 광고 고정 문구라 화면 그대로 옮긴다
  headline: '관심 있으실 만한 상품 추천드려요.',
  products: [
    { caption: '공고 올리면 지원자 바로 연결' },
    { caption: '공고 한 번 올리면 외국어로 자동 번역' },
    // 셋째는 둘째 줄이 "작…" 에서 잘려 보여, 보인 글자까지만 옮긴다(나머지는 미확인)
    { caption: '채용하고 나면 근로계약서 바로 작…' },
  ],
  advertiser: '114114AI',
}

export type GameBanner = {
  title: string
  description: string
  /** 큰 그림(영상에만 있어 기본은 빈 자리) */
  image?: string
  /** 제목 앞 게임 아이콘(빈 자리) */
  icon?: string
  /** 왼쪽 위 "BEST" 표 */
  best: boolean
}

export type GameContent = {
  /** 첫 번째는 다 보이고 두 번째는 오른쪽 끝에 걸쳐 보인다(영상3 f3013) */
  banners: GameBanner[]
  /** 쪽 표시 점 수(영상3 f3013 은 5, 첫 점이 지금 쪽) */
  dotCount: number
  sectionTitle: string
  genres: string[]
  card: { image?: string; players: string }
}

/**
 * 게임 칩(영상3 f3013, k073). 게임 이름·소개는 게임 광고 문구라 화면 그대로.
 * 두 번째 배너는 화면 오른쪽 끝에 잘려 "프렌"·"프렌즈를"·"해요" 까지만 보여, 보인 글자만 둔다(나머지는 미확인).
 */
export const GAME: GameContent = {
  banners: [
    { title: 'STRIKERS 1945-3', description: '전설의 아케이드 슈팅 3번째\n시리즈', best: true },
    { title: '프렌', description: '프렌즈를\n해요', best: false },
  ],
  dotCount: 5,
  sectionTitle: '설치 없이 바로 한 판, 인기 게임',
  genres: ['전체', '퍼즐', '액션', '슈팅', '전략', '시뮬'],
  card: { players: '15.2만명 플레이 중' },
}
