/**
 * 앱 전체의 '지금'(가상 시계). docs/EDITING.md 2.1절.
 *
 * 왜 있나: 편집 모드에서 "어제 밤 9시에 주고받은 대화"를 꾸미려면 앱이 생각하는 '지금'을 바꿀 수 있어야 한다.
 * 그래서 화면·데이터는 Date.now() 를 직접 부르지 않고 이 모듈의 now() 를 쓴다. 이 파일만 진짜 시계(Date.now)를 읽는다.
 *
 * 상태는 셋이다.
 *  - real   : 실제 시각 그대로
 *  - shift  : 실제 시각 + offsetMs. 원하는 시각에서 시작해 실제처럼 흐른다(쓰기만 해도 자연스러운 시각이 찍힌다)
 *  - frozen : 그 시각에 멈춤
 *
 * 저장소에 기대지 않는 순수 모듈이다(상태 + 구독). 상태를 저장하고 다시 여는 일은 data/settings.ts 가 구독해서 한다.
 * 캡처 도구는 브라우저의 Date.now 를 2026-12-09 19:08 에 고정하므로, 상태가 real 이면 now() 도 그 시각이다.
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'

export type ClockState =
  | { mode: 'real' } // 실제 시각
  | { mode: 'shift'; offsetMs: number } // 실제 시각 + offsetMs (흐른다)
  | { mode: 'frozen'; at: number } // 그 시각에 멈춤

/** useNow 가 기본으로 다시 그리는 간격. 표기의 가장 작은 단위가 '분'이라 30초면 늦어도 반 분 안에 바뀐다 */
export const NOW_TICK_MS = 30_000

const REAL: ClockState = { mode: 'real' }

let state: ClockState = REAL
const listeners = new Set<() => void>()

/** 그 상태에서의 '지금' */
function nowIn(s: ClockState): number {
  switch (s.mode) {
    case 'real':
      return Date.now()
    case 'shift':
      return Date.now() + s.offsetMs
    case 'frozen':
      return s.at
  }
}

/** 앱 전체의 '지금'(밀리초). 화면·데이터 모두 Date.now() 대신 이것을 쓴다 */
export function now(): number {
  return nowIn(state)
}

export function getClockState(): ClockState {
  return state
}

/** 시계 상태가 바뀔 때마다 부른다. 돌려받은 함수를 부르면 그만 듣는다 */
export function subscribeClock(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

function sameState(a: ClockState, b: ClockState): boolean {
  if (a.mode === 'real' || b.mode === 'real') return a.mode === b.mode
  if (a.mode === 'shift' && b.mode === 'shift') return a.offsetMs === b.offsetMs
  if (a.mode === 'frozen' && b.mode === 'frozen') return a.at === b.at
  return false
}

/** 저장소나 백업에서 읽은 값이 시계 상태 모양인지(모양이 틀린 값으로 시계를 망가뜨리지 않으려고) */
export function isClockState(value: unknown): value is ClockState {
  if (typeof value !== 'object' || value === null || !('mode' in value)) return false
  if (value.mode === 'real') return true
  if (value.mode === 'shift') return 'offsetMs' in value && Number.isFinite(value.offsetMs)
  if (value.mode === 'frozen') return 'at' in value && Number.isFinite(value.at)
  return false
}

/**
 * 시계 상태를 바꾼다(메모리만). 저장은 data/settings.ts 가 subscribeClock 으로 듣고 한다.
 * 같은 상태를 다시 넣으면 아무도 깨우지 않는다(저장 → 복원 → 저장이 끝없이 돌지 않게).
 */
export function setClockState(next: ClockState): void {
  if (sameState(state, next)) return
  // 받은 객체를 그대로 쓰지 않고 복사한다: 밖에서 그 객체를 고쳐도 시계가 몰래 바뀌지 않게.
  state = next.mode === 'real' ? REAL : { ...next }
  for (const listener of [...listeners]) listener()
}

/** 원하는 시각으로 맞춘다. running 이면 그 시각부터 흐르고(shift), 아니면 그 시각에 멈춘다(frozen) */
export function setClockTo(ts: number, running: boolean): void {
  setClockState(running ? { mode: 'shift', offsetMs: ts - Date.now() } : { mode: 'frozen', at: ts })
}

/**
 * +1분·+10분·+1시간·+1일 같은 건너뛰기(음수면 뒤로).
 * frozen 은 멈춘 시각을, shift 는 어긋남을 옮긴다. real 에서 건너뛰면 그만큼 어긋난 채 흐르는 shift 가 된다.
 */
export function bumpClock(ms: number): void {
  if (state.mode === 'frozen') setClockState({ mode: 'frozen', at: state.at + ms })
  else setClockState({ mode: 'shift', offsetMs: (state.mode === 'shift' ? state.offsetMs : 0) + ms })
}

/** 시계 상태를 읽는 훅. 상태가 바뀌면 다시 그린다(시계 칩·편집 메뉴의 "흐름/멈춤" 표시용) */
export function useClockState(): ClockState {
  return useSyncExternalStore(subscribeClock, getClockState)
}

/**
 * '지금'을 읽는 훅. 시각 표기("오후 2:03", "어제")를 그리는 부품이 쓴다.
 * tickMs(기본 30초)마다, 그리고 시계 상태가 바뀌면 바로 다시 그린다. 돌려주는 값은 그 그림을 그릴 때의 now() 다.
 */
export function useNow(tickMs: number = NOW_TICK_MS): number {
  // 상태를 읽어 두면 setClockState 때 이 부품이 다시 그려진다.
  const clock = useClockState()
  const [, setTick] = useState(0)
  useEffect(() => {
    const id = window.setInterval(() => setTick((n) => n + 1), tickMs)
    return () => window.clearInterval(id)
  }, [tickMs])
  return nowIn(clock)
}

/**
 * '지금'에서 뽑은 값(오늘 날짜 'MM-DD' 등)을 읽는 훅. 시계 상태가 바뀌거나 tickMs 가 지날 때마다 pick(now()) 를 다시 계산하고,
 * **값이 달라졌을 때만** 다시 그린다. 그래서 큰 부품(친구 탭 전체)이 '오늘'에 기대도 30초마다 다시 그려지지 않는다.
 * pick 은 문자열·숫자·참거짓을 돌려줘야 한다(같은 값이면 === 로 같아야 "안 바뀜"을 안다).
 */
export function useNowPick<T extends string | number | boolean>(pick: (now: number) => T, tickMs: number = NOW_TICK_MS): T {
  // useSyncExternalStore 는 subscribe 가 바뀔 때마다 다시 구독하므로 tickMs 가 같으면 같은 함수를 준다.
  const subscribe = useCallback(
    (onChange: () => void) => {
      const id = window.setInterval(onChange, tickMs)
      const unsubscribe = subscribeClock(onChange)
      return () => {
        window.clearInterval(id)
        unsubscribe()
      }
    },
    [tickMs],
  )
  return useSyncExternalStore(subscribe, () => pick(now()))
}
