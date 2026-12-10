/*
 * 쇼핑 홈에 보이는 상품들. 상품·광고는 사람이 쓴 내용이 아니라서(COMMON 1.5) 화면 상수로 둔다.
 * 이름·가격·숫자는 기준 영상(video1 t137~t143)에 보인 그대로이고, 그림은 그 프레임에서 잘라 온 자산이다(docs/spec/shop.md 5절).
 * 화면은 이 값만 보고 그린다. 값을 바꾸거나 상품을 늘려도 같은 규칙(한 줄 말줄임, 자릿수에 맞춰 늘어나는 가격 줄)으로 그려진다.
 */

/** 자산 경로 */
const asset = (file: string) => `/assets/shop/${file}`

/** 그림 한 장. width 를 주면 화면에 보인 부분만 잘라 온 조각이다(가로 줄의 오른쪽 끝에서 화면 밖으로 잘린 카드) */
export type ShopImage = { src: string; alt: string; width?: number }

// ───────────── 바로가기 카드 줄(t137 y 258..439.5) ─────────────

export const RECENT_PRODUCTS: ShopImage[] = [
  { src: asset('recent-1.png'), alt: '최근 본 상품 1' },
  { src: asset('recent-2.png'), alt: '최근 본 상품 2' },
]

export const WISH_PRODUCT = {
  image: { src: asset('wish-1.png'), alt: '찜한 상품' },
  // 기준 화면에서 이 이름은 둘째 줄 끝이 말줄임(…)으로 잘려 있어 뒷부분이 영상에 없다.
  // 지어내지 않고 보인 글자 그대로(말줄임표까지) 적었다. 더 긴 이름이면 화면이 두 줄에서 말줄임한다.
  name: '[전라도청년] 100g당 12kcal 글루텐 프리...',
  discountRate: 15,
  price: 15900,
}

/** 셋째 카드("주문…")는 화면 오른쪽 끝에서 잘려 제목 두 글자와 그림 일부만 보인다 → 보인 조각 그대로 */
export const SHORTCUT_CARD_PART: ShopImage = { src: asset('home-card-3-part.png'), alt: '주문 내역', width: 67 }

// ───────────── 오늘의 PICK(t137 y 563.5..1211.5) ─────────────

/** 큰 카드 그림. 가격·상품 이름까지 그림 안에 있다 */
export const PICK_CARDS: ShopImage[] = [
  { src: asset('pick-card-1.png'), alt: '톡딜위크 톡딜가 30,900원 최대혜택가 28,970원 26년 새청무쌀 10KG' },
  { src: asset('pick-card-2-part.png'), alt: '16,262명 주문 BHC 뿌링클', width: 210 },
]

// ───────────── 바로가기 아이콘 판(t137 y 1233..1401.5) ─────────────

export const SHORTCUT_ICONS = [
  { key: 'gift', label: '선물하기', icon: asset('icon-gift.png'), width: 60 },
  { key: 'talkdeal', label: '톡딜', icon: asset('icon-talkdeal.png'), width: 61 },
  { key: 'live', label: '라이브쇼핑', icon: asset('icon-live.png'), width: 60 },
  { key: 'grocery', label: '장보기', icon: asset('icon-grocery.png'), width: 61 },
  { key: 'forme', label: 'FOR ME', icon: asset('icon-forme.png'), width: 61 },
]

/** "톡딜" 칸 위에 떠 있는 말풍선 글자 */
export const SHORTCUT_TOOLTIP = { iconKey: 'talkdeal', text: '톡딜위크 쿠폰팩' }

// ───────────── 오늘특가(t139) ─────────────

export type TodayDeal = {
  /** 날짜 탭 글자 */
  date: string
  image: ShopImage
  name: string
  /** "판매예정" 등 상태 글자 */
  status: string
  /** "N명이 보고있어요" 의 N */
  watching: number
  /** 회색 꼬리표 */
  limit: string
}

export const TODAY_DEALS: TodayDeal[] = [
  {
    date: '12.10.목',
    image: { src: asset('deal-1.png'), alt: '3,300개 한정' },
    name: '자연관 이뮨 멀티비타민&미네랄 4병 외',
    status: '판매예정',
    watching: 1420,
    limit: '인당 1개 한정',
  },
  {
    // 화면 오른쪽 끝에서 잘린 둘째 칸. 이름도 보인 데까지만 적었다(뒷부분은 영상에 없음)
    date: '12.11.금',
    image: { src: asset('deal-2-part.png'), alt: '오늘특가 상품 2', width: 181 },
    name: '연육 85% 프리미엄',
    status: '판매예정',
    watching: 1239,
    limit: '인당 1개 한정',
  },
]

// ───────────── 나를 위한 추천 딜(t139~t143) ─────────────

/** 가격 줄: 할인형(빨간 할인율 + 가격) 또는 톡딜형(파란 "톡딜가" + 가격) */
export type DealPrice =
  | { kind: 'discount'; rate: number; price: number; original: number }
  | { kind: 'talkdeal'; price: number; original: number; from?: boolean }

/** 사회적 증거 줄: "N개 주문 중이에요"(작은 사진 3장) 또는 "N명 구경 중이에요"(눈 그림) */
export type SocialProof = { kind: 'orders'; count: number } | { kind: 'viewers'; count: number }

export type RecommendedDeal = {
  id: string
  image: ShopImage
  /** 그림의 가로:세로. 기본 16:9(660 x 371.25). EVENT 띠가 붙은 그림은 더 길다 */
  imageRatio?: number
  /** 영상 상품(재생 단추가 있는 그림). 화면에 다 들어오면 데이터 사용 안내 토스트를 띄운다 */
  video?: boolean
  /** 그림 아래 회색 꼬리표(지역) */
  region?: string
  name: string
  price: DealPrice
  freeShipping?: boolean
  /** 최대혜택가(쿠폰 할인 줄) */
  maxBenefit?: number
  social: SocialProof
}

export const RECOMMENDED_DEALS: RecommendedDeal[] = [
  {
    id: 'bbq',
    image: { src: asset('rec-bbq.png'), alt: 'BBQ 황금올리브닭다리와 콜라' },
    name: '오늘 밤 야식은? BBQ 황금올리브닭다리+콜라1.25L',
    price: { kind: 'discount', rate: 10, price: 25500, original: 28500 },
    social: { kind: 'viewers', count: 5758 },
  },
  {
    id: 'strawberry',
    image: { src: asset('rec-strawberry.png'), alt: '스트로베리 요거트 트리 케이크' },
    name: '투썸플레이스 스트로베리 요거트 트리',
    price: { kind: 'discount', rate: 20, price: 26400, original: 33000 },
    social: { kind: 'orders', count: 4269 },
  },
  {
    id: 'hotel',
    image: { src: asset('rec-event-hotel.png'), alt: 'EVENT 톡딜위크로 떠나는 연말 호캉스' },
    imageRatio: 660 / 416,
    region: '서울',
    name: '포포인츠 바이 쉐라톤 조선 서울역 룸온리/조식 패키지',
    price: { kind: 'talkdeal', price: 139000, original: 605000, from: true },
    maxBenefit: 129270,
    social: { kind: 'orders', count: 378 },
  },
  {
    id: 'momstouch',
    image: { src: asset('rec-momstouch.png'), alt: '순살치킨' },
    name: '맘스터치 시그니처 순살치킨 2kg',
    price: { kind: 'talkdeal', price: 20000, original: 40000 },
    freeShipping: true,
    maxBenefit: 19000,
    social: { kind: 'orders', count: 315 },
  },
  {
    id: 'tissue',
    image: { src: asset('rec-live-tissue.png'), alt: 'LIVE 혜택 세정티슈 영상' },
    video: true,
    name: '멜리멜로 올인원 세정티슈 토마토가든 향 180매',
    price: { kind: 'discount', rate: 20, price: 15000, original: 18900 },
    freeShipping: true,
    social: { kind: 'orders', count: 12 },
  },
  {
    id: 'ribs',
    image: { src: asset('rec-ribs.png'), alt: '쪽갈비' },
    name: '국내 왕 쪽갈비 600g 3팩. 두툼하게 꽉 찬 살코기',
    price: { kind: 'talkdeal', price: 22900, original: 45900, from: true },
    freeShipping: true,
    maxBenefit: 21660,
    social: { kind: 'orders', count: 2558 },
  },
]
