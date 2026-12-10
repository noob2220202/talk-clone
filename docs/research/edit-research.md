# 편집 단계 자료 조사 — 프로필 화면 · 빈 화면 · 읽음 숫자 · Capacitor WebView · IndexedDB

조사일 2026-12-10 (작업 이름 research). 이 문서 말고는 아무것도 만들거나 고치지 않았다.

- 검색어·방문 주소에는 일반 낱말("카카오톡 프로필 화면", "Capacitor onShowFileChooser" 등)만 썼다. `reference/` 의 이름·대화·번호는 쓰지 않았다.
- 그림은 내려받지 않았다. 웹 페이지의 글, 앱 스토어의 버전 기록, 공개 소스 코드만 읽었다.
- 확신 표기
  - **확인**: 공식 문서·공식 도움말·공개 소스 코드에서 직접 읽었다.
  - **부분**: 정황 증거, 비공식 자료, 한 곳뿐인 자료이거나, 소스로는 읽었지만 기기에서 본 적이 없어 결과가 다를 수 있다.
  - **못 찾음**: 근거가 없다.
- 소스 코드의 줄 번호는 2026-12-10 에 읽은 각 저장소 main 브랜치 기준이다(나중에 바뀔 수 있다).

## 요약

기준 자료는 2025-09 대개편(25.8.0) 뒤, 그리고 2025-12 친구 목록 복원(25.11.0) 뒤의 판이다(확인). 접기 화살표(26.8.0), 목록형 + 메뉴(26.7.1), 추천 미니 조합(26.9.0)으로 보아 26.9.0(iOS 기록 2026-10-20) 이후일 가능성이 높다(부분, iOS 기록 기준).
이 판의 큰 프로필 화면에 대해 공식 자료에는 요소 이름만 있다(프로필 편집, 우측 상단 더보기(…), 프로필 홈의 격자형 피드 등). 배치·크기·단추 구성·닫기 단추는 어디에도 없으므로 **만들지 않기**를 권한다.
빈 친구 탭과 빈 채팅 탭의 안내 그림·문구도 못 찾았다. 지금처럼 아무것도 그리지 않는다.
읽음 숫자는 공식 도움말에서 의미와 위치 관계만 확인했다. 전송 시간 옆에 보이는 숫자는 그 메시지를 읽지 않은 인원수이고, 그룹 방에서는 99까지만 보인다는 내용이다. 색·크기·간격은 없으므로 **그리지 않기**를 권한다. 덤으로 공식 배지 상한을 찾았다: 앱 아이콘·채팅 목록은 999+, 개별 채팅방은 300+.
Capacitor 는 공개 소스로 확인했다.
- `<input type="file" accept="image/*">`(capture 없음): Capacitor 가 시스템 파일 고르기(ACTION_GET_CONTENT)를 띄운다.
- `datetime-local`: Chromium 의 날짜·시각 대화상자가 뜬다.
- `a[download]`·Blob 내려받기: Capacitor 가 WebView 에 DownloadListener 를 달지 않아서 **아무 일도 일어나지 않는다**. 그래서 APK 의 백업 내보내기는 `@capacitor/filesystem`(필요하면 `@capacitor/share`)으로 해야 한다.

IndexedDB 는 앱 데이터 폴더에 있다. 앱을 지우거나 설정에서 '데이터 삭제'를 하면 지워지고, 시스템의 캐시 정리나 최대 절전(hibernation)으로는 지워지지 않는다(확인). 그러나 WebView 는 `navigator.storage.persist()` 를 거절한다. 그래서 IndexedDB 는 늘 best-effort 저장소다. 기기 저장공간이 바닥나면 Chromium 의 축출 규칙에 걸리거나, 할당이 0 이 되어 새 쓰기가 실패할 수 있다(소스 기준, 부분). 그러므로 가장 중요한 보호 장치는 **APK 에서 실제로 되는 백업 내보내기**다.

---

## 1. 프로필 화면 (친구 목록에서 친구나 나를 누르면 뜨는 큰 화면)

### 1.0 기준 자료는 어느 판인가 (2025 개편 전후 비교)

| 기준 자료에서 보이는 것 | 그것이 들어온 판·날짜 | 출처 | 확신 |
|---|---|---|---|
| 하단 탭 세 번째가 '지금' | 25.8.0, 2025-09-23 오후부터 순차 적용. 오픈채팅 탭이 숏폼과 오픈채팅을 함께 담은 '지금' 탭으로 바뀌었다 | ZDNet 2025-09-23 https://zdnet.co.kr/view/?no=20250923103003 | 확인(언론) |
| 친구 탭 맨 위의 '친구'·'소식' 칩, 친구 목록이 첫 화면 | 25.11.0, 2025-12-16 순차 적용. '친구'는 목록, '소식'은 피드 | 뉴시스 2025-12-16 https://mobile.newsis.com/view/NISX20251216_0003442706 · 카카오 서비스 소개(친구 메뉴: 업데이트한 친구·생일인 친구·친구 목록, 소식 메뉴: 피드) https://www.kakaocorp.com/page/service/service/KakaoTalk?lang=ko | 확인 |
| '업데이트 프로필'·'생일인 친구' 머리줄 오른쪽의 접기 화살표(friends 명세 1.A) | 26.8.0(2026-09-14, iOS 기록). 이 판의 기록에 친구칩 슬롯을 접고 펼칠 수 있게 됐다는 항목이 처음 나온다(26.8.1~26.8.3 에도 같은 글). 언론(2026-09-15)도 v26.8.0 부터 '업데이트 프로필'·'생일인 친구' 등을 접고 펼 수 있다고 보도했다 | App Store 버전 기록 https://apps.apple.com/kr/app/id362057947 · SBS Biz https://biz.sbs.co.kr/amp/article/20000334760 · CEO스코어데일리 https://www.ceoscoredaily.com/page/view/2026091514403419172 | 기능이 들어온 날짜는 확인. 기준 자료의 화살표가 이 기능이라는 것은 정황(부분) |
| 채팅방에서 + 를 누르면 목록형 시트가 뜨고 맨 위에 최근 사진 줄(reference/SCENES.md RX3) | 26.7.1(2026-08-14, iOS 기록). '+플러스메뉴'가 리스트형으로 바뀌었고 상단에서 최근 사진을 빨리 보낼 수 있다는 항목이 처음 나온다(26.7.2 에도 같은 글) | App Store 위 주소 | 부분(정황) |
| 이모티콘 패널 '미니' 탭의 "추천 미니 조합" 카드(SCENES RX11) | 26.9.0(2026-10-20, iOS 기록). 미니 이모티콘 조합을 추천받아 '미니 조합탭'에서 바로 보낼 수 있다는 항목이 처음 나온다 | App Store 위 주소 | 부분(정황) |
| (반대 정황) 채팅 탭 칩은 전체·안읽음·＋ 셋뿐이고 '채널' 칩이 없다(chats 명세 1.1) | 26.8.0 기록에는 채팅탭에 채널 폴더가 새로 생겼다는 항목도 있다. 채널 폴더가 기본으로 칩에 보이는지는 못 찾았다. 그래서 이것이 위 추정과 어긋나는지는 판단할 수 없다 | App Store 위 주소 | 못 찾음 |

- **결론**
  - 기준 자료는 2025 대개편(25.8.0) **뒤**이고, 친구 목록 복원(25.11.0) **뒤**의 판이다(확인).
  - 위 정황을 모두 맞추면 26.9.0 이후(2026-10-20 이후)일 가능성이 높다(부분).
  - App Store 기록은 iOS 의 것이다. 안드로이드가 같은 번호로 같은 날 나오는지는 확인하지 못했다.
    - 구글 플레이(안드로이드)의 '새로운 기능'은 iOS 26.10.0 과 같은 글(톡보드, 공지 10개 등)이고, 업데이트 날짜는 2026-11-30 이다(버전 번호는 페이지 글에 없음). 안드로이드도 같은 기능을 비슷한 때에 받는다는 정황이다. https://play.google.com/store/apps/details?id=com.kakao.talk&hl=ko&gl=KR
  - 정확한 판은 사용자 폰의 앱 정보에서만 알 수 있다.
- 따라서 이 판의 프로필 화면은 25.8.0 이후 구조('프로필 홈' + 게시물 격자)다. 옛 구조를 설명한 자료(아래 5번, 2019년)는 근거로 쓸 수 없다.

### 1.1 찾은 사실

공식(카카오)

1. **2025-09-23 카카오 보도자료**
   - 프로필 사진·상태 메시지·디데이를 바꾸거나 게시물을 쓰면 **프로필 홈의 격자형 피드**에 쌓인다.
   - 게시물의 공개 범위와 댓글 허용을 정할 수 있다.
   - 화면 배치는 설명하지 않는다.
   - https://www.kakaocorp.com/page/detail/11713
2. **카카오톡 서비스 소개**
   - 친구탭에서 내 프로필 사진을 눌러 '내 프로필 화면'으로 들어간다.
   - 내 프로필에 스티커를 붙이고 고칠 수 있다.
   - 그림은 있지만 글로 된 배치 설명은 없다. 그림 설명(alt)도 "친구탭에서 내 프로필 사진을 눌러 진입한 내 프로필 화면" 정도다.
   - https://www.kakaocorp.com/page/service/service/KakaoTalk?lang=ko
3. **카카오 고객센터 도움말**. 조작 경로에 나오는 요소 이름이다(배치는 말하지 않는다).
   - 내 프로필 > 프로필 편집 > 다음 세 가지가 있다.
     - 내 프로필 사진 옆 카메라 아이콘(사진, 움직이는 프로필)
     - '배경 편집' 버튼
     - 상태메시지 옆 연필 아이콘
     - 출처: https://cs.kakao.com/helps_html/1073209559 , https://cs.kakao.com/helps_html/1073209565 , https://cs.kakao.com/helps_html/1073209562
   - 내 프로필 > **우측 상단 더보기(…)** > 설정 > 프로필 업데이트를 나만보기. '내 홈 표시' 설정도 언급된다. https://cs.kakao.com/helps_html/1073209563
   - **친구 프로필 홈** > **우측 상단 더보기(…)** > 즐겨찾기(모바일). https://cs.kakao.com/helps_html/1073209634
   - 상대의 프로필을 열고 더보기(…)를 눌러 차단할 수 있다. 친구 목록에서는 안드로이드는 친구탭에서 친구를 길게 누르고, iOS 는 왼쪽으로 밀어 차단한다. https://cs.kakao.com/helps_html/1073209617
   - 내 프로필의 'AI로 프로필을 꾸며보세요'(1073209559 와 같은 주소).
   - 25.8.0 이전 구조
     - 프로필을 누르면 '프로필 히스토리'가 나오고, 오른쪽 위 네모 아이콘을 누르면 '프로필 홈'이 나왔다.
     - 도움말에는 이 진입 경로가 "25.8.0부터 종료 예정"이라고 적혀 있다.
     - https://cs.kakao.com/helps_html/1073209570 , https://cs.kakao.com/helps_html/1073209567
4. **App Store 버전 기록**(iOS) https://apps.apple.com/kr/app/id362057947
   - 26.7.0(2026-08-12): 내가 남긴 좋아요·저장·댓글을 '프로필 홈 > 더보기 > 활동 모아보기'에서 본다.
   - 26.8.0(2026-09-14): '오픈프로필홈' 화면이 새로워졌다(자주 쓰는 버튼이 더 잘 보이고, 포스트를 피드로 본다). 언론은 그 버튼의 예로 1대1 채팅·프로필 편집을 들었다(위 1.0 표의 SBS Biz·CEO스코어데일리 기사). 이것은 **오픈프로필** 이야기라서, 친구·내 프로필 화면의 근거가 되지 않는다.
   - 26.10.0(2026-11-18): 어느 프로필에서 쓰기 시작했든 게시물이나 펑을 올릴 프로필을 고를 수 있다.
   - 배치·크기·단추 구성에 대한 글은 없다.
5. **2019-07-02 카카오 보도자료**(v8.4.5, 옛 구조)
   - 배경이 화면 전체를 차지하고, 프로필 관리 버튼은 오른쪽 위, 프로필 편집 버튼은 아래 가운데에 있다.
   - 2025 개편 뒤에도 같은지는 알 수 없다.
   - https://www.kakaocorp.com/page/detail/8708

비공식

6. **구글 플레이 사용자 리뷰**(날짜 미확인)
   - 예전 프로필은 화면에 꽉 찼는데, 게시물 기능이 생긴 뒤 게시물이 아래에 보인다는 불만이 있다.
   - 프로필 사진을 넘겨 볼 수 없게 됐다는 불만도 있다.
   - https://play.google.com/store/apps/details?id=com.kakao.talk&hl=ko
7. 구글 플레이의 스크린샷 22장은 그림 설명이 "스크린샷 N/22" 뿐이다. 글로 읽을 수 있는 구성 정보가 없다(같은 주소).

못 찾음

- 배경·프로필 사진·이름·상태 메시지의 자리와 크기
- 친구 화면 아래 단추(1:1 채팅·통화 등)의 종류·순서·모양
- 닫기 단추의 자리와 모양
- 내 화면과 친구 화면의 차이
- 화면이 열리고 닫히는 움직임
- 게시물 격자의 칸 수와 간격

### 1.2 확신

**부분**. 요소 이름과 진입 경로는 공식 자료로 확인했다. 그러나 화면을 그리는 데 필요한 배치·크기·모양은 못 찾았다.

### 1.3 권하는 결정

**만들지 않는다.**

- EDITING 1절은 이 버전 카톡의 공식 자료(카카오 공지·도움말 등)를 찾으면 그것을 근거로 만들고, 찾지 못하면 만들지 않는다고 정했다. 그런데 찾은 공식 자료는 이름뿐이다. 그리려면 자리·크기·단추 구성을 지어내야 하고, 이는 COMMON 1.1 을 어긴다.
- 평소 모드에서는 친구 줄·내 줄을 눌러도 지금처럼 아무 일이 없게 둔다. 내용 편집은 편집 시트로 한다(EDITING 4절 friends).
- 나중에 만들려면 근거는 사용자 폰의 스크린샷(내 프로필 1장, 친구 프로필 1장)뿐이다. 개인정보는 COMMON 1.2 대로 가리고 잰다.

---

## 2. 빈 화면 (친구 0명인 친구 탭, 채팅방 0개인 채팅 탭)

### 2.1 찾은 사실

- 다음 자료들에서 빈 친구 탭·빈 채팅 탭의 안내 그림이나 문구를 찾지 못했다.
  - 카카오 고객센터: 카카오톡 도움말 가운데 프로필('프로필/펑' 분류)·친구·채팅 도움말의 제목을 번호 차례로 훑었고, 고객센터 검색도 썼다.
  - 카카오 서비스 소개
  - App Store·구글 플레이 설명
  - 언론 기사
  - 일반 검색(한국어·영어)
- 검색에 걸린 "현재 조회 가능한 친구가 없습니다"는 Kakao Developers 친구 목록 API 의 응답 이야기다. 앱 화면 문구가 아니다. https://devtalk.kakao.com/t/api/128396
- (참고) 빈 1:1 방의 안내 카드(room 명세 1.7)는 기준 자료에 있으므로 이 주제와 상관없다.

### 2.2 확신

**못 찾음**

### 2.3 권하는 결정

지금 결정을 그대로 둔다. EDITING 1절 '빈 계정', chats 명세 7절, feed 명세 2.3에 따라 빈 화면의 안내 그림·문구는 그리지 않는다.

---

## 3. 말풍선 옆 읽지 않은 사람 수("1")

### 3.1 찾은 사실

공식(카카오 고객센터)

- 메시지의 **전송 시간 옆**에 보이는 숫자는, 채팅방 참여자 가운데 그 메시지를 **읽지 않은 인원수**다. 그룹 채팅방에서는 **최대 99까지만** 표시된다. https://cs.kakao.com/helps_html/1073209552
- 상대가 읽었는데도 1이 남을 수 있다. 게임 메시지처럼 다른 앱을 통해 보낸 메시지이거나 네트워크가 불안정할 때다. https://cs.kakao.com/helps_html/1073209409
- iOS 에서 알림을 위로 밀어 숨겨도 그 방의 1(읽음 표시)은 남는다. https://cs.kakao.com/helps_html/1073209650
- **덤 — 배지 최대 표기**
  - 앱 아이콘 999+, 채팅 목록 999+, 채팅 목록의 개별 채팅방 300+.
  - '채팅 목록 999+'가 하단 탭 배지를 뜻하는지는 도움말에 설명이 없다.
  - https://cs.kakao.com/helps_html/1073209649

비공식

- 색이 노랑이라는 자료는 두 가지뿐이다.
  - App Store(호주) 사용자 리뷰(2021-07-24, 채팅방 개선 요청): 읽지 않은 사람 수를 보여 주는 숫자의 색을 노랑이라고 적었다. https://apps.apple.com/au/app/id362057947
  - 카톡 대화 흉내 도구의 설명. 그 사이트는 스스로 비공식 목업이라고 밝힌다. https://www.trymypost.com/ko/kakaotalk/chat
- 픽셀 값(색 코드, 글자 크기·굵기, 시각과의 위아래·좌우 배치, 간격)은 공식·비공식 어디에서도 못 찾았다.

### 3.2 확신

- 의미, "전송 시간 옆"이라는 위치 관계, 그룹 방 99 상한, 배지 상한: **확인**
- 모양(색·크기·간격): **못 찾음**. 노랑이라는 말은 비공식 두 곳뿐이다. 따라서 모양은 근거 부족이다.

### 3.3 권하는 결정

- **그리지 않는다**(EDITING 1절 그대로). 데이터 규칙(`@/data/readCount`)은 그대로 둔다. 표시 규칙으로 "그룹 방은 99까지"를 적어 두면 나중에 그릴 때 쓸 수 있다. 지금은 그리지 않으므로 화면에는 영향이 없다.
- 그리려면 사용자 폰에서 안 읽힌 "1"이 보이는 채팅방 스크린샷 1장이 필요하다. 1:1 방 1장이면 되고, 그룹 방의 2 이상이 보이면 더 좋다.
- 배지 상한은 지금 코드와 다르다. chats 명세 7절에는 999+ 표기가 기준 목록에 없어서 맞추지 않았다고 적혀 있다. 위 도움말(1073209649)이 그 공식 근거가 된다. 이 작업은 코드를 고치지 않으므로 담당(chats·chrome)에게 요청서로 알리기를 권한다.
  - `app/src/screens/chats/ChatRow.tsx` 의 `Badge`(`components/ui/Badge.tsx`, `max` 기본 999 → "999+"): 공식 값은 개별 채팅방 **300+** 다.
  - `components/chrome/CountBadge.tsx`(하단 탭·칩): 상한이 없다. 공식 값은 '채팅 목록' **999+** 다(하단 탭을 뜻하는지는 위의 해석 주의).
  - 칩 "안읽음"의 수 배지 상한은 자료가 없다.

---

## 4. Capacitor(안드로이드) 앱 안 WebView

### 4.a `<input type="file" accept="image/*">` 가 앨범·파일 고르기를 여는가

#### 찾은 사실

- **Capacitor 소스**(ionic-team/capacitor, main)
  - `Bridge.java` 243줄: WebView 에 `BridgeWebChromeClient` 를 단다.
  - `BridgeWebChromeClient.java` 276~305줄 `onShowFileChooser`
    - `capture` 가 켜져 있고 accept 에 `image/*`(또는 `video/*`)가 있을 때만 카메라 촬영 경로로 간다. 이때 CAMERA 권한을 확인한다.
    - 그 밖에는 모두 `showFilePicker` 로 간다.
  - 375~406줄 `showFilePicker`
    - `fileChooserParams.createIntent()` 로 만든 인텐트를 띄운다.
    - `multiple` 이면 `EXTRA_ALLOW_MULTIPLE` 을 켠다.
    - 고른 파일의 Uri 를 페이지로 돌려준다.
    - 저장소 권한은 요구하지 않는다.
  - 출처: https://raw.githubusercontent.com/ionic-team/capacitor/main/android/capacitor/src/main/java/com/getcapacitor/BridgeWebChromeClient.java · https://raw.githubusercontent.com/ionic-team/capacitor/main/android/capacitor/src/main/java/com/getcapacitor/Bridge.java
- **WebView(Chromium)의 `createIntent`**(`AwContentsClient.java` 555~593줄)
  - `Intent.ACTION_GET_CONTENT` + `CATEGORY_OPENABLE` 이다.
  - 형식은 accept 의 첫 MIME(`image/*`)이고, `EXTRA_MIME_TYPES` 도 함께 넣는다.
  - https://raw.githubusercontent.com/chromium/chromium/main/android_webview/java/src/org/chromium/android_webview/AwContentsClient.java
- **Android 공식 문서**: `createIntent()` 는 기기의 "단순한 파일 출처"에서 파일을 고르는 인텐트를 만든다. 결과 Uri 는 믿을 수 없는 값으로 다뤄야 한다. https://developer.android.com/reference/android/webkit/WebChromeClient.FileChooserParams
- **실제로 어떤 화면이 뜨는가**
  - 2023-04 Android Developers Blog 에 따르면 `image/*`·`video/*` 를 고르는 GET_CONTENT 는 단계적으로 Android 사진 선택기가 넘겨받는다. https://android-developers.googleblog.com/2023/04/photo-picker-everywhere.html
  - 사용자 기기(제조사 갤러리·사진 선택기·파일 앱 가운데 무엇인지)에서 무엇이 뜨는지는 **미확인**이다.
- Capacitor 공식 문서에는 file input 을 설명한 쪽이 없다(검색으로 못 찾음). 위 사실은 소스로 확인한 것이다.

#### 확신

**확인**(소스). "파일 고르기 화면이 열리고 고른 사진이 `input` 에 들어온다"는 것은 확인했다. 어떤 앱 화면이 뜨는지는 기기마다 다를 수 있다(미확인).

#### 권하는 결정

- EDITING 1절 '사진'의 방식(`accept="image/*"`, `capture` 없음)을 그대로 쓴다. EDITING 8절의 "공식 문서는 찾지 못했다"는 이 소스 근거로 바꿔 적어도 된다(총괄 몫).
- `capture` 속성은 넣지 않는다. 넣으면 카메라 경로로 가서 앨범이 아니라 촬영 화면이 뜬다.
- 백업 가져오기도 같은 경로(file input)로 된다.
  - accept 를 비우면 WebView 는 형식을 `*/*`(모든 파일)로 해서 인텐트를 만든다(`AwContentsClient.java` 573줄의 기본값).
  - `application/json` 으로 좁히면 그 형식으로 알려진 파일만 고를 수 있다. 기기의 파일 앱이 `.json` 파일을 어떤 형식으로 알려 주는지는 미확인이다.
  - 그러므로 가져오기의 accept 는 비워 두고, 고른 파일의 내용을 검사하기를 권한다.

### 4.b 자바스크립트로 만든 파일(Blob, `a[download]`) 내려받기

#### 찾은 사실

- **WebView 는 내려받기를 직접 하지 않는다**(Chromium 소스)
  - `aw_download_manager_delegate.cc` 83~119줄: (새 다운로드 처리기가 없으면) 내려받기를 가로채고 주소만 앱에 넘긴다.
  - `WebViewContentsClientAdapter.java` 888~902줄 `onDownloadStart`: 앱이 `DownloadListener` 를 달았을 때만 부르고, 없으면 아무것도 하지 않는다.
  - https://raw.githubusercontent.com/chromium/chromium/main/android_webview/browser/aw_download_manager_delegate.cc · https://raw.githubusercontent.com/chromium/chromium/main/android_webview/glue/java/src/com/android/webview/chromium/WebViewContentsClientAdapter.java
- **Capacitor 는 DownloadListener 를 달지 않는다**
  - Capacitor 안드로이드 본체(`android/capacitor/src/main` 의 java·kt 57개 파일, main 브랜치)에 `setDownloadListener`·`onDownloadStart` 가 하나도 없다(전부 받아서 찾아봄).
  - 따라서 APK 에서 `a[download]` 를 눌러도 **아무 일도 일어나지 않는다**(소스 기준, 기기에서 본 것은 아님).
- 리스너를 달아도 `blob:` 주소는 안드로이드 DownloadManager 로 받을 수 없다. 공식 문서의 `DownloadManager.Request(Uri)` 설명이 내려받을 주소를 HTTP 또는 HTTPS 주소라고 적는다(확인). https://developer.android.com/reference/android/app/DownloadManager.Request · 같은 문제를 다룬 커뮤니티 글: https://proandroiddev.com/blob-downloads-not-working-in-android-web-view-heres-the-real-fix-243144a2a426
- Chromium main 에는 2026년에 생긴 `AwContents.setDownloadHandler`(WebView 가 직접 저장하는 경로)가 있다. 공개 API(androidx.webkit)로 나왔는지, Capacitor 가 지원하는지는 **미확인**이다. https://raw.githubusercontent.com/chromium/chromium/main/android_webview/java/src/org/chromium/android_webview/AwDownloadHandler.java
- 참고(기기 미확인): 자바스크립트의 '다른 이름으로 저장' 창(File System Access API, `showSaveFilePicker`)은 다른 경로다.
  - WebView 는 이 API 를 다음 두 조건이 모두 맞을 때만 켜고, 그 밖에는 꺼 둔다(`WebViewChromiumFactoryProvider.java` 748~754줄, 1115~1118줄). https://raw.githubusercontent.com/chromium/chromium/main/android_webview/glue/java/src/com/android/webview/chromium/WebViewChromiumFactoryProvider.java
    - 기기의 Android 가 API 37(CINNAMON_BUN) 이상이다. API 36 은 BAKLAVA 다. https://developer.android.com/reference/android/os/Build.VERSION_CODES
    - 앱에 호환성 변경 `FileChooserParams.ENABLE_FILE_SYSTEM_ACCESS` 가 켜져 있다. 이 변경이 어떤 targetSdk 에서 켜지는지는 공식 문서에서 찾지 못했다. Chromium `aw_features.cc` 169~175줄의 주석은 앱의 targetSdkVersion 에 따라 정하고 "B+"(API 36 이상)에서 켠다고 적는다. Capacitor 9 템플릿의 targetSdk 는 37 이다(PLATFORM.md). https://raw.githubusercontent.com/chromium/chromium/main/android_webview/common/aw_features.cc
  - 저장 모드에서 WebView 의 `createIntent()` 는 `ACTION_CREATE_DOCUMENT`(시스템 '저장' 창)를 만든다(`AwContentsClient.java` 566~567줄). Android 문서에도 `FileChooserParams.MODE_SAVE`("없는 파일을 골라 저장")가 있다. https://developer.android.com/reference/android/webkit/WebChromeClient.FileChooserParams
  - Capacitor 는 모드와 상관없이 `createIntent()` 의 인텐트를 띄우므로(`BridgeWebChromeClient.java` 375~402줄), API 37 이상 기기에서는 이 길이 열릴 수도 있다. 하지만 사용자 폰의 Android 판은 모르고 기기에서 해 보지도 않았다. 그래서 아래 권장에서는 이 길을 쓰지 않는다.
- **공식 플러그인으로 하는 법** — `@capacitor/filesystem`(문서 v9) https://capacitorjs.com/docs/apis/filesystem
  - `writeFile({ path, data, directory, encoding, recursive })` 는 `{ uri }` 를 돌려준다.
  - `data` 는 문자열이어야 한다. Blob 은 웹에서만 된다.
  - `encoding` 을 주면(UTF8) 글자 그대로 쓰고, 안 주면 base64 여야 한다.
  - `Directory.Documents`
    - 안드로이드의 공용 Documents 폴더라 다른 앱에서도 보인다.
    - Android 11 이상에서는 앱이 만든 파일·폴더에만 접근할 수 있다.
    - Android 10 이하에서는 READ/WRITE_EXTERNAL_STORAGE 권한이 필요하다(10 은 requestLegacyExternalStorage 도 필요).
  - `Directory.Data`: 앱을 지우면 함께 지워진다.
  - `Directory.Cache`: 저장공간이 부족하면 지워질 수 있다.
  - 큰 파일을 다룰 때는 `android:largeHeap="true"` 를 권한다.
- **공식 플러그인으로 하는 법** — `@capacitor/share`(문서 v9) https://capacitorjs.com/docs/apis/share
  - `Share.share({ files: ['file://…'] })` 로 공유 창을 띄운다.
  - 안드로이드는 기본으로 **캐시 폴더의 파일만** 공유할 수 있다. 다른 폴더는 `res/xml/file_paths.xml` 에 더해야 한다.
- **Android 공식 저장소 표**: 앱 전용 파일은 앱을 지우면 지워지고, 공용 문서(Documents and other files)는 앱을 지워도 남는다. https://developer.android.com/training/data-storage

#### 확신

**확인**(소스·공식 문서). 단, 기기에서 직접 눌러 본 것은 아니다.

#### 권하는 결정

APK 에서는 `a[download]` 로 백업을 내보낼 수 없다고 보고 둘로 나눈다.

- **개발 서버(브라우저)**: 지금 방식(Blob + `a[download]`)을 그대로 쓴다.
- **APK(`Capacitor.isNativePlatform()`)**: 백업 JSON 문자열을 `Filesystem.writeFile(..., encoding: Encoding.UTF8)` 로 쓴다. 쓸 곳은 둘 중 하나다.
  1. `Directory.Documents` 에 날짜가 든 이름으로 쓴다. 앱을 지워도 남고, 파일 앱의 Documents 폴더에서 보인다. 가져오기는 file input 으로 그 파일을 고르면 된다.
  2. `Directory.Cache` 에 쓰고 `Share.share({ files: [uri] })` 를 띄운다. 사용자가 드라이브·나에게 보내기 등으로 보관한다.

  권하는 쪽은 1(자동으로 남는다)이고, 2는 덤이다.
- 두 방법 모두 플러그인 설치(`@capacitor/filesystem`, 필요하면 `@capacitor/share`)가 필요하다. 이 저장소 규칙상 `npm install` 은 하지 않으므로, APK 를 만들 때 요청서로 올린다.
- 사진을 base64 로 넣은 JSON 이 커지면(수십 MB) 문자열이 JS↔네이티브 다리를 지나며 메모리 문제가 날 수 있다. 백업 크기를 한 번 재 보고, 크면 `largeHeap` 을 검토한다(미확인).

### 4.c `<input type="datetime-local">` 이 날짜·시각 고르기를 여는가

#### 찾은 사실

- **Chromium 소스**(content 층. WebView 도 같은 코드를 쓴다)
  - `DateTimeChooserAndroid.java` 105~129줄: 날짜·시각 대화상자는 그 화면의 창 Context 가 **Activity 일 때만** 띄운다. 아니면 띄우지 않는다.
    https://raw.githubusercontent.com/chromium/chromium/main/content/public/android/java/src/org/chromium/content/browser/input/DateTimeChooserAndroid.java
  - `InputDialogContainer.java` 353~365줄: `DATE_TIME_LOCAL` 은 `DateTimePickerDialog` 로 띄운다. 이 대화상자는 안드로이드 `DatePicker` + `TimePicker` 가 든 `AlertDialog` 이고, 24시간제 여부는 기기 설정(`DateFormat.is24HourFormat`)을 따른다.
    https://raw.githubusercontent.com/chromium/chromium/main/content/public/android/java/src/org/chromium/content/browser/picker/InputDialogContainer.java
  - 같은 파일 280~283줄의 주석: `type=date` 는 WebView 에서 Material 날짜 고르기가 없어 예전 대화상자로 돌아간다. 이 코드가 WebView 에서도 쓰인다는 표시다.
- **WebView 의 창은 WebView 의 Context 로 만든다**: `AwContents.java` 1751~1768줄, Activity 면 `ActivityWindowAndroid`. https://raw.githubusercontent.com/chromium/chromium/main/android_webview/java/src/org/chromium/android_webview/AwContents.java
- **Capacitor 의 WebView 는 액티비티 레이아웃 안에 있다**: `BridgeActivity.java` 28줄 `setContentView(R.layout.capacitor_bridge_layout_main)`, `Bridge.java` 1513줄 `activity.findViewById(R.id.webview)`. https://raw.githubusercontent.com/ionic-team/capacitor/main/android/capacitor/src/main/java/com/getcapacitor/BridgeActivity.java
- **MDN 호환 자료**: `datetime-local` 은 Chrome 20 부터 지원하고, webview_android 는 Chrome 을 따른다(mirror). https://raw.githubusercontent.com/mdn/browser-compat-data/main/html/elements/input/datetime-local.json

#### 확신

**확인**(소스). 기기에서 띄워 본 것은 아니다.

#### 권하는 결정

편집 시트의 `datetime` 필드(EDITING 3절)에 `datetime-local` 을 써도 된다.

- APK 에서는 시스템 대화상자(날짜 + 시각)가 뜨고, 개발 서버에서는 브라우저 팝업이 뜬다.
- 대화상자는 안드로이드 시스템 모양이라 EDITING 3절의 편집 부품 모양(흰 시트, 카톡 노랑 주 단추)과 다르다. 하지만 편집 UI 는 기준 자료에 없는 우리 화면이므로 겹침 검사와는 상관없다.
- EDITING 3절의 `datetime` 필드에 있는 '시계 기준 빠른 단추'는 시스템 대화상자와 따로, 우리 시트 안에 그대로 둔다.

---

## 5. 안드로이드 WebView 의 IndexedDB — 용량과 지워지는 조건

### 5.1 저장 위치와 지워지는 경우

#### 찾은 사실

- **저장 위치**(Chromium 소스)
  - WebView 의 프로필(IndexedDB 등)은 **앱 데이터 폴더** 아래에 있다. `AwBrowserContext::BuildStoragePath` 가 `DIR_ANDROID_APP_DATA` 를 쓰고, 이 폴더는 앱이 WebView 데이터 경로를 따로 정하지 않은 기본 경우 `Context.getDir("webview", MODE_PRIVATE)` 로 만든 앱 전용 폴더다(`base/base_paths_android.cc` 61~62줄 → `base/android/java/src/org/chromium/base/PathUtils.java` 123~125줄, 이름 "webview" 는 `AwBrowserProcess.java` 29줄). 캐시는 `getCacheDir()` 아래 "WebView" 폴더다(PathUtils 134~143줄).
  - HTTP 캐시는 앱 캐시 폴더(`DIR_CACHE`) 아래에 따로 있다.
  - https://raw.githubusercontent.com/chromium/chromium/main/android_webview/browser/aw_browser_context.cc (950~957줄 BuildStoragePath, 133~143줄 BuildCachePath·BuildHttpCachePath) · https://raw.githubusercontent.com/chromium/chromium/main/android_webview/java/src/org/chromium/android_webview/AwBrowserProcess.java (29줄) · https://raw.githubusercontent.com/chromium/chromium/main/base/base_paths_android.cc · https://raw.githubusercontent.com/chromium/chromium/main/base/android/java/src/org/chromium/base/PathUtils.java
- **지워지는 경우**(공식)
  - 앱 삭제: 앱 전용 저장소의 파일은 지워진다. https://developer.android.com/training/data-storage/app-specific
  - 설정에서 '데이터 삭제': 앱의 private 데이터를 모두 지운다. `ActivityManager.clearApplicationUserData()` 설명에, 이 함수가 설정 화면에서 앱 데이터를 지우는 것과 같고 앱의 private 데이터를 모두 지운다고 적혀 있다. https://developer.android.com/reference/android/app/ActivityManager#clearApplicationUserData()
- **지워지지 않는 경우**(공식)
  - 저장공간이 부족할 때 시스템이 자동으로 지우는 것은 **캐시 폴더**의 파일이다. IndexedDB 는 캐시 폴더에 있지 않다. https://developer.android.com/reference/android/content/Context#getCacheDir()
  - 앱 최대 절전(hibernation, Android 12+): 캐시 파일만 지우고 사용자 데이터는 보호한다. https://developer.android.com/topic/performance/app-hibernation
  - Android 15 앱 보관(archiving): APK 와 캐시를 지우고 사용자 데이터는 남긴다. https://developer.android.com/about/versions/15/features
- **같은 기기에서도 데이터가 안 보이게 되는 경우**(공식)
  - Capacitor 문서에 따르면 scheme 을 바꾸는 것은 다른 도메인에서 앱을 내보내는 것과 같아서, 쿠키·localStorage 등에 저장된 데이터에 접근할 수 없게 된다. 기본값은 `server.androidScheme` = `https`, `server.hostname` = `localhost` 다. https://capacitorjs.com/docs/updating/5-0 · https://capacitorjs.com/docs/config
  - 앱 업데이트는 **서명 인증서가 같을 때만** 허락된다. 디버그 인증서는 빌드한 PC 의 `~/.android/debug.keystore` 에서 만들어진다. 다른 PC 에서 빌드하거나 이 파일을 지우면 덮어 설치가 안 되어 앱을 지우고 다시 깔아야 하고, 그러면 데이터가 지워진다. https://developer.android.com/studio/publish/app-signing

#### 확신

**확인**

### 5.2 용량과 저절로 지워질 가능성(축출)

#### 찾은 사실

- **MDN**
  - Chromium 계열에서 출처 하나는 디스크의 최대 60% 를 쓸 수 있다.
  - 기본 저장은 best-effort 이고, 저장공간이 부족하면 가장 오래 안 쓴 출처부터 지운다(LRU).
  - persistent 저장은 사용자가 지울 때만 지워진다.
  - Android WebView 에 대한 설명은 없다.
  - https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria
- **WebView 는 영구 저장을 주지 않는다**(Chromium 소스)
  - `navigator.storage.persist()` 는 `PERSISTENT_STORAGE` 권한을 요청한다(`storage_manager.cc` 138~139줄).
  - WebView 의 권한 관리자는 이 권한 요청을 구현하지 않아 거절하고(`aw_permission_manager.cc` 393줄의 경우가 417~421줄에서 NOTIMPLEMENTED → DENIED), 상태 조회도 DENIED 다(같은 파일 587줄의 경우가 608줄에서 DENIED).
  - WebView 는 특별 저장 정책(무제한 출처)도 없다(`aw_browser_context.cc` 468~471줄, NULL).
  - → WebView 의 IndexedDB 는 늘 **best-effort** 다.
  - https://raw.githubusercontent.com/chromium/chromium/main/android_webview/browser/aw_permission_manager.cc · https://raw.githubusercontent.com/chromium/chromium/main/third_party/blink/renderer/modules/quota/storage_manager.cc
- **Chromium 기본 축출 규칙**(`storage/browser/quota`)
  - 전체 풀 = 디스크의 80%, 출처 하나 = 풀의 75%(= 디스크 60%).
  - 남겨야 할 여유 = min(2GB, 디스크의 10%). 소스 주석에 따르면 기기의 빈 공간이 이보다 적으면 출처에 할당을 0 으로 준다. 그때는 새로 쓰기(사진 추가 등)가 할당 초과로 실패할 수 있다(`quota_settings.cc` 74~90줄, 값은 `quota_features.cc`).
  - 꼭 남겨야 할 여유 = min(1GB, 디스크의 1%). 이보다 적으면 적극적으로 지운다고 주석에 적혀 있다(같은 파일 92~107줄).
  - 사용량이 풀의 70% 를 넘거나 남은 공간이 여유보다 작으면 축출한다.
  - 다만 소스 주석대로, 다 지워도 도움이 안 될 만큼 적게 쓰는 출처는 공간 부족만으로는 지우지 않는다. 기준은 사용량이 부족분(여유 기준 − 빈 공간)의 50% 보다 작을 때다.
  - WebView 의 `AwContentBrowserClient` 는 이 할당 설정을 바꾸지 않는다(HTTP·코드 캐시 크기만 정함).
  - https://raw.githubusercontent.com/chromium/chromium/main/storage/browser/quota/quota_features.cc · https://raw.githubusercontent.com/chromium/chromium/main/storage/browser/quota/quota_temporary_storage_evictor.cc (24~26줄, 152~167줄) · https://raw.githubusercontent.com/chromium/chromium/main/storage/browser/quota/quota_settings.cc
  - → 해석(소스 기준, 기기 미확인): Capacitor 앱의 출처는 하나(`https://localhost`)뿐이라, 축출되면 그 데이터가 통째로 지워진다.
    - 예: 저장공간 128GB 폰은 여유 기준이 2GB 다. 빈 공간이 1GB 로 줄면 부족분은 1GB 이고, 앱 데이터가 500MB 이상이면 축출 대상이 된다. 그보다 적으면 공간 부족만으로는 지워지지 않는다.
    - 풀 70% 규칙(디스크의 약 56%)은 이 앱 크기로는 닿기 어렵다.
- **Capacitor 공식 문서와 소스가 다른 점**
  - Capacitor 문서는 다음과 같이 적는다.
    - 저장공간이 부족하면 OS 가 WebView 의 localStorage 를 회수한다.
    - IndexedDB 도 적어도 iOS 에서는 그렇다.
    - 안드로이드는 persisted storage API 로 IndexedDB 를 영구로 표시할 수 있다.
  - 그러나 위 소스대로라면 WebView 에서 `persist()` 는 거절된다.
  - https://capacitorjs.com/docs/guides/storage
  - 2017년 Chromium 토론 글도 WebView 는 persist 를 지원하지 않는다고 했다(오래된 글). https://groups.google.com/a/chromium.org/g/chromium-discuss/c/AWMgYFD_gJs

#### 확신

**부분**. 규칙은 소스로 읽었지만, WebView 에서 실제로 축출이 일어나는 것은 기기에서 확인하지 않았다. 공식 문서와 소스도 서로 다르다.

### 5.3 권하는 결정

- EDITING 1절 '데이터 보호'(앱이 스스로 지우지 않는다)를 그대로 유지한다. 그 위에 다음을 권한다.
  1. **APK 에서 실제로 되는 백업 내보내기**(4.b)를 가장 중요한 보호 장치로 본다. `Documents` 에 쓰면 앱을 지워도 남는다.
  2. 사진은 이미 긴 변 1280px 로 줄여 저장한다(EDITING 1절). 용량을 줄이므로 축출 위험도 줄어든다.
  3. `capacitor.config` 의 `server.androidScheme`·`server.hostname` 은 기본값(`https`·`localhost`)에서 바꾸지 않는다.
  4. APK 는 늘 같은 키로 서명한다. 처음 빌드한 PC 의 `debug.keystore` 를 보관하거나 릴리스 키를 하나 정한다. 다시 설치해야 할 때는 먼저 백업을 내보낸다.
  5. 저장(IndexedDB 쓰기)이 실패하면 조용히 넘어가지 말고 화면에 알린다. 폰 저장공간이 거의 꽉 차면 할당이 0 이 되어 쓰기가 실패할 수 있다(5.2, 소스 기준).
  6. (선택) APK 를 만든 뒤 개발용으로 `navigator.storage.persisted()`·`estimate()` 값을 한 번 확인해 소스 해석(거절, best-effort)을 기기에서 확정한다.

---

## 6. 못 찾은 것 (미확인) 목록

- 이 판(26.x) 카카오톡 프로필 화면의 배치·크기·색·단추 구성·닫기 단추·전환 움직임.
- 기준 자료를 찍은 기기의 정확한 카카오톡 버전. iOS 기록은 있지만 안드로이드 번호·날짜가 같은지는 모른다.
- 26.8.0 에서 생긴 채팅탭 '채널 폴더'가 기본으로 칩 줄에 보이는지(기준 자료에는 채널 칩이 없다).
- 빈 친구 탭·빈 채팅 탭의 안내 그림·문구.
- 읽지 않은 사람 수 "1"의 색 값·글자 크기·굵기·시각과의 배치·간격. 노랑은 비공식 두 곳뿐이다.
- 고객센터의 '채팅 목록 999+'가 하단 탭 배지를 뜻하는지. 칩 "안읽음" 수 배지의 상한.
- 사용자 폰의 기종, Android 판(API 37 이상이면 4.b 의 '저장' 창 길이 열릴 수 있음), WebView 판.
- 사용자 기기에서 `accept="image/*"` 로 뜨는 화면의 종류(사진 선택기·갤러리·파일 앱).
- 기기의 파일 앱이 `.json` 파일을 어떤 MIME 형식으로 알려 주는지(가져오기 accept 를 좁힐 때만 문제).
- `datetime-local` 대화상자가 실제 기기의 Capacitor 앱에서 뜨는지(소스로는 뜬다).
- WebView 의 새 다운로드 처리기(`setDownloadHandler`)가 공개 API 로 나왔는지, Capacitor 가 지원하는지.
- 사진을 넣은 백업 JSON 의 실제 크기와, 그 크기에서 Filesystem 플러그인으로 쓸 때의 메모리 문제.
- WebView 에서 Chromium 축출이 실제로 일어나는지, `persist()` 가 기기에서도 false 인지.
