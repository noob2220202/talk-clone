/*
 * 탭 화면 틀의 치수(u). 근거는 docs/spec/chrome.md. 화면 담당은 여기 값을 읽기만 한다.
 *
 * 세로 배치(기준 스크린샷, 상태바 48u 가설 포함):
 *   0..48      상태바(시스템)                     ← var(--inset-top)
 *   48..161    상단바(MainAppBar)                 ← APP_BAR_H
 *   161..251   칩 줄(칩 161..231 + 아래 여백 20)  ← CHIP_ROW_H
 *   251..      본문(맨 위 상태에서 본문이 시작하는 y)
 *   1467..1572 하단 탭 내용                        ← TAB_BAR_H
 *   1572..1600 제스처 바(시스템)                  ← var(--inset-bottom)
 */

/** 상단바 높이: 상태바 아래 48..161. 칩 줄의 칩 윗변이 y 161 (friends/chats/now/more 모두 같음) */
export const APP_BAR_H = 113

/** 칩 줄 높이: 칩 71 + 아래 여백 20. more-scrolled-cards.jpg 에서 머리 영역의 흰 바탕이 y 250 에서 끝난다 */
export const CHIP_ROW_H = 90

/** 하단 탭의 내용 높이: 1600 − 28(제스처 바 가설) − 1467(위 가장자리, more-top-page1.jpg). 28 이 바뀌면 이 값도 다시 잰다 */
export const TAB_BAR_H = 105
