import { Capacitor } from '@capacitor/core'

/*
 * 안드로이드 앱(Capacitor)으로 실행될 때만 하는 설정. 브라우저(개발 서버·배포 웹)에서는 아무것도 하지 않는다.
 *
 * 시스템 뒤로 가기: 앱 안에서 갈 곳이 있으면(history 가 남아 있으면) 한 칸 뒤로, 첫 화면이면 앱을 끝낸다.
 * (@capacitor/app 의 리스너가 없으면 첫 화면에서는 아무 일도 일어나지 않는다 — docs/PLATFORM.md 질문 2)
 */
export function setupNative() {
  if (!Capacitor.isNativePlatform()) return
  // 시작 화면 주소(/)가 아니면 앱 안 시작 화면이 없으므로 첫 그림이 그려지면 바로 걷는다. 혹시 못 걷어도 3초 뒤에는 걷는다
  if (window.location.pathname !== '/') hideNativeSplash()
  window.setTimeout(hideNativeSplash, 3000)
  void import('@capacitor/app').then(({ App }) => {
    void App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) window.history.back()
      else void App.exitApp()
    })
  })
}

let splashHidden = false

/**
 * 시스템 시작 화면(@capacitor/splash-screen, capacitor.config.ts)을 걷는다. 앱 안 시작 화면(SplashPage)이 로고를 그린 뒤 부른다.
 * 두 장은 같은 그림이라(#111111 + 흰 TALK, 같은 자리) 걷혀도 바뀌는 것이 보이지 않는다. 브라우저에서는 아무것도 하지 않는다.
 */
export function hideNativeSplash(): void {
  if (splashHidden || !Capacitor.isNativePlatform()) return
  splashHidden = true
  // 화면에 실제로 그려진 다음(두 번째 프레임)에 걷는다
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      void import('@capacitor/splash-screen').then(({ SplashScreen }) => SplashScreen.hide({ fadeOutDuration: 0 }))
    }),
  )
}
