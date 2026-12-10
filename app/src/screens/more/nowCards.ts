/*
 * "카카오 나우" 카드 6장. 서비스 소식(광고) 문구라 화면 상수로 둔다(ARCHITECTURE 10절).
 * 색은 카드 가운데 바탕과 테두리에서 잰 값(more-scrolled-cards.jpg, more-scrolled-weather.jpg — docs/spec/more.md 1.4절).
 * 테두리 색은 모두 "바탕 위에 검정 12% 쯤"이지만, 계산하지 않고 잰 값을 그대로 쓴다.
 */
export type NowCard = {
  key: string
  /** 제목 두 줄. 줄을 바꾸는 자리가 문구에 정해져 있어 줄마다 따로 적는다 */
  title: [string, string]
  description: string
  /** 설명을 굵게(700): 카드 6 만 그렇다(textfit 진하기) */
  boldDescription?: boolean
  /**
   * 글자 자리가 다른 카드. 카드 1 은 글자가 다른 카드보다 오른쪽(제목 +8, 설명 +4)·작게(29)·줄 간격이 넓게(43) 재졌다.
   * 다른 틀의 공지 카드로 보인다(미확인). → NowSection.tsx 의 TEXT_LAYOUT
   */
  layout?: 'notice'
  background: string
  border: string
  /** 아래 그림: 카드 윗변 + 183 부터 아래 끝까지(189) */
  image: string
}

export const NOW_CARDS: NowCard[] = [
  {
    key: 'update',
    title: ['여러분의 목소리를', '반영했어요'],
    description: '카톡 업데이트 보러가기 >',
    layout: 'notice',
    background: '#f5fafe',
    border: '#d8dcdf',
    image: '/assets/more/card-1-image.png',
  },
  {
    key: 'feature',
    title: ['주문하신 카톡기능', '나왔습니다'],
    description: '친구 목록 펼치고 접기',
    background: '#ffffff',
    border: '#e0e0e0',
    image: '/assets/more/card-2-image.png',
  },
  {
    key: 'together',
    title: ["'같이' 사진을 남기면", '한정판 굿즈 선물이!'],
    description: '같이도생 연말정산 이벤트 →',
    background: '#ffffff',
    border: '#e0e0e0',
    image: '/assets/more/card-3-image.png',
  },
  {
    key: 'map',
    title: ['뛸까? 말까?', '퇴근길 고민될 땐'],
    description: '카카오맵 초정밀 버스·지하철',
    background: '#dbe6fc',
    border: '#c2c9d9',
    image: '/assets/more/card-4-image.png',
  },
  {
    key: 'badge',
    title: ['춘식이 기부 배지', '드디어 공개'],
    description: '주문하고 연말 이웃 돕기',
    background: '#ffffff',
    border: '#e0e0e0',
    image: '/assets/more/card-5-image.png',
  },
  {
    key: 'safety',
    title: ['AI가 내 카카오톡', '비밀번호를 물으면?'],
    description: 'AI와 안전하게 대화하는 법',
    boldDescription: true,
    background: '#e4f0fe',
    border: '#cad2db',
    image: '/assets/more/card-6-image.png',
  },
]
