import type { NavigationType } from 'react-router'

/*
 * 주소가 바뀔 때 빠지는 화면이 어떻게 나가는지(RouteStage.tsx 가 그린다). 값의 근거는 기준 영상 video1 을
 * tools/frame.mjs 로 60장/초 다시 뽑아 잰 것이다(영상 시각 = 프레임 pts, 위치는 720폭 u).
 *
 * 1) 방 나가기('room-exit') — 채팅방(/chat/:id)에서 뒤로(← · 시스템 뒤로 · replace)
 *    방은 오른쪽으로 밀려 나가고, 밑 화면은 왼쪽에서 따라 들어오며 검은 막이 걷힌다.
 *    잰 값(video1 71.87~72.03): 방 왼쪽 가장자리 71.870 0 → 71.886 296 → 71.905 390.5 → 72.019 471 → 72.034 사라짐.
 *      밑 화면 x = −0.25 × (720 − 방 가장자리)(하단 탭 채팅 아이콘 묶음 왼쪽 끝 94 → 118 → 138 → 200, 세 점의 비 0.248~0.25),
 *      밑 화면 검은 막 = 0.18 × (방이 아직 덮고 있는 비율)(흰 면 #e2e2e2 · #e8e8e8 · #eeeeee → #fdfdfd, 비 0.171~0.182).
 *    길이·곡선은 미확인: 71.905~72.002 가 같은 프레임 7장이라(녹화가 멈춤) 뒤쪽 시각을 믿을 수 없다.
 *      → 앞의 두 점(16ms 296, 35ms 390.5)에 맞춘 감속 곡선 cubic-bezier(0, 0.6, 0.5, 1) · 0.2초로 정했다
 *        (이 곡선의 16ms 285 · 35ms 408. 길이 0.2초는 영상의 약 0.15~0.2초 안에서 고른 값).
 * 2) 아래로 밀기('push-down') — QR 스캔·연락처로 추가 화면에서 다른 화면으로(← · 시스템 뒤로 · 1:1채팅)
 *    화면 전체가 70 아래로 밀린 뒤 다음 화면이 한 번에 나온다. 밀리는 동안 다음 화면은 보이지 않고, 드러난 윗부분은 흰 바탕이다.
 *    잰 값(제목 줄 세로 이동): 1:1채팅 68.142 0 → 68.161 +1 → 68.180 +5 → 68.196 +15 → 68.213 +30 → 68.229 +47 → 68.246 +61
 *      → 68.264 +70 → 68.284 다음 화면. 연락처 ← 38.281 +1 … 38.385 +70 → 38.407, QR 뒤로 33.116 +1 … 33.225 +70 → 33.249 도 같은 꼴.
 *    멈춘 데서 빨라지다가 끝에서 조금 느려지는 꼴. 1:1채팅 표에 곡선을 맞춘 값 cubic-bezier(0.6, 0, 0.5, 0.5) · 0.12초(맞춘 오차 0.4u.
 *    표준 ease-in-out 0.42,0,0.58,1 은 같은 길이에서 약 10ms 앞서 간다). 연락처·QR 표는 녹화 프레임 간격이 고르지 않아 맞추는 데 쓰지 않았다. 옅어짐은 없다.
 * 3) 바로 바꾸기('swap') — 검색(/search)에서 뒤로. 기준도 한 프레임 사이에 바뀐다(움직임 없음).
 *    다만 돌아갈 채팅 탭은 새로 그려지며 데이터를 읽고 스크롤 위치를 되살리는 데 몇 프레임이 걸린다. 그동안 빈 목록·맨 위가 보이지 않게,
 *    들어오는 화면이 준비될 때까지(stageHold.ts) 검색 화면을 그대로 두었다가 한 번에 바꾼다.
 * 들어갈 때(목록 → 방, 검색 열기, QR·연락처 열기)는 기준에서도 한 프레임 사이에 바뀐다(docs/spec 의 각 3절) → 움직임 없음.
 */

export type ExitKind = 'room-exit' | 'push-down' | 'swap'

type Bezier = readonly [number, number, number, number]

export const ROOM_EXIT = {
  /** 길이(ms). 정한 값(위 주석) */
  duration: 200,
  ease: [0, 0.6, 0.5, 1] as Bezier,
  /** 밑 화면이 처음에 왼쪽으로 밀려 있는 비율(화면 폭의 0.25 = 180u) */
  parallax: 0.25,
  /** 밑 화면을 덮는 검은 막의 처음 불투명도 */
  dim: 0.18,
}

export const PUSH_DOWN = {
  duration: 120,
  ease: [0.6, 0, 0.5, 0.5] as Bezier,
  /** 밀리는 거리(u) */
  distance: 70,
}

/** 화면 폭(u) */
const FRAME_WIDTH = 720

const ROOM_PATH = /^\/chat\/[^/]+\/?$/
const PUSH_DOWN_PATHS = new Set(['/add-friend/qr', '/add-friend/contact', '/add-friend/qr/', '/add-friend/contact/'])
const SWAP_PATHS = new Set(['/search', '/search/'])

/**
 * from 주소의 화면이 to 주소로 바뀔 때의 나가는 움직임. 없으면 null(지금처럼 바로 바뀜).
 * - 방 나가기는 "뒤로"(POP · REPLACE)일 때만. 방에서 다른 화면을 새로 여는(PUSH) 길은 지금 없지만, 생기면 그때는 이 움직임이 아니다.
 * - 아래로 밀기는 세 가지 나감(←·시스템 뒤로 = POP/REPLACE, 1:1채팅 = REPLACE 뒤 PUSH) 모두.
 * - 바로 바꾸기는 검색에서 뒤로(POP · REPLACE)일 때만.
 * - 주소 뒤의 값(?·#)만 바뀌는 것은 화면이 바뀌는 것이 아니다(경로만 본다).
 */
export function exitKindOf(from: string, to: string, action: NavigationType | `${NavigationType}`): ExitKind | null {
  if (from === to) return null
  if (ROOM_PATH.test(from) && action !== 'PUSH') return 'room-exit'
  if (PUSH_DOWN_PATHS.has(from)) return 'push-down'
  if (SWAP_PATHS.has(from) && action !== 'PUSH') return 'swap'
  return null
}

/** 움직임 하나의 길이와 곡선 */
export function timingOf(kind: ExitKind): { duration: number; ease: Bezier } {
  if (kind === 'room-exit') return ROOM_EXIT
  if (kind === 'push-down') return PUSH_DOWN
  return { duration: 0, ease: [0, 0, 1, 1] }
}

/** 빠지는 화면이 다 나갈 때까지 새 화면을 숨겨 두는가(아래로 밀기·바로 바꾸기) */
export function hidesEntering(kind: ExitKind): boolean {
  return kind !== 'room-exit'
}

/** 진행도 p(곡선을 지난 값, 0~1)에서 각 층의 자리(u)와 검은 막 불투명도 */
export function frameAt(kind: ExitKind, p: number) {
  if (kind === 'room-exit') {
    const covered = 1 - p
    return {
      leavingX: FRAME_WIDTH * p,
      leavingY: 0,
      enteringX: -ROOM_EXIT.parallax * FRAME_WIDTH * covered,
      dim: ROOM_EXIT.dim * covered,
    }
  }
  if (kind === 'push-down') return { leavingX: 0, leavingY: PUSH_DOWN.distance * p, enteringX: 0, dim: 0 }
  return { leavingX: 0, leavingY: 0, enteringX: 0, dim: 0 }
}

/**
 * CSS cubic-bezier(x1, y1, x2, y2) 와 같은 곡선. x(시간 비율 0~1) → 진행도.
 * 움직임 자체는 브라우저가 이 곡선으로 그린다(RouteStage 의 element.animate). 이 함수는 맞춘 곡선이 잰 점에 맞는지
 * 시험(routeTransitions.test.ts)에서 확인하는 데 쓴다.
 * 매개변수 s 를 이분법으로 찾는다(x(s) 는 0~1 에서 늘기만 한다 — x1·x2 가 0~1 이면).
 */
export function cubicBezierAt([x1, y1, x2, y2]: Bezier, x: number): number {
  if (x <= 0) return 0
  if (x >= 1) return 1
  const curve = (a: number, b: number, s: number) => 3 * (1 - s) * (1 - s) * s * a + 3 * (1 - s) * s * s * b + s * s * s
  let lo = 0
  let hi = 1
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2
    if (curve(x1, x2, mid) < x) lo = mid
    else hi = mid
  }
  return curve(y1, y2, (lo + hi) / 2)
}
