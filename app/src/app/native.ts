import { Capacitor } from '@capacitor/core'

/*
 * 안드로이드 앱(Capacitor)으로 실행될 때만 하는 설정. 브라우저(개발 서버·배포 웹)에서는 아무것도 하지 않는다.
 *
 * 시스템 뒤로 가기: 앱 안에서 갈 곳이 있으면(history 가 남아 있으면) 한 칸 뒤로, 첫 화면이면 앱을 끝낸다.
 * (@capacitor/app 의 리스너가 없으면 첫 화면에서는 아무 일도 일어나지 않는다 — docs/PLATFORM.md 질문 2)
 */
export function setupNative() {
  if (!Capacitor.isNativePlatform()) return
  void import('@capacitor/app').then(({ App }) => {
    void App.addListener('backButton', ({ canGoBack }) => {
      if (canGoBack) window.history.back()
      else void App.exitApp()
    })
  })
}
