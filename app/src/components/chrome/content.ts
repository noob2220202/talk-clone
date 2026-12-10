/*
 * 탭 틀(하단 탭과 그 위 말풍선)이 그리는 화면 내용: 광고 문구와, 데이터에서 계산하지 않는 배지 값.
 * 기준 화면에 보이는 그대로 두었다(광고 문구라 개인정보가 아니다). 편집 단계에서 이 자료를 저장소로 옮겨
 * 사용자가 바꿀 수 있게 한다(ARCHITECTURE 10.1절). 값이 비어도 탭 틀은 오류 없이 그려진다.
 */

/** 하단 탭 위 안내 말풍선(광고). video1 t072·t101. null 이면 말풍선을 그리지 않는다 */
export const PROMO_TOOLTIP: { text: string } | null = { text: '겨울맞이 더블 할인!' }

/**
 * 하단 탭의 지금 숫자 배지와 더보기 빨간 점(지금 24: 스크린샷 3 #01·#22·#23 하단 탭, 영상 3 f1367·f3386 — 모두 24. 더보기 점).
 * 2026-12-11 통합에서 25 → 24(옛 friends.jpg·chats.jpg 는 25 — 새 기준을 따름, docs/requests/video3-now.md 2·video3-shop.md 4).
 * 지금·더보기 탭은 만들지 않으므로(COMMON 1.7) 셀 데이터가 없다 → 기준 화면의 값을 그대로 보여 준다.
 * now 가 0 이면 배지를 숨기고, moreDot 이 false 면 점을 그리지 않는다.
 * 이 값은 기본값이다: 편집 메뉴 "탭 배지"에서 바꾼 값(화면 내용 키 chrome.tabBadges)이 있으면 그 값을 쓴다(tabBadgeValues.ts).
 * 채팅 배지는 기본이 데이터의 안 읽은 수 합계라 여기 두지 않는다(tabBadges.ts).
 */
export const TAB_BADGE_CONTENT = { now: 24, moreDot: true }
