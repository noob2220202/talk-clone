import type { NavigationType } from 'react-router'

/*
 * 주소가 바뀔 때 두 화면이 어떻게 움직이는지(RouteStage.tsx 가 그린다). 값은 모두 기준 영상의 연속 프레임에서 잰 자리 표다.
 *
 * 시간을 세는 법: 녹화 시각(pts)은 고르지 않지만(가변 프레임률, 프레임이 빠지거나 두 번 찍힘) 값은 한 프레임에 일정한 양씩 바뀐다.
 * 그래서 overlay/motion.ts 처럼 "화면이 60Hz 로 그려졌다"고 보고 프레임 수 × FRAME_MS 로 시간을 센다.
 * 같은 꼴의 전환을 여러 번 재어 빠진 프레임을 서로 채운 표(아래 각 상수)를 Web Animations 키프레임으로 그대로 그린다
 * (프레임 사이는 직선). 곡선 이름을 지어 맞추지 않는다. 잰 도구: compare/_tmp/v3-integrate/offset.mjs · xoffset.mjs
 * (기준 프레임의 영역을 세로·가로로 옮겨 가며 평균 절대차가 가장 작은 자리를 찾음, 0.25u 단위).
 *
 * 움직임 일곱 가지:
 * 1) 방 나가기 'room-exit' — 채팅방·오픈채팅방에서 뒤로. 방은 오른쪽으로 밀려 나가고, 밑 화면은 왼쪽에서 따라 들어오며 검은 막이 걷힌다.
 * 2) 아래로 밀기 'push-down' — QR·연락처·카카오톡 ID·검색·설정·프로필 묶음 화면에서 뒤로. 화면 전체가 70 아래로 밀린 뒤 다음 화면이 나오고,
 *    그 화면이 11 위에서 내려와 자리 잡는다.
 * 3) 올라오기 'rise' — 방 → 친구 프로필, 내 프로필 → 프로필 편집, 프로필 → 사진 크게, 더보기 → 설정. 새 화면이 진해지며 아래에서 올라온다.
 * 4) 옅어지며 나타남 'fade' — 친구 탭 → 검색, 친구 탭 → 내 프로필. 새 화면이 제자리에서 진해진다.
 * 5) 천천히 겹쳐 바뀜 'fade-back' — 송금 금액에서 뒤로(친구 프로필이 약 0.2초에 걸쳐 진해짐).
 * 6) 서랍 열기 'drawer-in' — 방 → 채팅방 서랍. 서랍이 오른쪽에서 곧게 밀려 들어온다. 방은 그대로.
 * 7) 서랍 닫기 'drawer-out' — 서랍에서 뒤로. 서랍이 오른쪽으로 곧게 밀려 나간다. 방은 그대로.
 * 그 밖(방·QR·연락처·오픈채팅방 열기, 채팅 탭 → 검색, 프로필 → 송금, 하단 탭, 칩, 시트)은 움직임 없이 바로 바뀐다
 * (기준도 한 프레임 사이에 바뀜 — 각 화면 명세 3절·5절).
 */

/** 60Hz 한 프레임(ms) */
export const FRAME_MS = 1000 / 60

/** 시각(ms)과 값. 값의 단위는 x·y 는 u, opacity 는 0~1 */
export type Point = readonly [ms: number, value: number]
/** 한 값의 시간표. 처음 점이 0ms, 사이는 직선. 끝난 뒤에는 끝 값에 머문다 */
export type Track = readonly Point[]

/** 프레임마다 잰 값 → 시간표(k 번째 값 = k × FRAME_MS) */
function perFrame(values: readonly number[]): Track {
  return values.map((v, k) => [k * FRAME_MS, v] as const)
}

/** 한 층(화면 하나 또는 검은 막)이 움직이는 값. 한 층에 x 와 y 를 함께 주지 않는다 */
export type LayerMotion = { x?: Track; y?: Track; opacity?: Track }

export type MotionKind = 'room-exit' | 'push-down' | 'rise' | 'fade' | 'fade-back' | 'drawer-in' | 'drawer-out'

export type RouteMotion = {
  kind: MotionKind
  /** 빠지는(앞) 화면 */
  leaving?: LayerMotion
  /** 들어오는(새) 화면 */
  entering?: LayerMotion
  /** 밑 화면을 덮는 검은 막의 불투명도(방 나가기만) */
  dim?: Track
  /** 새 화면이 앞 화면 위에 놓이는가(올라오기·옅어지기·서랍 열기). 아니면 앞 화면이 위(밀려 나감) */
  enteringOnTop: boolean
  /** 앞 화면이 다 빠질 때까지 새 화면을 숨겨 두는가(아래로 밀기: 밀리는 동안 다음 화면은 안 보이고 드러난 윗부분은 흰 바탕) */
  hidesEntering: boolean
  /** 숨겨 둔 새 화면이 보인 순간부터의 세로 자리(아래로 밀기의 "자리 잡기") */
  settle?: Track
}

/** 화면 폭(u) */
const FRAME_WIDTH = 720

/*
 * 1) 방 나가기. 방 왼쪽 가장자리(u), 프레임마다:
 *    video3 k110→k112(← 로 채팅 탭에) f4365 0 · f4366 296 · f4367 475 · f4368 541 · f4369 598 · f4370 640 · f4371 673 · f4372 697 · f4373 713 · f4374 사라짐,
 *    video3 k103(밀어서 뒤로) f4100 0 · f4101 296 · f4102 391 · f4103 391(같은 프레임) · f4104 541,
 *    video1 71.870 0 · 71.886 296 · 71.905 390.5 · (녹화 멈춤) · 72.019 471 · 72.034 사라짐.
 *    세 번 모두 296 · 391 · 475 · 541 … 의 같은 줄에서 프레임이 하나씩 빠진 꼴이다 → 합친 표 10프레임(약 0.17초).
 *    (전에는 video1 의 앞 두 점에 곡선을 맞춰 0.2초로 정했다. video3 이 뒤쪽 점을 채워 더 짧은 것을 확인함 — 요청 video3-room 1 "스와이프 뒤로가 더 빠름")
 *    밑 화면 x = −0.25 × (720 − 방 가장자리)(video1 하단 탭 채팅 아이콘 묶음 왼쪽 끝 94 → 118 → 138 → 200, 비 0.248~0.25),
 *    검은 막 = 0.18 × (방이 아직 덮고 있는 비율)(video1 흰 면 #e2e2e2 · #e8e8e8 · #eeeeee → #fdfdfd, 비 0.171~0.182).
 */
const ROOM_EXIT_EDGE = [0, 296, 391, 475, 541, 598, 640, 673, 697, 713, 720] as const

export const ROOM_EXIT = {
  /** 방 왼쪽 가장자리(u) */
  edge: perFrame(ROOM_EXIT_EDGE),
  /** 밑 화면이 처음에 왼쪽으로 밀려 있는 비율(화면 폭의 0.25 = 180u) */
  parallax: 0.25,
  /** 밑 화면을 덮는 검은 막의 처음 불투명도 */
  dim: 0.18,
}

/*
 * 2) 아래로 밀기. 앞 화면의 세로 자리(+는 아래), 프레임마다:
 *    video1 1:1채팅 68.142 0 · +1 · +5 · +15 · +30 · +47 · +61 · +70 → 다음 화면(연락처 ← · QR 뒤로도 같은 꼴),
 *    video3 설정 ← f3283 +1 · +5 · +15 · +31 · +61 · +70, 사진 크게 ← f3966 +1 · +5 · +15 · +46 · +60 · +70,
 *    카카오톡 ID ← f0552 +1 · +5.25 · +30.25 · +47.25 · +70, 검색 f0238 +1 · +14.25 · +30.25 · +60 · +70, 프로필 편집 완료 f0819 +1 · +14.25 · +29.25 · +60 · +69.75.
 *    다음 화면은 11 위에서 나타나 내려와 자리 잡는다(새로 잰 것 — 전에는 이 단계가 없었다):
 *    video3 내 프로필 ← f0868 −11.25 · −8.25 · −4.25 · −3 · −2 · −0.75 · 0, 프로필 편집 완료 f0824 −11.25 · −6.25 · −4.25 · −2 · −1.25 · 0,
 *    검색 f0243 −11 · −8.25 · −4.25 · −3 · −1 · −0.75 · 0, 카카오톡 ID f0557 −11 · −8 · −4.25 · −3 · −2 · −1 · −0.75 · 0, 설정 ← f3289 −11 · −6 · −4 · −3 · −2 · −1 · 0,
 *    video1 연락처 → 1:1채팅 68.267 −10.75 · −7.5 · −6 · −4.5 · −3 · −1.75 · −1.25 · 0, 연락처 ← 38.390 −11.25 · −6 · −4.25 · −3 · −2 · −1.25 · 0.
 *    → 합친 표 8프레임(약 0.13초). 밀리는 동안 다음 화면은 보이지 않고 드러난 윗부분은 흰 바탕이다(.app-frame).
 */
export const PUSH_DOWN = {
  /** 앞 화면의 세로 자리(u), 7프레임(약 0.12초) */
  y: perFrame([0, 1, 5, 15, 30, 47, 61, 70]),
  /** 다음 화면이 보인 뒤의 세로 자리(u) */
  settle: perFrame([-11.25, -8.25, -6.25, -4.25, -3, -2, -1.25, -0.75, 0]),
}

/*
 * 3) 올라오기. 새 화면의 세로 자리(+는 아래, 멈춘 자리 0)와 불투명도, 프레임마다(첫 값이 처음 보이는 프레임 — 그 앞 프레임에는 새 화면이 없다):
 *    더보기 → 설정 f3096 +268(머리줄로 잼, chrome) · f3097 +225 · f3098 +125 · f3099 +95.5 · +74.25 · +59.5 · +48 · +38.75 · +31.25 · +25.5 · f3106 +20.5 · f3107 +13 · +10 · +7.5 · +5.75 · +4 · +2.75 · +1.75 · +1 · +0.25 · f3116 0,
 *    방 → 친구 프로필 f1021 +268.5 · +225.25 · +171 · +125 · +95.25 · +74.25 · +59.75 · f1028 +38.75 · +31.25 · +25.75 · +20.25 · +16.25 · f1033 +10 · +7.75 · +5.75 · +4 · f1037 +1.75 · +0.25 · 0,
 *    내 프로필 → 프로필 편집 f0767 ≈+266 · ≈+223 · +168 · +124.75 · +93.75 · f0772 +59.5 · +47 · +38.75 · +31 · +25 · … · f0786 0,
 *    프로필 → 사진 크게 f3933 +222 · f3934 +124.75 · +94 · f3936 +60 · +47 · f3938 +31 · +25 · +19.75 · f3941 +12.75 · +9.75 · +7.5 · f3944 +3.75 · +2.75 · +0.75 · f3947 0.
 *    네 길이 같은 줄에서 프레임이 하나씩 빠진 꼴이다 → 합친 표 22프레임(약 0.37초).
 *    불투명도(밑 화면과 섞인 비율): 방 → 프로필 0.43 · 0.69 · 0.86 · 0.94 · 1, 편집 0.43 · 0.67 · 0.86 · 0.95 · 1, 설정 0.41 · 0.72 · (빠짐) · 1.
 *    앞 화면은 제자리에서 조금 위로 밀린다: 편집 f0767 −5.5 · −14 · (덮임) · f0770 −29 · f0771 −34, 설정 f3098 −29 · f3099 −34, 사진 f3934 −29 · f3935 −34
 *    (그 뒤는 새 화면에 덮여 안 보임 → 거기 머문다). 사진 크게 화면은 바탕이 검정이라 "프로필 위로 검은 막"처럼 보인 것이 이 진해짐이다.
 *    미확인: 처음 두 프레임(k0·k1)에는 새 화면이 아직 없는 맨 윗부분까지 새 화면 바탕색으로 옅게 덮인다(설정 흰색 0.41 · 0.72, 사진 검정 42%).
 *    시스템이 띄우는 빈 창으로 보이며 재현하지 않는다. 그동안 상태바가 검게 되는 것(설정 f3101~f3106)도 시스템 모습이다.
 */
const RISE_LEAVING_Y: Track = [
  [0, -5.5],
  [FRAME_MS, -14],
  [3 * FRAME_MS, -29],
  [4 * FRAME_MS, -34],
]

export const RISE = {
  y: perFrame([268.5, 225.25, 171, 125, 95.5, 74.25, 59.5, 48, 38.75, 31.25, 25.5, 20.5, 16.25, 13, 10, 7.5, 5.75, 4, 2.75, 1.75, 1, 0.25, 0]),
  opacity: perFrame([0.43, 0.68, 0.86, 0.945, 1]),
  /** 앞 화면의 세로 자리. 잰 프레임은 k0 · k1 · k3 · k4(k2 는 사이 직선) */
  leavingY: RISE_LEAVING_Y,
}

/*
 * 4) 옅어지며 나타남. 새 화면의 불투명도(움직임 없음), 프레임마다:
 *    친구 탭 → 검색(k000→k002, 글자 (45,196) 기준) f0089 0.41 · 0.71 · 0.87 · 0.96 · f0093 1 — 앞 프레임 f0088 은 0,
 *    친구 탭 → 내 프로필(k015→k017, (500,140)) f0680 0.40 · 0.73 · 0.88 · 0.955 · 0.985 · f0685 1 — 앞 프레임 f0679 는 0. 두 표의 평균.
 *    (검색은 그 뒤 약 1.5초 빈 화면, 내 프로필은 내용 없이 회색이었다가 f0703 에 내용 — 불러오는 중이라 재현하지 않음)
 *    채팅 탭 → 검색은 video1 에서 한 프레임에 바뀌어(그 장면이 video3 에 없음) 그대로 둔다.
 */
export const FADE = {
  opacity: perFrame([0.4, 0.72, 0.875, 0.96, 0.99, 1]),
}

/*
 * 5) 송금 금액 ← → 친구 프로필(k029→k030). 프로필 불투명도, 프레임마다:
 *    f1226 0.01 · 0.06 · 0.15 · 0.25 · 0.36 · f1231 0.50 · 0.63 · 0.75 · 0.84 · 0.93 · f1236 0.98 · f1237 1(그 사이 녹화가 0.11초 빔). 움직임 없음.
 */
export const FADE_BACK = {
  opacity: perFrame([0.01, 0.06, 0.15, 0.25, 0.36, 0.5, 0.63, 0.75, 0.84, 0.93, 0.98, 1]),
}

/*
 * 6·7) 서랍. 서랍 왼쪽 가장자리(u):
 *    열림(k106→k107) f4218 282 · f4219 201 · f4220 161 · f4221 121 · f4222 81 · f4223 41 · f4224 0 — 프레임마다 40(첫 282 는 녹화 틈, 설명 안 됨),
 *    닫힘(k109→k110) f4324 0 · f4325 41 · … · f4341 683 · f4342 사라짐 — 프레임마다 40, 17프레임.
 *    → 720 을 프레임마다 40 씩 = 18프레임(0.3초) 곧게. 방은 움직이지 않고 어두워지지도 않는다.
 */
export const DRAWER = {
  duration: 18 * FRAME_MS,
}

const DRAWER_IN: Track = [
  [0, FRAME_WIDTH],
  [DRAWER.duration, 0],
]
const DRAWER_OUT: Track = [
  [0, 0],
  [DRAWER.duration, FRAME_WIDTH],
]

const ROOM_PATH = /^\/chat\/[^/]+\/?$/
const OPEN_ROOM_PATH = /^\/open\/[^/]+\/?$/
const ROOM_MENU_PATH = /^\/chat\/[^/]+\/menu\/?$/
const PROFILE_ANY = /^\/profile\/[^/]+(\/(edit|posts|photo))?\/?$/
const PROFILE_BASE = /^\/profile\/[^/]+\/?$/
const PROFILE_PHOTO = /^\/profile\/[^/]+\/photo\/?$/
const PAY_SEND = /^\/pay\/send\/[^/]+\/?$/
const PUSH_DOWN_PATHS = /^\/(add-friend\/(qr|contact|id)|search|settings)\/?$/
/** 늘 아래로 밀기로 나가는 화면(← · 시스템 뒤로 · 연락처의 1:1채팅 = replace 뒤 push 모두) */
const PUSH_DOWN_ANY_ACTION = /^\/add-friend\/(qr|contact|id)\/?$/

const is = (path: string, ...names: string[]) => names.some((n) => path === n || path === `${n}/`)

/** 방 나가기의 세 층 */
function roomExit(): RouteMotion {
  return {
    kind: 'room-exit',
    leaving: { x: ROOM_EXIT.edge },
    entering: { x: ROOM_EXIT.edge.map(([ms, edge]) => [ms, -ROOM_EXIT.parallax * (FRAME_WIDTH - edge)] as const) },
    dim: ROOM_EXIT.edge.map(([ms, edge]) => [ms, ROOM_EXIT.dim * (1 - edge / FRAME_WIDTH)] as const),
    enteringOnTop: false,
    hidesEntering: false,
  }
}

const PUSH_DOWN_MOTION: RouteMotion = {
  kind: 'push-down',
  leaving: { y: PUSH_DOWN.y },
  enteringOnTop: false,
  hidesEntering: true,
  settle: PUSH_DOWN.settle,
}

const RISE_MOTION: RouteMotion = {
  kind: 'rise',
  leaving: { y: RISE.leavingY },
  entering: { y: RISE.y, opacity: RISE.opacity },
  enteringOnTop: true,
  hidesEntering: false,
}

const FADE_MOTION: RouteMotion = { kind: 'fade', entering: { opacity: FADE.opacity }, enteringOnTop: true, hidesEntering: false }
const FADE_BACK_MOTION: RouteMotion = { kind: 'fade-back', entering: { opacity: FADE_BACK.opacity }, enteringOnTop: true, hidesEntering: false }
const DRAWER_IN_MOTION: RouteMotion = { kind: 'drawer-in', entering: { x: DRAWER_IN }, enteringOnTop: true, hidesEntering: false }
const DRAWER_OUT_MOTION: RouteMotion = { kind: 'drawer-out', leaving: { x: DRAWER_OUT }, enteringOnTop: false, hidesEntering: false }

/**
 * from 경로의 화면이 to 경로로 바뀔 때의 움직임. 없으면 null(바로 바뀜).
 * - "뒤로"(POP · REPLACE)로 빠지는 화면의 움직임을 먼저 본다(방 나가기, 서랍 닫기, 송금에서 뒤로, 아래로 밀기).
 *   QR·연락처·카카오톡 ID 는 새로 여는(PUSH) 나감(연락처의 1:1채팅)도 아래로 밀기다(video1 68.14).
 * - 그다음 새로 여는(PUSH) 길의 움직임(서랍 열기, 올라오기, 옅어지기). 표에 없는 길은 움직임이 없다.
 * - 주소 뒤의 값(?·#)만 바뀌는 것은 화면이 바뀌는 것이 아니다(경로만 본다 — ARCHITECTURE 7절).
 */
export function motionOf(from: string, to: string, action: NavigationType | `${NavigationType}`): RouteMotion | null {
  if (from === to) return null
  const back = action !== 'PUSH'
  if (back) {
    if (ROOM_PATH.test(from) || OPEN_ROOM_PATH.test(from)) return roomExit()
    if (ROOM_MENU_PATH.test(from)) return DRAWER_OUT_MOTION
    if (PAY_SEND.test(from)) return FADE_BACK_MOTION
    if (PUSH_DOWN_PATHS.test(from) || PROFILE_ANY.test(from)) return PUSH_DOWN_MOTION
    return null
  }
  if (PUSH_DOWN_ANY_ACTION.test(from)) return PUSH_DOWN_MOTION
  if (ROOM_PATH.test(from) && ROOM_MENU_PATH.test(to)) return DRAWER_IN_MOTION
  if (ROOM_PATH.test(from) && PROFILE_BASE.test(to)) return RISE_MOTION
  if (is(from, '/profile/me') && is(to, '/profile/me/edit')) return RISE_MOTION
  if (PROFILE_BASE.test(from) && PROFILE_PHOTO.test(to)) return RISE_MOTION
  if (is(from, '/more') && is(to, '/settings')) return RISE_MOTION
  if (is(from, '/friends') && is(to, '/search', '/profile/me')) return FADE_MOTION
  return null
}

/** 시간표의 길이(ms) */
export function trackDuration(track: Track): number {
  return track[track.length - 1][0]
}

/** 시간표의 t(ms) 값(사이는 직선, 끝난 뒤는 끝 값) — 시험과 문서용. 그리기는 RouteStage 가 키프레임으로 */
export function trackAt(track: Track, t: number): number {
  if (t <= track[0][0]) return track[0][1]
  for (let i = 1; i < track.length; i++) {
    const [t1, v1] = track[i]
    if (t <= t1) {
      const [t0, v0] = track[i - 1]
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)
    }
  }
  return track[track.length - 1][1]
}

/** 움직임 전체의 길이(ms). 자리 잡기(settle)는 새 화면이 보인 뒤라 넣지 않는다 */
export function motionDuration(motion: RouteMotion): number {
  const tracks: Track[] = []
  for (const layer of [motion.leaving, motion.entering]) {
    if (!layer) continue
    for (const t of [layer.x, layer.y, layer.opacity]) if (t) tracks.push(t)
  }
  if (motion.dim) tracks.push(motion.dim)
  return Math.max(0, ...tracks.map(trackDuration))
}
