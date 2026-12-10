/*
 * "카카오 나우" 카드 6장의 기본값. 편집 모드에서 글·색·그림을 바꾼다(moreSheets.ts).
 * 순서·글·색은 스크린샷3 #31(카드 1·2), #30(카드 3~6)에서 잰 값(docs/spec/more.md 1.5절).
 * 테두리 색은 모두 "바탕 위에 검정 12% 쯤"이지만, 계산하지 않고 잰 값을 그대로 쓴다.
 */
export type NowCard = {
  key: string
  /** 제목 두 줄. 줄을 바꾸는 자리가 문구에 정해져 있어 줄마다 따로 적는다 */
  title: [string, string]
  description: string
  /** 설명을 굵게(700): 카드 4 만 그렇다(textfit 진하기 — #30 카드 4 는 700, 3·5 는 400) */
  boldDescription: boolean
  /**
   * 글자 자리가 다른 카드. 카드 1 은 글자가 다른 카드보다 오른쪽(제목 +8, 설명 +4)·작게(29)·줄 간격이 넓게(43) 재졌다.
   * 다른 틀의 공지 카드로 보인다(미확인). → NowSection.tsx 의 TEXT_LAYOUT
   */
  layout: 'normal' | 'notice'
  background: string
  border: string
  /** 아래 그림: 카드 윗변 + 183 부터 아래 끝까지(189). 지우면 빈 자리 */
  image?: string
}

export const NOW_CARDS: NowCard[] = [
  {
    key: 'update',
    title: ['여러분의 목소리를', '반영했어요'],
    description: '카톡 업데이트 보러가기 >',
    boldDescription: false,
    layout: 'notice',
    background: '#f5fafe',
    border: '#d8dcdf',
    image: '/assets/more/card-1-image.png',
  },
  {
    key: 'feature',
    title: ['주문하신 카톡기능', '나왔습니다'],
    description: '친구 목록 펼치고 접기',
    boldDescription: false,
    layout: 'normal',
    background: '#ffffff',
    border: '#e0e0e0',
    image: '/assets/more/card-2-image.png',
  },
  {
    key: 'together',
    title: ['마음을 나누고', '행복을 모아요'],
    description: '같이가치 연말 선물함',
    boldDescription: false,
    layout: 'normal',
    background: '#feefc4',
    border: '#ddd2b2',
    image: '/assets/more/card-3-image.png',
  },
  {
    key: 'safety',
    title: ['카카오톡 비밀번호', '알려주지 마세요!'],
    description: 'AI와 안전하게 대화하는 법',
    boldDescription: true,
    layout: 'normal',
    background: '#fff5c4',
    border: '#ddd7b3',
    image: '/assets/more/card-4-image.png',
  },
  {
    key: 'map',
    title: ['뛸까? 말까?', '퇴근길 고민될 땐'],
    description: '카카오맵 초정밀 버스·지하철',
    boldDescription: false,
    layout: 'normal',
    background: '#dbe6fa',
    border: '#c2c9d9',
    image: '/assets/more/card-5-image.png',
  },
  {
    key: 'badge',
    title: ['춘식이 기부 배지', '드디어 공개'],
    description: '주문하고 연말 이웃 돕기',
    boldDescription: false,
    layout: 'normal',
    background: '#ffffff',
    border: '#e0e0e0',
    image: '/assets/more/card-6-image.png',
  },
]
