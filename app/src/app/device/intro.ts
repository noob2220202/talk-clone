import { create } from 'zustand'

/*
 * 녹화 인트로(웹 전용, 2026-12-23 사용자 요청): 녹화를 시작하면 카톡 화면 틀 안에서 먼저
 * "홈 화면 → 카톡 아이콘 누름" 영상(public/intro/home-intro.mp4)이 나오고, 끝나면 앱 창이 아이콘 자리에서 커지며 지금 화면이 열린다.
 *
 * 영상: 사용자가 준 아이폰 화면 녹화(VID_20261223_112101_455, 384x848 30fps)의 0~4.0초(아이콘을 누르고 뗀 뒤, 앱이 열리기 직전까지).
 *   열린 뒤 장면(실제 채팅 목록)은 쓰지 않는다. 영상의 상태바(시각·녹화 점·다이내믹 아일랜드·배터리)는 지워 바탕만 남겼다 →
 *   그 위에 이 앱의 상태바(DeviceChrome — 같은 시각·배터리)가 흰 글자로 그려져, 인트로와 앱의 상태바가 하나로 이어진다.
 *   원본 화질이 낮아(폭 384) 2배로 키워 넣었다(1.17MB). 소리는 뺐다.
 * 열림: 원본 4.00~4.27초. 뒤 홈 화면이 흐려지고, 아이콘 자리(영상 x 297.5..360, y 475.5..539.5 / 384x848)에서
 *   둥근 앱 창이 화면 전체로 커진다(원본은 프레임이 성겨 곡선은 미확인 — iOS 처럼 빠르게 시작해 천천히 멈추는 곡선, 0.42초).
 */

export const INTRO_SRC = '/intro/home-intro.mp4'
/** 원본 영상 크기와 카톡 아이콘 자리(영상 화소) */
export const INTRO_VIDEO = { w: 384, h: 848 }
export const INTRO_ICON = { x: 297.5, y: 475.5, size: 63, radius: 14 }
export const INTRO_ZOOM_MS = 420

export type IntroPhase = 'off' | 'ready' | 'video' | 'zoom'

export const useIntro = create<{ phase: IntroPhase }>(() => ({ phase: 'off' }))

let readyResolve: (() => void) | null = null

/** 인트로 층을 깔고(첫 장면에서 멈춤) 영상이 그릴 준비가 될 때까지 기다린다. 녹화는 그 뒤에 시작해야 첫 장면부터 찍힌다 */
export function prepareIntro(): Promise<void> {
  return new Promise((resolve) => {
    let done = false
    const finish = () => {
      if (done) return
      done = true
      readyResolve = null
      resolve()
    }
    readyResolve = finish
    useIntro.setState({ phase: 'ready' })
    // 영상을 못 읽어도 녹화는 막지 않는다
    window.setTimeout(finish, 3000)
  })
}

/** IntroLayer 가 영상 첫 장면을 그렸을 때 부른다 */
export function introReady(): void {
  readyResolve?.()
}

export function playIntro(): void {
  if (useIntro.getState().phase === 'ready') useIntro.setState({ phase: 'video' })
}

export function cancelIntro(): void {
  readyResolve?.()
  useIntro.setState({ phase: 'off' })
}
