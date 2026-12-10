/*
 * 프로필 화면의 치수(docs/spec/profile.md 2절). 기준 좌표는 화면 좌표(720x1600, 상태 표시줄 48 포함)로 적고,
 * 화면 안에서는 상태 표시줄을 뺀 "내용 좌표"(cy)로 쓴다 — 앱은 상태 표시줄을 그리지 않고 --inset-top 만큼 띄운다.
 *
 * 세로 배치는 아래(단추 상자)에 붙어 있다: #19(친구 기본)·#20(배경·상태 메시지 있는 친구)의 단추 상자가 같은 y 914..1001 이고
 * #04(내 프로필, 두 줄 상자)도 아래 끝이 1001 이다. 사진·이름·상태 메시지는 상자 위로 쌓는다.
 */

/** 캡처의 상태 표시줄 높이(tools/config.json insets.top). 기준 좌표에서 빼서 내용 좌표로 바꾼다 */
export const STATUS_BAR = 48

/** 화면 y(기준 좌표) → 내용 y */
export function cy(screenY: number): number {
  return screenY - STATUS_BAR
}

/** 머리줄 동그라미 단추 칸(#19: ← 21, 선물 452, ₩ 539, ⋮ 626 / 위 71, 지름 68) — 화면 좌표 */
export const CIRCLE = { back: 21, gift: 452, won: 539, more: 626, top: 71, size: 68 } as const

/** 배경 그림이 없을 때의 바탕(#04·#05·#19 전체 #788490) */
export const PROFILE_GRAY = '#788490'

/** 단추 상자 한 줄 높이(#19 914..1001 = 88) */
export const BOX_ROW_H = 88
/** 단추 상자 아래 끝(#04·#19·#20 모두 마지막 줄 1001 → 아래 변 1002) — 화면 좌표 */
export const BOX_BOTTOM = 1002
/** 게시물 격자 윗변(#20 1047.5, video3 f3641 1047) — 화면 좌표 */
export const GRID_TOP = 1047.5
/** 게시물 칸 높이·사이(#21: 칸 319, 줄 간격 321, 열 0..238 · 241..479 · 482..719) */
export const TILE_H = 319
export const TILE_GAP = 2
/** 머리줄(접힌 꼴)의 아래 끝(#21 띠 48..156) — 화면 좌표 */
export const HEADER_BOTTOM = 156

/*
 * 머리줄이 접힌 꼴(이름·통화·영상)로 바뀌는 스크롤 위치. 접힐 때와 펼칠 때의 자리가 다르다(video3 k094~k098).
 *   스크롤 값은 프레임마다 게시물 줄 사이 틈(가로 전체가 바탕 색인 줄 — 스크롤 0 일 때 화면 y 1367.5 · 1688.5 · 2009.5 …)이 올라간 만큼으로 셈했다.
 *   접힘: 위로 밀 때 f3763(138.307초) 1131.5 에서는 그대로, f3764(138.323초) 1206.5 에서는 이미 바뀌는 중 → 그 사이(가운데 1169).
 *   펼침: 아래로 튕겨 내릴 때 f3845 800 · f3846 577 · f3847 368 · f3848(140.005초) 147 까지도 접힌 꼴 그대로였고,
 *         f3849(140.039초) −1 에서 펼쳐지는 중 → 147 과 −1 사이(가운데 73).
 *   한 자리로는 두 장면을 다 설명할 수 없어 두 자리로 나눴다. 조건 자체(무엇을 보고 바꾸는지)는 기준에 없다(미확인) — 영상 한 번씩에서 잰 구간의 가운데다.
 */
/** 이 값 이상으로 올리면 접는다(1131.5 < 값 ≤ 1206.5) */
export const FOLD_AT = 1169
/** 접힌 뒤 이 값 이하로 내리면 펼친다(−1 < 값 < 147) */
export const UNFOLD_AT = 73

/** 접힘 상태 다음 값: 접혀 있으면 UNFOLD_AT 이하에서 펼치고, 펼쳐 있으면 FOLD_AT 이상에서 접는다 */
export function nextFolded(folded: boolean, scrollTop: number): boolean {
  return folded ? scrollTop > UNFOLD_AT : scrollTop >= FOLD_AT
}

/** 상자 윗변(화면 좌표). 내 프로필은 두 줄(AI 프로필 꾸미기 / 나와의 채팅·새 게시물) */
export function boxTop(rows: number): number {
  return BOX_BOTTOM - BOX_ROW_H * rows
}

/**
 * 상자 위로 쌓는 것들의 자리(화면 좌표).
 *   (상자 윗변 = 첫 줄: #19·#20 914, #04 826)
 *   사진 윗변 = 상자 윗변 − 221.5 (#19 692.5 / #04 604.5), 상태 메시지가 있으면 30 더 위(#20 662)
 *   이름 줄 가운데 = 상자 윗변 − 55.9 (#19 858.1, #04 770.1), 상태 메시지가 있으면 34 더 위(#20 824.1)
 *   상태 메시지 줄 가운데 = 상자 윗변 − 49.5 (#20 864.5)
 * 내 프로필에 상태 메시지가 있을 때의 모습은 기준에 없다 — 친구와 같은 규칙을 쓴다(미확인).
 */
export function heroPlaces(rows: number, hasStatus: boolean): { avatarTop: number; nameCenter: number; statusCenter: number } {
  const top = boxTop(rows)
  return {
    avatarTop: top - 221.5 - (hasStatus ? 30 : 0),
    nameCenter: top - 55.9 - (hasStatus ? 34 : 0),
    statusCenter: top - 49.5,
  }
}

/** 게시물 격자 전체 높이(줄 수 → 높이). 마지막 칸 아래로 2 + 제스처 바(#21: 마지막 칸 끝 1569, 화면 끝 1600) */
export function gridHeight(count: number): number {
  const rows = Math.ceil(count / 3)
  return rows === 0 ? 0 : rows * TILE_H + (rows - 1) * TILE_GAP
}
