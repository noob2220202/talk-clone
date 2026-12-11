# video3-friends → 다른 담당 요청 (video3 · screenshots3 단계, 2026-12-11)

친구 탭·톱니 메뉴·검색·친구 추가·카카오톡 ID로 추가(묶음 friends · search · friend-add)를 screenshots3 #01~#03 · #06~#09 와
video3 k000~k022 에 맞추며 본 것. 공용 파일(`components/overlay/*`, `components/ui/Pressable`, `app/routeTransitions.ts`)은 고치지 않았다.
값은 영상 프레임(`reference/video3/all/fNNNN.jpg`, 480 폭을 720 좌표로 — ±2)과 스크린샷(720 x 1600, 정확)에서 잰 것이다.
프레임 시각은 `reference/video3/frame-times.csv`.

## 1. ui(공용 팝오버 `PopoverMenu`·`motion.ts` POPOVER): 친구 탭 톱니 메뉴가 #02 와 다른 곳

친구 탭은 공용 `PopoverMenu` 를 `right={32} width={368}` 로 쓴다(`screens/friends/FriendsTab.tsx`). 상자 자리는 #02 와 같다
(흰 면 x 320..687 · y 135..494 — #02 `probe row 300`·`col 600` 과 캡처가 같은 값). 다른 곳:

| 무엇 | #02(스크린샷) | 지금(캡처 `compare/friends/friends-v3-menu.shot.png`) | 바라는 것 |
|---|---|---|---|
| 항목 글자색 | `#191919`(345,165,160,35 영역의 가장 어두운 색 #181818, 주된 잉크 #191919) | `#222222` (공용 값, video1 t107 영상 원본 #1e~#23 에서 정함) | `#191919`. 채팅 탭 메뉴도 같은 부품이면 채팅 탭 스크린샷으로 한 번 더 확인 |
| 항목 글자 세로 자리 | textfit 줄중심 "멀티프로필" 182.4 · "친구 목록 편집" 272.4 | 181.5 · 271.4 (1 위) | 위 여백 `pt-4` → `pt-5` (또는 줄중심 +1) |
| 그림자 오른쪽(y 300, 흰 바탕) | x 688..689 #d5d5d5, 690 #e5e5e5, 691..692 #e9e9e9, 693..694 #eeeeee | 688..689 #dddddd, 690..691 #efefef, 692..694 #f3f3f3, 695..698 #f7f7f7 | 가장자리 바로 밖이 더 진하다 |
| 그림자 아래(x 600) | y 495 #dadada, 496..497 #dedede, 498..499 #e4e4e4, 500..501 #eaeaea | 495 #e6e6e6, 496..497 #eaeaea, 498..500 #f0f0f0, 501..503 #f4f4f4 | 더 진하다 |
| 그림자 왼쪽(y 300, 배너 바탕 #f3f3f3 위) | x 309 부터 어두워짐(309..312 #efefef, 313..315 #ebebeb, 316 #e6e6e6, 317..318 #e2e2e2, 319 #dddddd) | 314 부터(314..316 #efefef, 317..318 #ebebeb, 319 #e5e5e5) | 왼쪽도 약 11 폭으로 퍼진다 |
| 글자 크기 | textfit 24.7~24.9u | 24.9u | 같음 |

- 열림(video3 k012→k013, f0618~f0629): 오른쪽 위(688,135)를 기준으로 커진다. 프레임별 상자(왼쪽 끝 · 아래 끝, x 640 줄):
  f0620 21.398 423 · 309 / f0621 21.414 397 · 363 / f0622 21.430 380 · 401 / f0623 21.447 364 · 431 / f0624 21.464 352 · 451 /
  f0625 21.486 341 · 467 / f0626 21.504 334 · 476 / f0627 21.520 330 · 486 / f0628 21.537 325 · 491 / f0629 21.553 322 · 494(끝).
  첫 항목 잉크 위 끝이 136(f0623) → 170(f0629)으로 따라 내려온다. 공용 곡선(높이 0.22초 cubic-bezier(0.4,0.4,0.3,1) · 폭 0.21초 cubic-bezier(0,0.4,0.05,0.8))은
  시작을 21.332 로 두면 프레임마다 평균 4u(가장 큰 차이 10u, f0625 높이) 안에 맞는다. 다만 f0618(21.364)에는 상자가 아직 없어 그 시작 시각은 녹화 시각과 맞지 않는다 —
  녹화 프레임 시각의 흔들림인지는 미확인. 곡선은 바꾸지 않아도 된다고 본다.
- 닫힘(k014, f0649~f0659): 크기·글자 자리 그대로 흐려지기만 한다(항목 잉크 줄 170..192 · 260..282 · 440..463 그대로).
  글자 진하기(흰 바탕 대비, 항목 1·2·4): f0650 23.970 0.81 · f0652 24.004 0.64 · f0653 24.019 0.53 · f0654 24.036 0.45 · f0655 24.052 0.33 ·
  f0656 24.069 0.20 · f0657 24.085 0.12 · f0658 24.103 0.05 · f0659 24.126 0. 직선으로 맞추면 약 0.175초(23.937 → 24.112).
  공용 값은 0.2초 직선(video1) — 줄일지 판단 바람(두 영상이 다르면 새 영상 video3).
- 바깥을 누르면 닫힌다(공용 투명 막). 항목 넷은 기준에 다음 화면이 없어 눌러도 아무 일 없이 닫히기만 한다(`doNothing`).

## 2. app-nav(`app/routeTransitions.ts`): video3 에서 잰 화면 전환

| 전환 | video3 프레임 · 잰 값 | 지금 앱 | 바라는 것 |
|---|---|---|---|
| 카카오톡 ID로 추가(`/add-friend/id`)에서 나감(k011→k012) | 내용 줄(밑줄 y 271, x 400)이 f0551 18.666 271 → f0552 18.694 +1 → f0553 18.720 +5.5 → f0554 18.744 +30 → f0555 18.767 +47.5 → f0556 18.788 +70 → f0557 18.809 다음 화면 | 움직임 없음(바로 바뀜) | QR·연락처와 같은 "아래로 밀기" — `PUSH_DOWN_PATHS` 에 `/add-friend/id`(·`/add-friend/id/`) 추가 |
| 검색(`/search`)에서 나감(k004→k005) | 검색 칸(#e7e7e7) 위 끝: f0237 10.893 67 → f0238 10.918 67 → f0239 10.943 80(+13) → f0240 10.964 97(+30) → f0241 10.985 128(+61) → f0242 11.007 137(+70) → f0243 11.031 친구 탭. 칸 좌우 끝(25..695)은 그대로 — 화면 전체가 아래로 밀림. 드러난 윗부분은 흰 바탕 | 'swap'(바로 바꾸기, video1 근거) | video3 는 "아래로 밀기"와 같은 꼴(70, 약 0.1초). 어떻게 나갔는지(← · 시스템 뒤로)는 화면에 안 보임. 두 영상이 다르므로 판단 바람 |
| 친구 탭 → 검색 열기(k000→k002) | 친구 탭이 검색 바탕 #f6f6f6 으로 옅어진다. (45,196) 글자 #181818 기준 진행: f0089 6.791 0.41 · f0090 6.810 0.71 · f0091 6.831 0.87 · f0092 6.851 0.96 · f0093 6.872 1 (시작 f0088 6.769). 그 뒤 빈 #f6f6f6 화면이 f0127 8.345 까지(약 1.5초) 있다가 f0128 8.363 에 검색 첫 화면 + 키보드(시스템)가 올라옴 | 바로 바뀜(video1 근거) | 약 0.1초 옅어지며 바뀜. 빈 화면 1.5초는 불러오는 중이라 재현하지 않음(COMMON 4.4) |
| 친구 탭 내 프로필 줄 → `/profile/me`(k015→k017) | 화면 전체가 프로필 바탕 #78858e 로 옅어진다. (500,140) 진행: f0680 24.861 0.40 · f0681 24.881 0.73 · f0682 24.901 0.88 · f0683 24.921 0.955 · f0684 24.941 0.985 · f0685 24.962 1 (시작 f0679 24.842). 상태바 자리는 f0685~f0701 검정, 프로필 내용은 f0703 25.383 에 나타남 | 바로 바뀜 | 약 0.12초 감속하며 옅어짐(프로필 담당과 함께). 내용이 늦게 나오는 것은 불러오는 중 |
| 친구 추가 시트 → 카카오톡 ID(k009→k010) | f0472 → f0473 한 프레임에 바뀜 | `go('/add-friend/id', { replace: true })`, 바로 바뀜 | 그대로 |

## 3. ui(공용 `Pressable` rect): 내 프로필 줄 눌림이 누른 자리에서 퍼진다

- video3 k015(f0667~f0675): 눌림 색(흰 바탕에서 #f6f6f6~#f7f7f7 = 검정 약 3.5%)이 칸(x 31..369 · y 54..156, 영상 ±2) 전체에 한 번에 오지 않고
  왼쪽(누른 자리, 이름 근처)에서 오른쪽으로 퍼진다. y 150 에서 눌림 색의 오른쪽 끝: f0668 24.649 약 204(옅음) → f0669 24.667 225 → f0670 24.682 264 →
  f0671 24.698 301 → f0672 24.720 330 → f0673 24.737 352 → f0674 24.754 367 → f0675 24.770 370(끝). 세로로는 각 열이 칸 높이 전체가 한꺼번에 칠해진다(누른 자리를 중심으로 커지는 원을 칸으로 자른 모양으로 보임).
- 지금: `MyProfile.tsx` 가 공용 `Pressable shape="rect"` 에 `pressColor="rgba(0,0,0,0.035)"` · `pressInDuration={0.1}` 을 주어 칸 전체가 0.1초 동안 진해진다.
- 바라는 것: rect 에도 "누른 자리에서 퍼지는 원" 선택이 생기면 쓰겠다(지금 원 퍼짐은 circle 모양에만 있음 — `ICON_PRESS`). 판단은 ui.

## 4. 총괄: 내 프로필 이름을 누르면 0.4초 늦게 넘어간다(편집 트리거와 겹침)

- 기준: 누름 시작(약 24.65) → 화면 전환 시작 f0680 24.861 — 약 0.2초.
- 앱: 이름 글자는 편집 모드를 켜는 숨은 3번 누름 자리(`EditTrigger`, 다른 탭의 제목 글자와 같은 규칙)라, 이름을 한 번 누르면 `TRIPLE_TAP.gapMs`(0.4초) 동안
  다음 누름을 기다렸다가 `/profile/me` 로 간다. 그림·빈 자리를 누르면 바로 간다. 확인: `compare/_tmp/v3-friends/run/nav-test.mjs`(이름 누름 0.2초 뒤 /friends → 0.9초 뒤 /profile/me).
- 바라는 것: 편집 트리거를 다른 자리로 옮길지, 이 차이를 둘지 판단. 정해지면 친구 쪽(`MyProfile.tsx`)은 따라 고친다.

## 5. 기준에 없는 진입(보고만)

- 친구 줄(친구 목록) → `/profile/<친구 id>`: 총괄 지시로 열었다. 기준에는 친구 줄을 누른 장면이 없다. 편집 모드에서는 친구 시트가 열린다(누름을 Editable 이 먼저 받음).

## 6. data(`seed/shapes.ts` · `seed/index.ts` · `seed.test.ts`) · feed(`seed/feed.ts`): 친구 탭 기본 더미를 #01 꼴로 (1차 수정, 2026-12-11)

- 검수에서 나온 것: 기본 더미가 옛 기준(업데이트 프로필 13 · 생일 5줄 모두 "오늘")과 새 기준(#01 보험 배너 · NICE 광고 칸 · 추천친구 34)이 섞여 있다.
  #01 은 업데이트 프로필 17, 생일 "오늘" 1줄 + "어제" 4줄이다. 지금은 새 캡처(`friends-v3-*`)가 첫 단계에서 편집 손잡이로 #01 꼴을 넣는다(명세 friends.md 9.4).
- friends 쪽(`seed/friends.ts`)만으로 바꾸지 못하는 까닭:
  1. 생일 "어제"를 더미에 적을 칸이 없다. `FriendSeed`(shapes.ts 18행)에는 `birthdayToday` 만 있고, index.ts 83행은 `monthDayOf(now)` 만 찍는다.
  2. `seed.test.ts` 가 지금 더미를 못박고 있다: 58행(업데이트 13), 59행(오늘 생일 5), 208~220행(오늘 생일 5명의 이름 · 얼굴), 225~226행(업데이트 앞 다섯의 순서 · 1번 id).
  3. 업데이트 1번(`FRIEND_ID.updatedFirst`, 지금 사진 그림)은 소식 게시물 1 · 2 의 쓴 사람이다(feed.ts 4 · 25 · 29행, seed.test.ts 347~356행).
     #01 · #02 · video3 f0677 의 업데이트 1번 그림은 파랑 기본 그림이라, 더미를 바꾸면 소식 화면의 그림도 바뀐다.
- 바라는 것:
  - data: `FriendSeed` 에 지난 생일 칸(예: `birthdayDaysAgo?: number`)을 두고 index.ts 에서 `monthDayOf(now − 그 날 수)` 로 찍기. 이름 · 꼴은 data 판단.
    칸이 생기면 friends 가 `seed/friends.ts` 를 #01 꼴(업데이트 17 · 오늘 1 · 어제 4 · 1번 파랑 기본 그림)로 바꾸고, 옛 기준 검사
    (`friends-top` · `friends-birthday-end` · `friends-list-head` · `friends-index-hold` · `friends-loading-*`, friend-add 의 옛 캡처)는 첫 단계에서 옛 꼴을 넣게 고친다.
    그때 seed.test.ts 의 위 행을 새 수에 맞춰 주기(data 파일).
  - feed: 업데이트 1번 친구가 파랑 기본 그림이 되어도 되는지, 아니면 게시물 1 · 2 의 쓴 사람을 다른 친구로 옮길지 판단.
- 이번에 friends 안에서 한 것: 새 캡처 셋(`friends-v3-top` · `friends-v3-menu` · `friends-v3-press-my-profile`)의 첫 단계에서 업데이트 1번 그림을
  `{ kind: 'default', tone: 'blue' }` 로 넣고, 그 자리 가림(26,548,102,106)을 뺐다. 기준과 캡처의 잉크(31..122 × 557..648) · 빨간 점(105..122 × 557..569)이 같다.

## 통합 처리 (2026-12-11, 통합 담당)

1 일부 처리: 항목 글자 #191919, 닫힘 0.175초(motion.ts POPOVER). 위 여백 `pt-5` 는 넣어 보니 겹침이 나빠져(friends-v3-menu 1.53 → 1.66, ui-popover 4.01 → 4.34) 4 로 되돌림 — #191919 만이면 1.52 · 4.04. 그림자 다시 맞추기는 보류(값 표만 있어 맞춤 작업이 남음 — STATUS 남은 차이).
2 처리: 카카오톡 ID 에서 나감·검색에서 나감 = 아래로 밀기 + 자리 잡기(검색은 video3 를 따름), 친구 탭 → 검색·내 프로필 = 옅어지며 나타남, 시트 → ID = 바로.
3 보류: rect 누름의 "누른 자리에서 퍼지는 원"은 공용 Pressable 의 새 기능이라 ui 다음 단계로. · 4 미처리: 편집 트리거 자리는 총괄·사용자 판단.
5 기록: 친구 줄 → 친구 프로필은 기준이 없어 움직임 없음(미확인). · 6 보류: `birthdayDaysAgo` 칸 · 더미 #01 꼴은 data·friends·feed 가 함께 바꿀 일이라 다음 단계로.

## 7. feed · 총괄: 소식 보기의 흐린 그림 셋 (최종 검수 뒤, 2026-12-11, friends 최종 수정)

- 최종 검수(major, 구역을 friends 로 적음): 시작 화면 다음 첫 화면인 소식 보기(`/friends?view=feed`)가 영상 프레임에서 자른 그림 셋을 쓴다 — COMMON 1.3 · HANDOFF 2절 9 위반.
  소식 본문(`FeedPanel` · `FeedBanner` · `AdPostCard`)과 그 내용 파일 · 자산은 feed 담당 파일이고 friends 구역(고칠 수 있는 파일)에 없어서 여기서 고치지 않았다.
  친구 탭(`FriendsTab.tsx`)은 `<FeedPanel />` 을 값 없이 그리기만 해서 friends 안에서 바꿀 길이 없다.
- 다시 잰 것(`compare/_tmp/v3-friends/fix2/verify.mjs`, 평균 차 0~255):

| 자산 | 자른 곳(feed 명세 5절) | 그 자리를 다시 자른 것과의 차 | HD 짝 |
|---|---|---|---|
| `app/public/assets/feed/ad-banner-bmart-feed.png` 660×187 | video1 t006 30,262,660,187 | 0.000 | 1980×561 — 1배를 lanczos 3배로 키운 것과 차 2.161(1배를 키운 그림) |
| `app/public/assets/feed/ad-post-logo.png` 69×69 | video1@22.42 30,202,69,69 | 0.000 | 207×207 — 차 1.510 |
| `app/public/assets/feed/ad-post-image.png` 660×660 | video1@22.42 30,294,660,660 | 0.000 | 1980×1980 — 차 2.302 |

  셋 다 480×1066 영상의 1.5배 확대본을 그대로 자른 그림이고 HD 짝도 그것을 키운 것이라 APK 에서도 흐리다.
- 대신 쓸 것:
  - 배너 → `/assets/friends/ad-banner-bmart.png`(friends 자산: `reference/screenshots/friends.jpg` 30,262,660,187 정확 자름, 차 0.000.
    HD 짝 `app/assets-hd/friends/ad-banner-bmart.png` 1980×561 — 1배 lanczos 3배와 차 0.471).
    근거: video1@20.4 는 소식 보기(칩 "소식" 선택 · 상단바 네모 +)이고 배너 자리에 친구 보기와 같은 "돈워리 B마트" 배너가 있다.
    배너 자리(30,262,660,187)의 평균 차: friends.jpg 배너와 15.6, t006 배너와 68.9(0 이 아닌 것은 영상 번짐과 움직이는 바구니 그림).
    제안 값으로 찍어 video1@20.4 와 겹친 그림(`compare/_tmp/v3-friends/fix2/sim/feed-top.sim@20.4.anaglyph.png`)에서 상자 · 네 모서리 · "돈워리 B마트" 글자는 어긋남이 없고 오른쪽 바구니 그림만 다르다.
    feed 명세 1.A(87행)도 "video1@20.4 의 소식 보기에서는 친구 보기와 같은 그림"이라고 적어 두었다. 스크린샷 3 · 영상 3 에는 소식 보기가 없다(새 자료로 정할 수 없음).
    다른 길은 같은 크기 · 모서리(660×187, 반지름 22)의 회색 빈 자리(`src: ''` — `FeedBanner` 가 이미 그린다).
  - 광고 게시물의 로고 · 그림 → `logoSrc: ''`, `imageSrc: ''`. 소식 화면은 스크린샷(옛 9장 · 스크린샷 3 33장) 어디에도 없다.
    그림 자리는 지금 코드대로 회색(#f4f4f4) 660×660. 로고 자리는 지금 코드(`AdPostCard`: "로고 자리는 비워 둔다")대로면 흰 칸이라 보이지 않는다 —
    COMMON 1.3 의 "같은 크기 · 모서리의 빈 자리"로 보이게 69×69 회색 자리를 둘지는 feed 판단. 둘 다 편집 모드의 광고 게시물 시트(광고주 로고 · 광고 그림)로 바꿔 넣을 수 있다.
- 바꿀 곳(제안):
  1. `app/src/screens/feed/content.ts`: `FEED_BANNER.src` → `'/assets/friends/ad-banner-bmart.png'`(그 위 주석 "t006 30,262,660,187" → "friends.jpg 30,262,660,187 — video1@20.4 소식 보기의 같은 배너"),
     `FEED_ADS[0].logoSrc` · `imageSrc` → `''`, 머리 주석의 "글자 · 그림은 기준에 보이는 그대로"를 "글자만"으로.
     feed 시험(`feedSheets.test.ts` 91 · 104 · 106행, `feedItems.test.ts`)은 두 칸이 빈 글자여도 그대로 통과하는 꼴이다(경로를 못박은 시험 없음 — grep 0건).
  2. 안 쓰게 되는 `app/public/assets/feed/` 의 `ad-banner-bmart-feed.png` · `ad-post-logo.png` · `ad-post-image.png` 와 `app/assets-hd/feed/` 의 같은 이름 셋 → `_removed/2026-12-11/` 같은 경로로(README 에 한 줄).
     옮기기 전 이름 찾기: 지금 `app/src` 에서 쓰는 곳은 `feed/content.ts` 23 · 54 · 55행뿐.
  3. `tools/specs/feed.json` 가림 더하기. feed 파일을 고치지 않고 편집 손잡이(`window.__talkEdit.setContent('feed.banner' · 'feed.ads', 제안 값)`)로 넣어 찍어 본 값(`compare/_tmp/v3-friends/fix2/simfeed.mjs`, 결과 `…/fix2/sim/`):

| 캡처(기준) | 지금(= 기준값) | 바꾼 뒤 가림 없이 | 더할 가림 | 가린 뒤 |
|---|---|---|---|---|
| `feed-top`(t006) | 2.56 | 16.42 | `[28,260,664,191]` "t006 은 다른 광고 그림(배민B마트 — 영상에만 있음). 앱은 video1@20.4 소식 보기의 배너(스크린샷에서 자름)" | 2.94 |
| `feed-ad-top`(video1@21.87) | 2.47 | 51.53 | `[28,877,73,73]` 광고주 로고 자리, `[28,968,664,499]` 광고 그림 자리(영상에만 있는 그림 → 빈 자리) | 1.77 |
| `feed-ad-full`(video1@22.42) | 1.48 | 46.07 | `[28,200,73,73]`, `[28,292,664,664]` (같은 까닭) | 2.31 |
| `feed-ad-bottom`(t022) | 2.84 | 17.86 | `[28,48,664,115]` 광고 그림 아랫부분(같은 까닭) | 2.49 |

     (검수 뒤 고침: `feed-ad-top` 의 `[28,968,664,499]` 는 하단 탭 안내 말풍선까지 덮어, 말풍선 둘레 9조각으로 나눴다 → 1.77 대신 2.99. 맨 아래 "검수 뒤 수정", feed 명세 8.2)
     `feed-ad-full` 이 0.83%p 나빠지는 것은 지금은 바로 그 프레임에서 자른 그림이 같은 프레임과 겹쳐 맞던 660×660 자리를 가리게 되어 남은 차이의 몫이 커져서다.
     잰 자리: 바꾼 캡처의 x 360 세로줄에서 회색 자리 970..1466(`feed-ad-top`, 1408..1444 는 말풍선), 294..953(`feed-ad-full`), ~161 까지(`feed-ad-bottom`). 로고 자리는 feed 명세 1.B(21.87초 30,879,69,69)와 5절(22.42초 30,202,69,69).
     배너 자리 · 모서리를 가리지 않고 보고 싶으면 video1@20.4 를 기준으로 하는 캡처를 더할 수 있다(`feed-top` 과 같은 단계 · 가림으로 5.92% — 배너 줄 300..400 에서 18.5% 는 움직이는 바구니 그림).
  4. `docs/spec/feed.md` 1.A 배너 행 · 87행, 1.B · 1.C 의 로고 · 그림 행, 5절 자산 표(셋을 빼고 `(재사용) ad-banner-bmart.png` 를 배너 기본값으로), 7절. `docs/api/feed.md` 31행(`feed.banner` 기본값) · `FEED_ADS` 설명.
  5. 총괄: `docs/STATUS.md` "스크린샷이 있어야 채울 것"에 두 줄 — "소식 광고 게시물 | video1@21.87 · @22.42 · t022 | 광고주 로고 · 광고 그림",
     "소식 배너(t005 · t006 의 배민B마트 광고) | video1 t006 | 그 그림(그 전까지 친구 보기 옛 배너 돈워리 B마트를 씀)".
- 확인할 것: 빈 계정은 시작 화면 다음(`/friends?view=feed`) 맨 위에 이 배너만 보인다(검수 캡처 `compare/_tmp/v3-qa-규칙/empty/friends-feed.png`).
  광고 게시물은 게시물이 2개 이상일 때만 끼므로(`FEED_ADS` position 2) 빈 계정에는 없고 예시 데이터에서 보인다.
- friends 쪽에서 한 것: `ad-banner-bmart.png` 와 HD 짝을 지우지 않고 두며(friends 명세 5절), 위 값을 다시 쟀다. friends 코드 · 자산은 바꾸지 않았다.

## 후속 2026-12-11 (feed-friends 갈래 — 최종 검수 뒤 후속)

### 처리한 것(구역 안)

- 7 처리: `feed/content.ts` `FEED_BANNER.src` → `'/assets/friends/ad-banner-bmart.png'`, `FEED_ADS[0]` `logoSrc` · `imageSrc` → `''`.
  로고 칸도 69 × 69 회색(#f4f4f4) 빈 자리로 보이게 했다(`AdPostCard.tsx`, `feed-ad-logo-slot` · 그림 칸 `feed-ad-image-slot`). 편집 모드 광고 게시물 시트로 둘 다 채울 수 있음을 확인.
  `tools/specs/feed.json` 가림은 7 표 그대로(이유 적음) + 새 캡처 `feed-top-banner`(video1@20.8 — 7 의 20.4 대신: 20.4초는 배너 글자가 옅게 나타나는 중이라 다 나온 20.8초로). feed 명세 1.A · 1.B · 1.C · 5 · 7 · 8.1, api/feed.md.
- 상단바 선물 그림 4배(`app/assets-hd/friends/topbar-gift.png`)를 기준 모양대로 다시 그림(friends 명세 9.8.1).
- 친구 탭 다시 들어옴(video3 k113) 상태: 플래그 `friendsLoading='banner-v3'`, 캡처 `friends-v3-reload-white`(f4420) · `friends-v3-reload-fade`(f4437) (friends 명세 9.8.2).
- 톱니 메뉴 "전체 설정" → `/settings`(기준 영상에는 없는 진입, 웹 근거 — friends 명세 9.8.3). 나머지 세 항목은 그대로.

### 옮긴 것(`_removed/2026-12-11/README.md` 에 적어 주세요 — 이 파일은 통합 담당 몫)

| 옮긴 파일(같은 경로로 `_removed/2026-12-11/` 아래) | 까닭 | 옮기기 전 이름 찾기 |
|---|---|---|
| `app/public/assets/feed/ad-banner-bmart-feed.png` · `app/assets-hd/feed/ad-banner-bmart-feed.png` | 영상(t006)에서 자른 흐린 배너 — friends.jpg 배너로 바꿈 | app/src · app/index.html · app/scripts · tools/specs 에서 0회 |
| `app/public/assets/feed/ad-post-logo.png` · `app/assets-hd/feed/ad-post-logo.png` | 영상(@22.42)에서 자른 흐린 로고 — 빈 자리로 바꿈 | 0회 |
| `app/public/assets/feed/ad-post-image.png` · `app/assets-hd/feed/ad-post-image.png` | 영상(@22.42)에서 자른 흐린 광고 그림 — 빈 자리로 바꿈 | 0회 |
| `app/public/assets/feed/topbar-badge-feed.png` · `app/assets-hd/feed/topbar-badge-feed.png` | 영상(t006)에서 자른 그림, 앱에서 쓰지 않음 | 0회 |
| `app/assets-hd/friends/topbar-gift.png`(옛 4배) | 기준과 모양이 다른 4배 그림 — 같은 경로에 새로 그린 4배를 둠(옛 것은 바이트 그대로 옮김) | (같은 이름으로 바뀜) |
| `app/assets-hd/friends/topbar-coupon.png`(옛 HD 144×144, 검수 뒤 옮김) | 1배를 lanczos 3배로 키우기만 한 흐린 그림 — 같은 경로에 새로 그린 4배(192×192 벡터, friends 명세 9.8.5)를 둠(옛 것은 바이트 그대로 옮김, `cmp` 같음) | (같은 이름으로 바뀜 — 1배 `TOPBAR_COUPON_SRC` 는 그대로 씀) |

`app/public/assets/feed/` · `app/assets-hd/feed/` 는 이제 비어 있다(`app/scripts/apply-hd-assets.mjs` 는 빈 폴더여도 됨).

### 총괄에게

1. `docs/STATUS.md` "스크린샷이 있어야 채울 것"에 두 줄(7-5 그대로):
   "소식 광고 게시물 | video1@21.87 · @22.42 · t022 | 광고주 로고 · 광고 그림",
   "소식 배너(t005 · t006 의 배민B마트 광고) | video1 t006 | 그 그림(그 전까지 친구 보기 옛 배너 돈워리 B마트를 씀)".
2. 기준값(`compare/_baseline-video3.json`)에 더하거나 바꿀 값:
   - feed: `feed-top` 2.56 → 2.94(+0.38), `feed-ad-full` 1.48 → 2.31(+0.83) — 둘 다 가림 밖 다른 화소 수는 그대로이고 가린 자리(옛 그림이 같은 프레임에서 잘라 맞던 곳)만큼 분모가 줄어서다(feed 명세 8.1).
     `feed-ad-top` 2.47 → **2.99**(+0.52 — 검수 뒤 고침: 처음 1.77 은 그림 가림이 하단 탭 안내 말풍선까지 덮은 값. 말풍선을 다시 비교에 넣으니 그 글자 가장자리(영상 번짐 · 글꼴)의 다른 화소가 줄어든 분모에서 두 배 몫이 됐다 — feed 명세 8.2),
     `feed-ad-bottom` 2.84 → 2.49, 새 `feed-top-banner` 4.79. 나머지 넷 그대로.
   - friends: 있던 10개 그대로, 새 `friends-v3-reload-white` 1.97(멈추는 때를 f4420 의 바른 시각 134.5 로 고쳐도 같음) · `friends-v3-reload-fade` 2.10.
3. app-nav(공용 `app/src/app/routeTransitions.ts`, 구역 밖): 친구 탭 → 설정(`/friends` → `/settings`)으로 갈 때 움직임이 없다(지금은 `/more` → `/settings` 만 올라오기 `RISE_MOTION`).
   이 길은 기준 영상에 없어(웹 근거로 연 진입) 움직임 자료가 없다 — 더보기 → 설정과 같게 할지 판단해 주세요. 뒤로 나가는 움직임은 `/settings` 에서 나가는 쪽 규칙(아래로 밀기)이라 그대로 맞는다.
4. (처리함 — 검수 뒤) `topbar-coupon.png` 의 HD 는 1배를 lanczos 3배로 키운 흐린 그림(144×144)이었다. 4배(192×192) 벡터로 다시 그렸고 옛 것은 `_removed/2026-12-11/` 로 옮겼다(위 "옮긴 것", friends 명세 9.8.5).
5. `--empty` 검사: 새 friends 캡처 둘은 `friends-v3-top` · `-menu` · `-press-my-profile` 처럼 첫 단계(없는 친구 `friend-birthday-1`)에서 멈춘다. 플래그 화면 자체는 빈 계정에서 페이지 오류 0.


### 검수 뒤 수정(2026-12-11, feed-friends 갈래 — 검수 minor 넷)

| 지적 | 처리(구역 안) | 근거 · 값 |
|---|---|---|
| `friends-v3-reload-white` 를 멈추는 83.5ms 는 f4419 의 시각, f4430 은 흰 자리가 아님 | `bannerReveal.ts` `BANNER_REVEAL_AT.f4420` 134.5, `tools/specs/friends.json` `currentTime = 134.5`, 명세 9.8.2 흰 자리 f4416~f4429 | `frame-times.csv` n 번째 줄 = f(n−1): f4420 164.766733(+134.5ms). 배너 자리 흰 화소 f4429 100% · f4430 85.0%. 값 1.97 그대로(friends 명세 9.8.5) |
| `topbar-coupon.png` HD 가 1배를 키우기만 한 흐린 그림 | 192×192 벡터 4배로 다시 그림, 옛 것은 `_removed/2026-12-11/` | 줄여 견준 차 lanczos3 3.254(옛 HD 2.498 은 1배를 키운 것이라 돌아오는 값), 겹쳐 잰 가장자리 차 0.38 이하(friends 명세 9.8.5) |
| `feed-ad-top` 그림 가림이 하단 탭 안내 말풍선까지 덮음 | 가림을 말풍선 둘레 9조각으로 나눔(말풍선 알약 · 꼬리는 비교) | 1.77 → 2.99 — 위 "총괄에게" 2, feed 명세 8.2 |
| 옛 기본 그림 경로가 저장된 값 · 백업이면 깨진 그림 | `feed/content.ts` `sanitizeBanner`(새) · `sanitizeAds` 가 옛 경로를 지금 기본값으로 읽음(배너 → friends 배너, 로고 · 그림 → 빈 자리). `FeedBanner` · 배너 시트가 `sanitizeBanner` 를 씀 | 옛 값을 넣어 찍어도 배너는 기본 배너와 화소가 같고 로고 · 그림은 #f4f4f4 빈 자리, 옮긴 파일 요청 0(feed 명세 8.2, api/feed.md 2절) |

- 참고(구역 밖, 고치지 않음): `app/android/app/src/main/assets/public/` 은 git 이 무시하는 옛 빌드 결과다. 지금 그 안에 옮긴 feed 그림 다섯 장과 옛 기본값이 든 `FriendsTab-*.js` 가 남아 있다.
  다음 APK 빌드(`npm run build` → `hd-assets` → Capacitor 복사)에서 새 `dist` 로 바뀌어야 한다 — APK 를 만들 때 그 폴더에 옛 그림이 남지 않는지 확인해 주세요.

## 통합 처리 (2026-12-11 후속, 통합 담당)

- 옮긴 것 10개(feed 8 · topbar-gift · topbar-coupon 옛 HD): `_removed/2026-12-11/README.md` "후속" 절에 까닭 · 이름 찾기 · 되돌리는 법을 적었다.
  feed 이름은 `feed/content.ts` 의 옛 경로 상수(RETIRED_*)와 그 시험에만 남아 있고, 소식 보기를 예시 · 빈 계정으로 열어 옮긴 그림 요청 0건 · HTTP 4xx 0건을 확인했다(`compare/_tmp/fu-integrate/empty-check.mjs`).
- 총괄에게 1: STATUS "스크린샷이 있어야 채울 것"에 두 줄을 넣었다. · 2: 새 기준값 `compare/_baseline-video3b.json` 에 feed(feed-top 2.94 · feed-top-banner 4.79 · feed-ad-top 2.99 · feed-ad-full 2.31 · feed-ad-bottom 2.49)와
  friends 새 둘(friends-v3-reload-white 1.97 · friends-v3-reload-fade 2.10)을 넣고, 앞 기준보다 0.3%p 넘게 높은 셋(feed-top · feed-ad-top · feed-ad-full)의 까닭을 STATUS "남은 차이"에 적었다.
- 3(친구 탭 → 설정 움직임): **넣지 않음**(바로 바뀜 그대로). 친구 탭에서 여는 다른 화면(검색 · 내 프로필)은 옅어지며 나타나고(video3) 더보기 → 설정은 올라오기라,
  이 앱은 같은 화면도 어디서 여느냐에 따라 움직임이 다르다(방 → 친구 프로필은 올라오기, 친구 탭 → 내 프로필은 옅어지기). 그래서 친구 탭 → 설정이 어느 쪽인지 정할 근거가 없다 — STATUS "미확인"(친구 줄 → 친구 프로필과 같은 다룸).
- 요청서 3(내 프로필 줄 퍼짐): 공용 `rectFrom="pointer"` 를 `MyProfile.tsx` 에 켰다(docs/requests/video3-chrome.md 통합 처리 2).
- 참고(APK 옛 빌드 복사본): 할 일 없음. Capacitor 의 복사(`npx cap sync`/`copy`)는 `app/android/app/src/main/assets/public` 을 **지운 뒤** 새 `dist` 를 복사한다
  (`app/node_modules/@capacitor/cli/dist/tasks/copy.js` `copyWebDir`: `remove(nativeAbsDir)` → `copy(webAbsDir, nativeAbsDir)`). GitHub Actions 는 새로 받은 저장소에서 빌드하고 이 폴더는 git 이 무시한다(`app/android/.gitignore` 96행).
