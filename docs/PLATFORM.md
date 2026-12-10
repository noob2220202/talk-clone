# 플랫폼 조사 — 시스템 영역 높이, Capacitor APK, 웹뷰 지원 범위

조사일 2026-12-09. 모든 사실에는 출처 주소를 붙였다. 출처를 찾지 못한 것은 "미확인"이다.
"재 본 값"(u)은 작업 지시에 적힌 측정값을 그대로 썼다. 이 문서에서 새로 잰 값은 없다.

---

## 질문 1. 기준 화면을 찍은 폰의 시스템 영역 높이

### 결론

- **상태바 48u 는 근거가 있다.** AOSP 의 상태바 기본 높이 24dp 와 제스처 손잡이(108dp x 4dp)를 함께 놓고 보면, 기준 화면에서는 **1dp = 2u** 로 맞는다. 그러면 24dp = 48u 가 된다. 다만 기기가 삼성인지, 펀치홀 때문에 상태바가 더 높아지는지는 확인하지 못했다.
- **아래 시스템 영역 28u 는 플랫폼 근거가 없다.** AOSP 의 제스처 내비게이션 높이는 24dp(= 48u)다. 삼성 One UI 의 값은 웹에서 찾지 못했다(미확인). 28u 는 "하단 탭 아이콘이 남는 칸의 한가운데에 놓인다"는 계산과는 맞는다(아래 계산 4). 그러나 이것은 화면에서 거꾸로 끌어낸 값이지 플랫폼 수치는 아니다.
- 확정하려면 폰에서 직접 재야 한다(아래 "무엇을 알면 확정되는지").

### 근거 (출처와 인용 요지)

**AOSP 상태바**

- `core/res/res/values/dimens.xml` 에 `status_bar_height_default` = **24dp**, `status_bar_height_portrait` = **24dp** 가 있다. 주석은 "Do not read this dimen directly. Use SystemBarUtils#getStatusBarHeight" 이다.
  https://raw.githubusercontent.com/aosp-mirror/platform_frameworks_base/main/core/res/res/values/dimens.xml
- `SystemBarUtils.getStatusBarHeight()` 의 계산은 `Math.max(safeInsetTop, defaultSize + waterfallInsetTop)` 이다. 즉 **max(화면 구멍(cutout)의 위쪽 안전 영역, 24dp + 곡면 가장자리 위쪽)** 이다. 펀치홀이 큰 기기에서는 24dp 보다 커질 수 있다.
  https://raw.githubusercontent.com/aosp-mirror/platform_frameworks_base/main/core/java/com/android/internal/policy/SystemBarUtils.java

**AOSP 아래 내비게이션 영역**

- 기본값(3버튼): `navigation_bar_height` = **48dp** (같은 core dimens.xml).
- 제스처 내비게이션 오버레이 `NavigationBarModeGesturalOverlay/res/values/dimens.xml`:
  - `navigation_bar_height` = **24dp** (앱에 알려 주는 높이 = 인셋)
  - `navigation_bar_frame_height` = **48dp** (SystemUI 의 내비게이션 바 창 높이)
  - `navigation_bar_gesture_height` = **32dp** (아래에서 시작하는 제스처를 받는 영역)
  https://raw.githubusercontent.com/aosp-mirror/platform_frameworks_base/main/packages/overlays/NavigationBarModeGesturalOverlay/res/values/dimens.xml
- core dimens.xml 의 주석: navigation_bar_frame_height 는 "다른 창들이 몸을 줄이는 기준인 navigation_bar_height 와 다르다".
- 참고(공식 아님): MIT App Inventor 포럼 글은 "Android 12 전에는 48dp, 12 이후에는 24dp" 라고 적었고, 같은 글에서 Pixel 버전마다 다르다고도 했다. https://community.appinventor.mit.edu/t/nav-bar-height-without-extensions/174318

**AOSP 제스처 손잡이**

- `packages/SystemUI/res/values/dimens.xml` (주석 "dimensions for the navigation bar handle"):
  - `navigation_home_handle_width` = **108dp**
  - `navigation_handle_radius` = **2dp**
  - `navigation_handle_bottom` = **10dp**
  https://raw.githubusercontent.com/aosp-mirror/platform_frameworks_base/main/packages/SystemUI/res/values/dimens.xml
- `NavigationHandle.java` 의 `onDraw`: `height = mRadius * 2 + additionalHeight`, `y = navHeight - mBottom - height + …`. 즉 두께 = 반지름 x 2 = **4dp**. 손잡이 아래 끝은 내비게이션 바 창 아래 끝에서 10dp 위에 있다.
  https://raw.githubusercontent.com/aosp-mirror/platform_frameworks_base/main/packages/SystemUI/src/com/android/systemui/navigationbar/gestural/NavigationHandle.java
- 이 값들은 버전마다 바뀌었다. AOSP 포크(e/OS)의 커밋들에는 radius 1dp→2dp, bottom 6dp→8dp, 손잡이 폭 72dp·108dp·180dp·280dp 등이 보인다. 어느 커밋이 어느 Android 버전인지는 확인하지 않았다.
  https://gitlab.e.foundation/e/os/android_frameworks_base/-/commit/72caa8e573a166cadc36bdfd93dcd1e1a5a6b976 ,
  https://gitlab.e.foundation/e/os/android_frameworks_base/-/commit/8307a08c3d54bb5fbe080a0220a5980371b200d5

**삼성 One UI**

- 상태바 높이, 제스처 인셋 높이, 손잡이 크기의 dp 값을 밝힌 공식 문서는 **찾지 못했다(미확인)**.
- 사용자 글: One UI 6.1.1 부터 adb 설정 `bottom_gesture_inset_scale` 로 제스처 영역 높이를 바꿀 수 없게 되었다고 한다. 삼성 지원 페이지는 Galaxy S24 의 One UI 6.1.1 부터 스와이프 제스처의 감도 설정이 바뀌었다고 한다.
  https://us.community.samsung.com/t5/Galaxy-S24/OneUI-6-1-1-support-for-bottom-gesture-inset-scale/m-p/3018581
- 삼성의 Good Lock NavStar 모듈로 손잡이 폭이나 높이를 바꿀 수 있다고 한다(사용자 설정에 따라 손잡이 모양이 다를 수 있다는 뜻).
  https://sammobile.com/news/samsung-navstar-update-adds-navigation-bar-size-options
- 화면 확대/축소 설정을 바꾸면 dp 와 밀도 배율이 바뀐다(삼성 커뮤니티).
  https://r2.community.samsung.com/t5/Galaxy-S/Display-DPI-Minimum-Width-automatically-increases-and-decreases/td-p/20637747
- **1080x2400 삼성 기기의 기본 밀도 값은 미확인이다.** 공식 출처가 없었다. 커뮤니티의 "450 이나 420 으로 바꿔 보라"는 말은 기본값의 근거가 아니다. 기본값은 기기에서 `adb shell wm density` 로 본다("Physical density" 가 기본값, "Override density" 는 바꾼 값). 출처: https://macmyths.com/how-to-check-android-screen-size-with-adb-resolution-dpi-overrides-and-limits/

**Android 15 이후 앱 화면**

- targetSdk 35 이상 앱은 Android 15 기기에서 edge-to-edge 가 강제된다. 제스처 손잡이 영역은 기본으로 투명하다. 앱이 인셋을 적용하지 않으면 내용이 상태바와 내비게이션 바 밑에 그려진다.
  https://developer.android.com/about/versions/15/behavior-changes-15
  → 기준 화면에서 하단 탭 배경이 맨 아래(1600)까지 이어지는 것과 맞는다. 그래서 스크린샷만으로는 아래 인셋의 높이를 잴 수 없다.

### 측정값과 맞춰 본 계산

배율 r = (u / dp) 로 둔다. 실제 기기 픽셀은 몰라도 r 만 알면 된다.
CSS px 는 dp 와 같으므로 앱 코드에서는 `1u = 화면 폭 ÷ 720` 이면 충분하다. r 은 캡처 도구의 흉내 값을 정할 때만 필요하다.

1. **손잡이 폭**: 216u ÷ 108dp = **r 2.0**
2. **손잡이 두께**: 8u ÷ 4dp = **r 2.0** (잉크 y 1582~1589 는 8줄이다. JPEG 번짐으로 ±1u)
   - 두 값이 같은 r 을 준다. 기준 화면의 손잡이가 AOSP 의 108dp x 4dp 손잡이라면 **r = 2.0** 이다.
   - 1u = 1.5 실제 픽셀(1080 폭 기기)이라면 1dp = 3.0px → 밀도 480dpi(배율 3.0)다. 이때 폭 1080px = 360dp 다.
   - 만약 기기가 실제로 720 폭(HD+)이면 1u = 1px → 1dp = 2px → 320dpi 다. 어느 쪽이든 r 은 2.0 이라 결과는 같다.
3. **손잡이 아래 간격**: 재 본 값은 10.5u = 5.25dp(r 2.0)다. AOSP 의 10dp(= 20u)와 **맞지 않는다.** 따라서 이 폰의 손잡이는 AOSP 그대로가 아니다(제조사가 바꿨을 수 있다). 그러면 108dp 와 맞은 것도 우연일 수 있다. **r 2.0 은 "가장 그럴듯한 값"이지 확정이 아니다.**
4. **상태바**: AOSP 기본 24dp x r 2.0 = **48u**. 상태바 잉크(시계·아이콘)는 y 15~37, 중심 26 이고, 0~48 칸의 가운데는 24 다. 앱 상단바 아이콘 중심 104 - 48 = 56u(= 28dp, r 2.0)인데, 이것은 높이 112u(= 56dp) 상단바의 한가운데다. 단, 상단바 높이 56dp 는 이 앱의 값이지 플랫폼 근거가 아니다. 위쪽 흰 그라데이션이 0~52 를 덮는 것도 상태바 48u 와 크게 어긋나지 않는다.
   - 펀치홀 때문에 `safeInsetTop` 이 24dp 보다 크면 상태바도 그만큼 높아진다. 이 기기의 펀치홀 인셋은 미확인이다.
5. **아래 인셋**:
   - AOSP 제스처 모드 24dp x r 2.0 = **48u**. 이 경우 탭이 쓸 수 있는 칸은 1467~1552(85u)이고 가운데는 1509.5 다. 잰 아이콘 중심 1519 보다 9.5u 아래에 있다.
   - 작업 가설 **28u**(= 14dp, r 2.0)이면 칸은 1467~1572(105u), 가운데는 **1519.5** 로 잰 값과 맞는다. 하지만 이것은 "아이콘이 칸 가운데에 있을 것"이라는 가정에서 나온 값이다. 삼성 값이 14dp 라는 출처는 없다.
6. **다른 배율 가능성(참고)**: 폭 384dp(r 1.875, 1080px 기기면 450dpi)라면 프로필 90u = 48dp, 여백 30u = 16dp 처럼 딱 떨어지는 수가 나온다. 그러나 손잡이는 115.2dp x 4.3dp, 상태바 48u 는 25.6dp 가 되어 플랫폼 값과 맞지 않는다. "딱 떨어진다"는 것은 근거가 아니므로 기록만 해 둔다.

**가장 근거 있는 값**: 상태바 **48u**(AOSP 24dp, r 2.0). 아래 인셋은 **미확정**이다. 플랫폼 근거로는 48u(AOSP), 화면 배치 근거로는 28u. 캡처 도구는 지금 가설 28u 를 그대로 두어도 기준 화면과 겹쳐 보는 데에는 지장이 없다(하단 탭 배경이 맨 아래까지 이어지므로). 정확히는 아래 방법으로 확정한다.

### 우리 프로젝트에 적용할 것

- APK 에서는 앱이 `env(safe-area-inset-top/bottom)` 값을 그대로 쓰므로(`app/src/index.css`), 실제 기기에서는 이 숫자를 몰라도 맞게 그려진다. 숫자는 **캡처 도구의 흉내 값**(`tools/config.json` 의 insets)과 **기준 좌표 해석**에만 쓰인다.
- 하단 탭은 "탭 칸 높이 + `--inset-bottom`" 구조여야 한다. 그래야 기기마다 인셋이 달라도 아이콘이 칸 가운데에 온다. 탭 칸 높이는 1600 - 1467 - (아래 인셋) 이므로 아래 인셋이 확정되기 전에는 105u(28u 가설) 또는 85u(48u 가설)가 된다.

### 무엇을 알면 확정되는지

1. **사용자에게 물을 것**: 폰 모델명, One UI 버전, 설정 → 디스플레이 → 화면 크기(확대/축소) 단계, 내비게이션 방식(제스처 종류, "제스처 힌트" 켜짐 여부).
2. **폰에서 확인할 것** (하나만 해도 된다):
   - APK 를 설치한 뒤 개발용 화면에서 `getComputedStyle` 으로 `env(safe-area-inset-top)`, `env(safe-area-inset-bottom)`, `window.innerWidth`(= dp 폭), `devicePixelRatio` 를 표시한다. r = 720 ÷ innerWidth, 인셋(u) = 인셋(px) x r.
   - 또는 USB 디버깅을 켜고 `adb shell wm size`, `adb shell wm density`.
   - 또는 크롬에서 `chrome://inspect` 로 APK 의 웹뷰에 붙어 같은 값을 읽는다(디버그 APK 는 웹뷰 디버깅이 켜져 있다. 아래 질문 2 참고).

### 미확인

- 삼성 One UI 의 상태바·제스처 인셋·손잡이 dp 값
- 1080x2400 삼성 기기의 기본 밀도
- 기준 화면을 찍은 기기의 모델, 화면 확대/축소 설정, 펀치홀 인셋
- AOSP 손잡이 값(108/2/10dp)이 Android 버전별로 언제 바뀌었는지

---

## 질문 2. Capacitor 로 안드로이드 APK 묶기

### 결론

- 현재 최신 주 버전은 **Capacitor 9**(npm `@capacitor/core` latest = 9.1.1)다. 요구 사항은 **Node 24 이상**, **Android Studio 2026.1.4 이상**, Android SDK API 26 이상, minSdk 26, compile/targetSdk 37, Gradle 9.8.2, AGP 9.4.1 이다.
- Capacitor 9 템플릿은 **edge-to-edge 가 켜져 있다.** 내장된 SystemBars 의 기본 `insetsHandling: 'native'` 는 웹뷰가 Chromium 140 이상이고 페이지에 `viewport-fit=cover` 가 있으면 **진짜 `env(safe-area-inset-*)` 값을 웹에 넘긴다**. 우리 `index.html` 에는 이미 `viewport-fit=cover` 가 있다.
- 키보드가 올라오면 SystemBars 가 바깥 뷰에 키보드 높이만큼 아래 padding 을 준다. 그래서 **웹뷰 자체가 줄어든다**(화면이 줄어드는 방식). `adjustNothing` 을 지정하지 않으면 기본으로 이렇게 동작한다.
- 주소(`/friends` 등)는 로컬 서버의 `html5mode`(기본 true)가 확장자 없는 경로에 `index.html` 을 돌려주므로 동작한다.
- 뒤로 가기: `@capacitor/app` 을 넣고 리스너가 없으면 웹뷰 history 를 한 칸 되돌린다. **첫 화면에서는 아무 일도 하지 않는다.** 앱을 끝내려면 리스너에서 `App.exitApp()` 을 불러야 한다.

### 근거

**버전과 요구 사항**

- 환경 설정 문서(v9): "NodeJS 24 or higher", "Capacitor 9 requires a minimum of Android Studio 2026.1.4". JDK 는 따로 설치할 필요가 없고 Android Studio 가 깐다. SDK Platform 은 API 26 이상.
  https://capacitorjs.com/docs/getting-started/environment-setup
- npm 최신 버전 9.1.1: https://registry.npmjs.org/@capacitor/core/latest
- 9.0 업그레이드 문서: Gradle wrapper 9.8.2, AGP 9.4.1, Kotlin 2.2.10(AGP 9 내장), minSdk 26, compileSdk 37, targetSdk 37. 템플릿의 `MainActivity` 가 `EdgeToEdge.enable(this)` 를 부른다. SystemBars 의 Android 기본 `insetsHandling` 이 `'css'` 에서 `'native'` 로 바뀌었고, `'native'` 는 `--safe-area-inset-*` CSS 변수를 넣지 않는다("Switch to env(safe-area-inset-*)").
  https://capacitorjs.com/docs/updating/9-0
- 템플릿 `variables.gradle`(main 브랜치): minSdk 26, compileSdk 37, targetSdk 37, `coreSplashScreenVersion = '1.2.0'`.
  https://raw.githubusercontent.com/ionic-team/capacitor/main/android-template/variables.gradle
- Android 문서(v9): "API 26+ (Android 8 or later) is supported". 웹뷰는 Chrome 60 이상이 필요하다. 설정 `android.minWebViewVersion` 의 기본값은 60(55 미만은 불가).
  https://capacitorjs.com/docs/android , https://capacitorjs.com/docs/config

**설치와 명령**

- 기존 웹앱에 추가: `npm i @capacitor/core`, `npm i -D @capacitor/cli`, `npx cap init`, `npm i @capacitor/android`, `npx cap add android`, `npx cap sync`.
  https://capacitorjs.com/docs/getting-started
- `npx cap init <appName> <appID> [--web-dir <값>]`: https://capacitorjs.com/docs/cli/commands/init
- `npx cap sync [<platform>]` 은 copy(웹 빌드를 네이티브 프로젝트로 복사)와 update(플러그인 반영)를 한다: https://capacitorjs.com/docs/cli/commands/sync
- `webDir` 문서 예시는 www/build/public 이다. Vite 의 기본 출력 폴더는 `dist` 다(`app/node_modules/vite/dist/node/cli.js` 의 `--outDir` 도움말 "default: dist" 로 확인).
- 디버그 APK: Gradle wrapper 로 `gradlew assembleDebug`. 결과는 `<module>/build/outputs/apk/` 의 `<module>-debug.apk` 이고 디버그 키로 서명되어 있다. 바로 설치하려면 `gradlew installDebug` 또는 `adb -d install <apk>`.
  https://developer.android.com/build/building-cmdline
- `npx cap build android` 는 서명된 AAB/APK(릴리스)용이다. 키스토어 옵션을 받는다. 디버그 APK 를 만든다는 말은 문서에 없다.
  https://capacitorjs.com/docs/cli/commands/build
- `npx cap run android` 는 연결된 기기나 에뮬레이터에 바로 설치·실행한다: https://capacitorjs.com/docs/android

**edge-to-edge 와 safe-area**

- Android 15(targetSdk 35+): edge-to-edge 강제. 상태바·제스처 바는 투명하다. `setStatusBarColor` 는 효과가 없다. 디스플레이 컷아웃 모드는 ALWAYS 로 취급된다.
  https://developer.android.com/about/versions/15/behavior-changes-15
- Android 16(targetSdk 36+): 빠져나가는 설정 `windowOptOutEdgeToEdgeEnforcement` 가 막혔다.
  https://developer.android.com/about/versions/16/behavior-changes-16
- 웹뷰의 인셋 지원(Android 문서 표): M136 = 전체 화면 웹뷰에서 systemBars·displayCutout 을 CSS safe-area-inset 으로 전달, M139 = 키보드(ime)로 visual viewport 를 줄임(모든 웹뷰), M144 = 전체 화면이 아니어도 전달.
  https://developer.android.com/develop/ui/views/layout/webapps/understand-window-insets
- 알려진 문제: Android 웹뷰는 `viewport-fit=contain/auto` 에서도 인셋을 0 이 아닌 값으로 넣는다는 보고(iOS 와 다름). https://github.com/NiklasMerz/edge
- Capacitor SystemBars 문서(v9): Chromium 140 미만 웹뷰에는 `env(safe-area-inset-*)` 에 올바른 값이 안 들어오는 버그가 있다.
  - `native`(기본): 140 미만이면 웹뷰를 padding 으로 감싸고 env 값은 `0px`. 140 이상이면 `viewport-fit` 을 따른다. `cover` 이면 edge-to-edge 이고 env 값이 맞다.
  - `css`: 위와 같고 `--safe-area-inset-*` 변수도 넣어 준다.
  - `disable`: 처리하지 않는다(비추천).
  - `style`: `LIGHT` = 밝은 배경 위에 어두운 글자/아이콘, `DARK` = 어두운 배경 위에 밝은 글자, `DEFAULT` = 기기 테마를 따름.
  https://capacitorjs.com/docs/apis/system-bars
- SystemBars 소스에서 확인한 것: 웹뷰 140 미만이거나 cover 가 아니면 바깥 뷰에 systemBars+displayCutout 만큼 padding 을 주고, 웹뷰에는 그 인셋을 0 으로 넘긴다. 140 이상이고 cover 이면 바깥 padding 은 위 0, 아래는 키보드가 있을 때만 키보드 높이다. 웹뷰에는 실제 인셋을 넘기고, 키보드가 있을 때 아래 인셋은 `max(0, 시스템바 아래 - 키보드 높이)` 다. `LIGHT` 는 `setAppearanceLightStatusBars(true)` 에 해당한다. 또 `css` 모드에서 넣는 변수 값도 140 미만 경로에서는 0 이다.
  https://raw.githubusercontent.com/ionic-team/capacitor/main/android/capacitor/src/main/java/com/getcapacitor/plugin/SystemBars.java

**키보드**

- SystemBars 소스: 창이 `SOFT_INPUT_ADJUST_NOTHING` 이 아니면 키보드가 보일 때 바깥 뷰의 아래 padding = 키보드 높이 → 웹뷰가 줄어든다. `adjustNothing` 이면 키보드 인셋을 웹뷰에 넘기지 않는다(주석: 웹뷰 139+ 는 받은 IME 인셋으로 visual viewport 를 줄이므로 막으려면 넘기지 않는 것뿐). (위 SystemBars.java 주소)
- 템플릿 `AndroidManifest.xml` 의 activity 에는 `windowSoftInputMode` 가 없다(`configChanges`, `launchMode="singleTask"`, 테마 `AppTheme.NoActionBarLaunch` 만 있음).
  https://raw.githubusercontent.com/ionic-team/capacitor/main/android-template/app/src/main/AndroidManifest.xml
- Android 문서: 지정이 없으면 `adjustUnspecified` 이고, 시스템이 스크롤할 수 있는 뷰가 있으면 resize 를 고른다. `adjustResize` 는 "항상 창을 줄인다". `adjustNothing` 은 앱이 인셋으로 직접 처리한다.
  https://developer.android.com/guide/topics/manifest/activity-element
- Keyboard 플러그인(v9): `resize` 설정은 **iOS 전용**이다. Android 전용인 `resizeOnFullScreen` 은 전체 화면일 때 웹뷰가 줄지 않는 버그를 피하는 설정이다.
  https://capacitorjs.com/docs/apis/keyboard

**뒤로 가기**

- App 플러그인 문서: `backButton` 리스너를 달면 기본 동작이 꺼진다. `canGoBack` 은 history 첫 항목에서 false. 앱 종료는 `App.exitApp()`. 설정 `disableBackButtonHandler`(7.1.0 부터, Android 전용), 실행 중 `toggleBackButtonHandler`.
  https://capacitorjs.com/docs/apis/app
- App 플러그인 소스(`AppPlugin.java`): `OnBackPressedDispatcher` 콜백이다. 리스너가 없으면 `if (webView.canGoBack()) webView.goBack();` 만 하고 **그 밖에는 아무것도 하지 않는다**(finish 를 부르지 않음). 리스너가 있으면 `{ canGoBack }` 을 리스너에 보내고 document 에 `backbutton` 이벤트를 쏜다.
  https://raw.githubusercontent.com/ionic-team/capacitor-plugins/main/app/android/src/main/java/com/capacitorjs/plugins/app/AppPlugin.java
- `BridgeActivity` 자체는 뒤로 가기를 다루지 않는다: https://raw.githubusercontent.com/ionic-team/capacitor/main/android/capacitor/src/main/java/com/getcapacitor/BridgeActivity.java
  → `@capacitor/app` 을 넣지 않았을 때 첫 화면에서 앱이 끝나는지(액티비티 기본 동작)는 기기에서 확인하지 않았다(미확인).
- Android 16(targetSdk 36+): 예측형 뒤로 가기가 기본이다. `onBackPressed` 가 불리지 않고 `KEYCODE_BACK` 도 오지 않는다. Capacitor App 플러그인은 `OnBackPressedDispatcher` 를 쓰므로 해당하는 API 쪽이다.
  https://developer.android.com/about/versions/16/behavior-changes-16

**세로 고정, 스플래시, 아이콘·이름**

- 세로 고정: AndroidManifest 의 activity 에 `android:screenOrientation="portrait"`(Android 문서 activity-element). 또는 `@capacitor/screen-orientation` 의 `lock({ orientation: 'portrait' })`. 둘 다 targetSdk 36+ 와 Android 16+ 의 **큰 화면(sw600dp 이상)** 에서는 무시된다. 폰은 해당하지 않는다.
  https://capacitorjs.com/docs/apis/screen-orientation , https://developer.android.com/about/versions/16/behavior-changes-16
- 스플래시: Android 12+ 는 OS 의 Splash Screen API 를 끌 수 없다. 그때는 `backgroundColor`·`androidSplashResourceName` 이 적용되지 않는다. `@capacitor/splash-screen` 의 `launchShowDuration`(기본 500ms), `launchAutoHide`(기본 true), `SplashScreen.hide()`.
  https://capacitorjs.com/docs/apis/splash-screen
- 아이콘·스플래시 그림 생성: `npm install @capacitor/assets --save-dev` 후 `assets/` 에 `icon-only.png`, `icon-foreground.png`, `icon-background.png`(1024x1024 이상), `splash.png`, `splash-dark.png`(2732x2732 이상)를 두고 `npx capacitor-assets generate --android`.
  https://capacitorjs.com/docs/guides/splash-screens-and-icons
- 앱 이름: 템플릿의 `android/app/src/main/res/values/strings.xml` 에 `app_name`, `title_activity_main` 이 있다(템플릿 값 "My App").
  https://raw.githubusercontent.com/ionic-team/capacitor/main/android-template/app/src/main/res/values/strings.xml
  `npx cap add android` 때 `appName` 으로 바뀌는지는 미확인이다. 바뀌지 않았으면 이 파일을 직접 고친다.

**주소 라우팅**

- `WebViewLocalServer.handleLocalRequest`: `path.equals("/") || (마지막 경로 조각에 "." 이 없음 && html5mode)` 이면 `index.html` 을 돌려준다.
  https://raw.githubusercontent.com/ionic-team/capacitor/main/android/capacitor/src/main/java/com/getcapacitor/WebViewLocalServer.java
- `Bridge.java` 가 `config.isHTML5Mode()` 를 넘긴다. `CapConfig.java` 에서 `html5mode` 의 기본값은 `true`(설정 키 `server.html5mode`), `hostname` 의 기본값은 `"localhost"` 다. `server.androidScheme` 의 기본값은 `https`(config 문서).
  https://raw.githubusercontent.com/ionic-team/capacitor/main/android/capacitor/src/main/java/com/getcapacitor/Bridge.java ,
  https://raw.githubusercontent.com/ionic-team/capacitor/main/android/capacitor/src/main/java/com/getcapacitor/CapConfig.java
- 앱은 `https://localhost/` 에서 시작하므로 첫 주소는 `/`(우리 시작 화면)다.
- 참고: Chrome 117 의 History API 변경으로 **사용자 정의 scheme** 을 쓰는 앱이 멈추는 문제가 있었다. 기본 `https` 를 쓰면 해당하지 않는다. https://ionic.io/blog/capacitor-android-customscheme-issue-with-chrome-117

### 우리 프로젝트에 적용할 것

- **이 PC 의 상태(이번에 확인)**: `node -v` = v22.23.5 로 Capacitor 9 요구(24 이상)보다 낮다. `ANDROID_HOME`·`JAVA_HOME` 이 없고, `adb`·`java` 도 PATH 에 없다. `%LOCALAPPDATA%/Android/Sdk` 도 없다 → **Node 24 와 Android Studio 를 설치해야 한다**(사용자 결정 사항. `npm install` 금지 규칙 때문에 의존성 추가도 요청서로).
- `capacitor.config.ts`: `webDir: 'dist'`, `plugins.SystemBars.insetsHandling` 은 기본 `native` 를 그대로 두고 `style: 'LIGHT'`(흰 화면 위 어두운 상태바 글자). 기준 화면의 상태바 글자는 어두운 색이다. 단 영상 속 어두운 화면(QR 스캔 등)에서는 `SystemBars.setStyle({ style: 'DARK' })` 로 바꿔야 하는지 화면 담당이 확인한다.
- `index.html` 의 `viewport-fit=cover` 는 **반드시 유지**한다(passthrough 조건).
- 웹뷰 140 미만 기기에서는 env 값이 0 이 되고 대신 네이티브 padding 이 생긴다. 그러면 상태바 밑으로 내용이 지나가는 표현(위쪽 흰 그라데이션)은 보이지 않지만 배치는 깨지지 않는다.
- 키보드: 기본 동작(창이 줄어듦)이면 `100dvh` 가 키보드만큼 줄어든다. 그러므로 APK 에서는 `--inset-keyboard` 를 **0 으로 둬야 한다**(이중으로 빼지 않게). 현재 `index.css` 의 `calc(100dvh - var(--inset-keyboard, 0px))` 는 기본값 0 이라 그대로 맞다. `windowSoftInputMode` 를 `adjustNothing` 으로 바꾸지 않는다.
- 키보드가 올라와 있는 동안 `env(safe-area-inset-bottom)` 은 `max(0, 아래 인셋 - 키보드)` = 0 이 된다. 입력줄 아래에 제스처 여백이 겹쳐 생기지 않는다.
- 뒤로 가기: `@capacitor/app` 을 넣고 `App.addListener('backButton', ({ canGoBack }) => canGoBack ? history.back() : App.exitApp())`. 우리 오버레이의 `useBackDismiss` 가 history 를 쓰면 이 방식과 맞물린다. 첫 화면(`/`)이 시작 화면이고 그다음 `/friends` 로 **replace** 해야 `/friends` 에서 뒤로 가기를 눌렀을 때 시작 화면으로 돌아가지 않는다(라우터 담당 확인 사항).
- 세로 고정은 manifest 의 `android:screenOrientation="portrait"` 한 줄로 충분하다(플러그인 불필요).
- 개발 중 디버그 APK 에서 `chrome://inspect` 로 웹뷰를 볼 수 있다(`webContentsDebuggingEnabled` 는 "개발 중에는 자동으로 켜진다", config 문서).

### 미확인

- `npx cap add android` 가 `appName` 을 strings.xml 에 넣는지
- `@capacitor/app` 없이 첫 화면에서 뒤로 가기를 눌렀을 때의 동작
- Capacitor 9 템플릿 `MainActivity` 의 실제 코드(업그레이드 문서의 설명만 확인)
- 필요한 JDK 버전(문서는 "Android Studio 가 깐다"고만 함)
- 사용자 폰의 시스템 웹뷰 버전(140 이상인지) — 폰의 설정 → 애플리케이션 → Android System WebView 에서 확인

---

## 질문 3. 안드로이드 시스템 웹뷰의 기능 지원 범위

### 결론

이 프로젝트가 쓰는 기능 가운데 가장 늦게 들어온 것은 `color-mix()`·`oklch()`(Tailwind 4 가 쓰는 것)로 **Chromium 111** 이다. Tailwind 4 의 공식 최소 범위도 Chrome 111, Vite 8 의 기본 빌드 대상도 chrome111 이다. 따라서 **최소 웹뷰 = 111** 이다. 다만 safe-area 가 제대로 들어오려면 **140 이상**이 필요하다(질문 2).

### 근거 (MDN browser-compat-data. webview_android 는 모두 Chrome 과 같은 값 "mirror")

| 기능 | Chrome / WebView Android | 출처 |
|---|---|---|
| `@container` | 105 | https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/at-rules/container.json |
| `container-type`(inline-size) | 105 | https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/properties/container-type.json |
| 컨테이너 쿼리 단위 `cqw` 등 | 105 | https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/types/length.json |
| `dvh`(동적 뷰포트 단위), `svh`/`lvh` | 108 | 같은 length.json |
| `env()`, `safe-area-inset-*` | 69 | https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/types/env.json |
| `env(keyboard-inset-*)` | 94 (실험적 표시) | 같은 env.json |
| top-level await(모듈) | 89 | https://raw.githubusercontent.com/mdn/browser-compat-data/main/javascript/operators/await.json |
| `@property` | 85 | https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/at-rules/property.json |
| `@layer` | 99 | https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/at-rules/layer.json |
| `color-mix()` | 111 | https://raw.githubusercontent.com/mdn/browser-compat-data/main/css/types/color.json |
| `oklch()` | 111 | 같은 color.json |
| IndexedDB(`IDBFactory`) | 24(23~57 에 webkit 접두 판도 있었음) | https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/IDBFactory.json |
| `BroadcastChannel` | 54 | https://raw.githubusercontent.com/mdn/browser-compat-data/main/api/BroadcastChannel.json |

- Tailwind CSS v4 호환 문서: "Chrome 111, Safari 16.4, Firefox 128" 에 의존한다. https://tailwindcss.com/docs/compatibility
- caniuse 의 Android 열은 최신 버전(158)만 보여 주어 최소 버전 근거로 쓸 수 없었다. https://caniuse.com/css-container-queries
- Vite 8.4.2(설치본) 기본 빌드 대상 `'baseline-widely-available'` = `chrome111, edge111, firefox114, safari16.4, ios16.4` (`app/node_modules/vite/dist/node/chunks/node.js` 의 `ESBUILD_BASELINE_WIDELY_AVAILABLE_TARGET`).
- 웹뷰 인셋 관련 버전(M136/M139/M144)과 Capacitor 의 140 기준은 질문 2 참고.

### 우리 프로젝트에 적용할 것

- `capacitor.config.ts` 의 `android.minWebViewVersion` 을 **111** 로 올린다(기본 60). 그보다 낮은 웹뷰에서는 Capacitor 가 오류 화면을 띄운다(`Bridge.java` 의 `isMinimumWebViewInstalled()`).
- `env(safe-area-inset-*)` 가 140 미만에서 0 으로 들어오는 것은 Capacitor 가 padding 으로 대신하므로 코드에서 따로 처리하지 않는다.
- `env(keyboard-inset-*)` 는 실험적이라 쓰지 않는다(키보드는 창 크기 변화로 처리).

### 미확인

- 사용자 폰의 실제 웹뷰 버전
- MDN 데이터의 webview "mirror" 가 실제 웹뷰 출시와 정확히 같은지(데이터 규칙상 같다고 적혀 있을 뿐, 기기에서 확인하지 않음)

---

## APK 만들기 절차 (실행하지 않았다. 명령 순서만)

전제: Node 24 이상, Android Studio 2026.1.4 이상(SDK·JDK 포함)이 설치되어 있다. 의존성 추가는 이 저장소의 규칙상 사용자 승인 뒤에 한다.

```bash
# 0. 저장소의 app 폴더에서
cd "C:/Users/Admin/Desktop/카톡/app"

# 1. Capacitor 설치
npm i @capacitor/core @capacitor/android @capacitor/app
npm i -D @capacitor/cli
#   (선택) 아이콘·스플래시: npm i -D @capacitor/assets ,  스플래시 제어: npm i @capacitor/splash-screen

# 2. 설정 파일 만들기 (앱 이름, 앱 ID, 웹 빌드 폴더)
npx cap init "톡 클론" com.example.talkclone --web-dir dist
#   capacitor.config.ts 에 추가:
#     android: { minWebViewVersion: 111 }
#     plugins: { SystemBars: { style: 'LIGHT' } }   // insetsHandling 은 기본 'native'

# 3. 웹 빌드
npm run build            # → app/dist

# 4. 안드로이드 프로젝트 추가 (한 번만)
npx cap add android      # → app/android

# 5. 한 번만 손볼 것 (app/android/app/src/main/AndroidManifest.xml 등)
#   - MainActivity 의 <activity> 에 android:screenOrientation="portrait"
#   - windowSoftInputMode 는 넣지 않거나 adjustResize (adjustNothing 금지)
#   - res/values/strings.xml 의 app_name 확인
#   - (선택) assets/ 에 아이콘 그림을 두고: npx capacitor-assets generate --android

# 6. 빌드 결과를 안드로이드 프로젝트로 복사 (웹 코드를 고칠 때마다 3→6)
npx cap sync android

# 7. 디버그 APK 만들기
cd android
./gradlew assembleDebug          # Windows cmd 에서는 gradlew assembleDebug
#   결과: app/android/app/build/outputs/apk/debug/app-debug.apk

# 8. 폰에 설치 (USB 디버깅 켠 폰 연결)
adb -d install -r app/build/outputs/apk/debug/app-debug.apk
#   또는 ./gradlew installDebug ,  또는 상위 폴더에서 npx cap run android
```

- 7 의 결과 경로는 Android 문서의 `<module>/build/outputs/apk/` 규칙에 따른 것이다. `debug/` 하위 폴더 이름은 실제 빌드에서 확인한다(미확인).
- 앱 ID `com.example.talkclone` 은 예시다. 정할 사람은 사용자다.
