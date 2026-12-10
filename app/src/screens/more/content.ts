/*
 * 더보기 탭의 나머지 내용: pay 잔액, 날씨, 채널 광고.
 * 사람이 만든 내용(이름·대화 등)이 아니라 서비스가 띄우는 값이라 화면 상수로 둔다(ARCHITECTURE 10절).
 * 화면 부품은 이 값을 props 처럼 읽기만 하므로, 나중에 데이터 층으로 옮길 때 이 파일만 바꾸면 된다.
 *
 * 개인정보: 기준 화면의 지역명·동 이름·가게 이름·가게 사진은 옮기지 않고 더미로 바꿨다(docs/spec/more.md 4절).
 * 글자 수만 기준과 맞췄다(지역명 공백 포함 8자, 동 이름 3자, 가게 이름 12자).
 */

/** pay 잔액(원). more-top-page1.jpg "0원" */
export const PAY_BALANCE = 0

export type Forecast = {
  label: string
  temp: number
  icon: string
}

/** 날씨 카드(more-scrolled-weather.jpg). 날씨 숫자는 개인정보가 아니라 기준 그대로 */
export const WEATHER = {
  region: '서울시 신당2동',
  now: { temp: 9, icon: '/assets/more/weather-cloud.png' },
  forecasts: [
    { label: '내일 오전', temp: 7, icon: '/assets/more/weather-rain-am.png' },
    { label: '내일 오후', temp: 10, icon: '/assets/more/weather-rain-pm.png' },
  ] satisfies Forecast[],
}

/** 채널 광고 카드(more-scrolled-weather.jpg 아래). 첫 줄 = "<area>, <category>" */
export const CHANNEL_AD = {
  area: '신당동',
  category: '꽃집/꽃배달',
  title: '채널 추가하면 쇼핑포인트 100원!',
  shopName: '하늘꽃집블루밍가든꽃배달',
}

/** 금액 표기: 세 자리마다 쉼표 + "원" (0 → "0원", 1234567 → "1,234,567원") */
export function formatWon(amount: number): string {
  return `${amount.toLocaleString('ko-KR')}원`
}
