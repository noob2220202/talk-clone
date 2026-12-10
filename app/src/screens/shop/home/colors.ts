/*
 * 쇼핑 홈에서 여러 부품이 함께 쓰는 글자색(Tailwind 클래스). 모두 video1 프레임에서 잰 값이라 ±영상 오차가 있다.
 * 빨강·파랑 글자는 영상의 색 번짐 때문에 획 가운데가 더 진하게 나온다 → 명세(docs/spec/shop.md 1.E·1.F)의 대표값을 쓴다.
 * 클래스 이름을 문자열 상수로 두면 Tailwind 가 이 파일에서 찾아 만들어 준다.
 */

/** 할인율("10%", "15%"): #d33525 (t140 BBQ "10%") */
export const DISCOUNT_TEXT = 'text-[#d33525]'

/** "톡딜가": #216ecc (t141 맘스터치) */
export const TALKDEAL_TEXT = 'text-[#216ecc]'

/** "최대혜택가 19,000원": #d93a29 (t141) */
export const MAX_BENEFIT_TEXT = 'text-[#d93a29]'

/** "쿠폰 할인": #eb2c0a (t141, 앞의 % 표 바탕과 같은 색) */
export const COUPON_TEXT = 'text-[#eb2c0a]'

/** 원래 가격(취소선): #676568 (t140·t141) */
export const ORIGINAL_PRICE_TEXT = 'text-[#676568]'
