import type { CapacitorConfig } from '@capacitor/cli'

/*
 * Capacitor(안드로이드 앱 묶음) 설정. 웹 앱을 빌드한 결과(dist)를 앱 안에 넣는다.
 * - appId·appName 은 임시 값이다(스토어에 올릴 때가 아니면 바꾸지 않아도 된다).
 *   폰에 보이는 앱 이름·아이콘은 여기가 아니라 branding/ 폴더에서 바꾼다(npm run brand, branding/README.md).
 * - 시스템 영역(상태바·제스처 바)은 Capacitor 8 의 기본 처리를 따른다(SystemBars insetsHandling 'css'):
 *   오래된 웹뷰(Chromium 140 미만)는 웹뷰 자체에 여백을 두고 env(safe-area-inset-*) 가 0 이며,
 *   새 웹뷰는 화면 끝까지 그리고 env(safe-area-inset-*) 에 실제 값이 들어온다. 앱은 index.css 에서 env() 를 읽으니 둘 다 맞다.
 *   실제 기기에서 위·아래가 어떻게 보이는지는 미확인(docs/STATUS.md).
 */
/*
 * 시작 화면(2026-12-15 "노란 거 까만 거 두 번 뜨는 건 뭐냐"): 켤 때 시스템 시작 화면(노란 아이콘) → 빈 검은 창 → 앱 안 시작 화면(#111111 + 흰 TALK)
 * 세 번 바뀌어 보였다. 이제 시스템 시작 화면을 앱 안 시작 화면과 같은 그림으로 만들고(scripts/apply-branding.mjs 3절),
 * 웹 화면이 그 그림을 그릴 때까지 붙잡아 두었다가(launchAutoHide false) 바로 걷는다(src/app/native.ts hideNativeSplash) → 한 장으로 보인다.
 * backgroundColor: 웹뷰가 그리기 전의 창 바탕도 시작 화면과 같은 색(2026-12-21 부터 #fae100)(빈 검은 창이 다른 색으로 끼지 않게).
 */
const config: CapacitorConfig = {
  appId: 'app.talkclone.demo',
  appName: 'Talk Clone',
  webDir: 'dist',
  backgroundColor: '#fae100',
  plugins: {
    SplashScreen: {
      launchAutoHide: false,
      launchFadeOutDuration: 0,
      backgroundColor: '#fae100',
      showSpinner: false,
      androidScaleType: 'CENTER',
    },
  },
}

export default config
