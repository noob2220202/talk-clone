/*
 * 서비스 그리드의 칸 목록(4열 × 3줄 × 3쪽). 앱이 정한 서비스 메뉴라 화면 상수로 둔다(ARCHITECTURE 10절).
 *
 * - 그림: 기준 스크린샷에서 칸마다 66x66 으로 잘라 온 것(흰 바탕 포함). 파일 이름 = `grid/<key>.png` (docs/spec/more.md 5절)
 * - dot: 그림 오른쪽 위의 빨간 점(새 소식). 기준 화면에 점이 있던 칸만 true
 * - 3쪽은 7칸뿐이고 나머지 자리는 비어 있다(more-top-page3.jpg)
 */
export type Service = {
  /** 그림 파일 이름이자 React key */
  key: string
  name: string
  dot?: boolean
}

export const SERVICE_PAGES: Service[][] = [
  // more-top-page1.jpg
  [
    { key: 'p1-gift', name: '선물하기' },
    { key: 'p1-received-gift', name: '받은선물' },
    { key: 'p1-tokdeal', name: '톡딜', dot: true },
    { key: 'p1-emoticon', name: '이모티콘', dot: true },
    { key: 'p1-grocery', name: '장보기' },
    { key: 'p1-makers', name: '메이커스' },
    { key: 'p1-friends', name: '프렌즈', dot: true },
    { key: 'p1-ai-secretary', name: 'AI국민비서' },
    { key: 'p1-mobile-id', name: '모바일신분증' },
    { key: 'p1-talk-cloud', name: '톡클라우드' },
    { key: 'p1-calendar', name: '캘린더' },
    { key: 'p1-reservation', name: '예약하기', dot: true },
  ],
  // more-top-page2.jpg
  [
    { key: 'p2-live-shopping', name: '라이브쇼핑', dot: true },
    { key: 'p2-order', name: '주문하기' },
    { key: 'p2-easy-buy', name: '간편구매' },
    { key: 'p2-together', name: '같이가치' },
    { key: 'p2-brand-fashion', name: '브랜드패션' },
    { key: 'p2-mail', name: '메일' },
    { key: 'p2-kakaostory', name: '카카오스토리' },
    { key: 'p2-brunch', name: '브런치' },
    { key: 'p2-kakaomap', name: '카카오맵' },
    { key: 'p2-page', name: '페이지' },
    { key: 'p2-card-receipt', name: '카드영수증' },
    { key: 'p2-kakaobank', name: '카카오뱅크' },
  ],
  // more-top-page3.jpg ("카카오 T" 는 띄어 쓴다)
  [
    { key: 'p3-melon', name: '멜론' },
    { key: 'p3-melon-ticket', name: '멜론티켓' },
    { key: 'p3-golf', name: '골프예약' },
    { key: 'p3-pasta', name: '파스타' },
    { key: 'p3-kakao-t', name: '카카오 T' },
    { key: 'p3-kakao-navi', name: '카카오내비' },
    { key: 'p3-kakao-bus', name: '카카오버스' },
  ],
]

export function serviceIcon(key: string): string {
  return `/assets/more/grid/${key}.png`
}
