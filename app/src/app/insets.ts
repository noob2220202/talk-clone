/**
 * 실행 환경에 맞춰 화면 틀을 설정한다.
 *
 * 1) 시스템 영역 높이를 CSS 변수로 내려 준다. (위: 상태바, 아래: 제스처 바, keyboard: 시스템 키보드)
 *    - 기본값은 index.css 의 `env(safe-area-inset-*)` 이다(실제 기기).
 *    - 캡처 도구가 `window.__DEVICE_INSETS__` 를 주입했거나 주소에 `?insets=위,아래[,키보드]` 가 있으면 그 값(px)으로 덮어쓴다.
 * 2) 그렇게 "기기 흉내" 상태일 때는 화면 틀의 최대 폭 제한을 풀어, 창 폭 전체를 앱 화면으로 쓴다.
 *    예) 폭 720px 창에서 http://127.0.0.1:5173/friends?insets=48,28 → 기준 스크린샷과 같은 배율(1u = 1px)
 *
 * 키보드: 실제 기기에서는 키보드가 올라오면 웹뷰 높이가 줄어든다. 브라우저에서는 그만큼 화면 틀의 높이를 줄여 흉내 낸다.
 */
export function applyDeviceInsets() {
  const fromQuery = new URLSearchParams(window.location.search).get('insets')
  const parts = fromQuery?.split(',').map((v) => Number(v) || 0)
  const forced = window.__DEVICE_INSETS__ ?? (parts ? { top: parts[0] ?? 0, bottom: parts[1] ?? 0, keyboard: parts[2] ?? 0 } : undefined)
  if (!forced) return
  const root = document.documentElement
  root.style.setProperty('--inset-top', `${forced.top}px`)
  root.style.setProperty('--inset-bottom', `${forced.bottom}px`)
  root.style.setProperty('--inset-keyboard', `${forced.keyboard ?? 0}px`)
  root.style.setProperty('--frame-max-width', 'none')
}
