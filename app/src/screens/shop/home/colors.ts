/*
 * 쇼핑 홈에서 여러 부품이 함께 쓰는 글자색(Tailwind 클래스). 클래스 이름을 문자열 상수로 두면 Tailwind 가 이 파일에서 찾아 만들어 준다.
 * 본문 글자(#191919)는 공용 text-ink, "판매예정"·꼬리표(#595959)는 text-ink-sub 를 쓴다(스크린샷3 #23~#25 에서 잰 값이 같다).
 */

/**
 * 빨강(할인율 "21%", "최대혜택가 32,319원", "쿠폰·페이할인", 쿠폰 % 표 바탕): #ec2305.
 * 스크린샷3 #25 에서 이 넷의 가장 채도 높은 점이 모두 #ec2305(밝기 92)였다. 가는 글자는 JPEG 색 번짐으로
 * #d42d14·#c9311a 처럼 어둡게 재지지만 밝기가 같아서 같은 색이 번진 것으로 본다.
 */
export const RED = "#ec2305";
export const DISCOUNT_TEXT = "text-[#ec2305]";
export const MAX_BENEFIT_TEXT = "text-[#ec2305]";
export const COUPON_TEXT = "text-[#ec2305]";

/** 회색 글자(원가 취소선, "· 무료배송", 오늘특가 날짜, "5,362명이 보고있어요"): #767676 (#24·#25 굵은 곳) */
export const GRAY_TEXT = "text-[#767676]";
export const ORIGINAL_PRICE_TEXT = GRAY_TEXT;

/** "톡딜가": #0360d6 — 스크린샷에 없어 영상3 f1775·f1816 에서 가장 채도 높은 점(480p 라 ±) */
export const TALKDEAL_TEXT = "text-[#0360d6]";

/** 사회적 증거 줄: 수 부분 #6a6a6a(굵기 500) · 나머지 #848484 (#25 "2,961개 주문 중이에요") */
export const SOCIAL_COUNT_TEXT = "text-[#6a6a6a]";
export const SOCIAL_TEXT = "text-[#848484]";
