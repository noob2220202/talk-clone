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
const config: CapacitorConfig = {
  appId: 'app.talkclone.demo',
  appName: 'Talk Clone',
  webDir: 'dist',
}

export default config
