import { useSyncExternalStore } from 'react'

/**
 * 1u 가 지금 몇 CSS px 인지 알려 준다.
 *
 * CSS 에서는 1u = .app-frame 폭 ÷ 720 (index.css 의 --spacing) 이라 계산이 필요 없지만,
 * 자바스크립트에서 스크롤 양·드래그 거리·애니메이션 값을 다룰 때는 px 로 바꿔야 한다.
 *   const px = 120 * getUnitPx()      // 120u 를 px 로
 *   const unit = useUnitPx()          // 화면 폭이 바뀌면 다시 그려지는 값
 */
const FRAME_WIDTH_U = 720

function frameElement(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.app-frame')
}

/** 지금 이 순간의 1u(px). 화면 틀이 아직 없으면 창 폭으로 어림한다. */
export function getUnitPx(): number {
  const frame = frameElement()
  const width = frame?.clientWidth || window.innerWidth
  return width / FRAME_WIDTH_U
}

// 화면 틀의 폭 변화를 한 곳에서 지켜보고, 구독한 컴포넌트에 알린다.
const listeners = new Set<() => void>()
let observer: ResizeObserver | null = null
let observed: HTMLElement | null = null

function ensureObserver() {
  const frame = frameElement()
  if (frame && frame !== observed) {
    observer?.disconnect()
    observer = new ResizeObserver(() => listeners.forEach((fn) => fn()))
    observer.observe(frame)
    observed = frame
  }
}

function subscribe(onChange: () => void) {
  listeners.add(onChange)
  ensureObserver()
  window.addEventListener('resize', onChange)
  return () => {
    listeners.delete(onChange)
    window.removeEventListener('resize', onChange)
  }
}

/** 1u(px). 화면 틀의 폭이 바뀌면 컴포넌트를 다시 그린다. */
export function useUnitPx(): number {
  return useSyncExternalStore(subscribe, getUnitPx, getUnitPx)
}
