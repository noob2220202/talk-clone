/*
 * 서비스 그리드의 칸 목록 기본값(4열 × 3줄 × 3쪽). 편집 모드에서 쪽마다 이름·그림·빨간 점을 바꾼다(moreSheets.ts).
 *
 * - 그림: 스크린샷3 #27·#28·#29 에서 칸마다 66x66 으로 자른 것(흰 바탕 포함, tools/asset.mjs).
 *   파일 이름 = `grid/<key>.png`. 폰용 4배 그림(app/assets-hd/more/grid)은 같은 칸을 벡터로 다시 그려 키운 것(docs/spec/more.md 5절)
 * - dot: 그림 오른쪽 위의 빨간 점(새 소식). 스크린샷3 에 점이 있던 칸만 true
 *   (#27 톡딜·이모티콘·장보기·메이커스, #28 라이브쇼핑, #29 없음 — 옛 스크린샷과 다르면 새 것을 따른다)
 * - 3쪽은 7칸뿐이고 나머지 자리는 비어 있다(#29)
 */
export type ServiceItem = {
  /** React key. 기본 칸은 그림 파일 이름과 같다 */
  key: string
  name: string
  /** 그림(자산 경로 또는 'img:<id>'). 지우면 빈 자리 */
  icon?: string
  dot: boolean
}

/** 한 쪽에 들어가는 칸 수(4열 × 3줄) */
export const SERVICES_PER_PAGE = 12

export function serviceIcon(key: string): string {
  return `/assets/more/grid/${key}.png`
}

const page = (items: [key: string, name: string, dot?: boolean][]): ServiceItem[] =>
  items.map(([key, name, dot = false]) => ({ key, name, icon: serviceIcon(key), dot }))

export const SERVICE_PAGES: ServiceItem[][] = [
  // 스크린샷3 #27
  page([
    ['p1-gift', '선물하기'],
    ['p1-received-gift', '받은선물'],
    ['p1-tokdeal', '톡딜', true],
    ['p1-emoticon', '이모티콘', true],
    ['p1-grocery', '장보기', true],
    ['p1-makers', '메이커스', true],
    ['p1-friends', '프렌즈'],
    ['p1-ai-secretary', 'AI국민비서'],
    ['p1-mobile-id', '모바일신분증'],
    ['p1-talk-cloud', '톡클라우드'],
    ['p1-calendar', '캘린더'],
    ['p1-reservation', '예약하기'],
  ]),
  // 스크린샷3 #28
  page([
    ['p2-live-shopping', '라이브쇼핑', true],
    ['p2-order', '주문하기'],
    ['p2-easy-buy', '간편구매'],
    ['p2-together', '같이가치'],
    ['p2-brand-fashion', '브랜드패션'],
    ['p2-mail', '메일'],
    ['p2-kakaostory', '카카오스토리'],
    ['p2-brunch', '브런치'],
    ['p2-kakaomap', '카카오맵'],
    ['p2-page', '페이지'],
    ['p2-card-receipt', '카드영수증'],
    ['p2-kakaobank', '카카오뱅크'],
  ]),
  // 스크린샷3 #29 ("카카오 T" 는 띄어 쓴다)
  page([
    ['p3-melon', '멜론'],
    ['p3-melon-ticket', '멜론티켓'],
    ['p3-golf', '골프예약'],
    ['p3-pasta', '파스타'],
    ['p3-kakao-t', '카카오 T'],
    ['p3-kakao-navi', '카카오내비'],
    ['p3-kakao-bus', '카카오버스'],
  ]),
]

/**
 * 영상3 k063(f2639, 탭을 막 연 순간)에 그림이 아직 안 그려진 칸. 플래그 moreHomeLoading 에서만 쓴다.
 * 칸마다 66x66 안에 잉크가 있는지 잼: 1쪽의 선물하기·받은선물·톡딜·장보기만 그림이 있었다(빨간 점은 모두 보임).
 */
export const LOADING_HIDDEN_ICONS: ReadonlySet<string> = new Set([
  'p1-emoticon',
  'p1-makers',
  'p1-friends',
  'p1-ai-secretary',
  'p1-mobile-id',
  'p1-talk-cloud',
  'p1-calendar',
  'p1-reservation',
])
