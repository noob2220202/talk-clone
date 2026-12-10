# chrome 의 요청

탭 화면 공통 틀(chrome)을 손보다가 다른 구역에 필요해 보인 것. 직접 고치지 않았다. 근거는 `docs/spec/chrome.md`.

(옛 1번 "shop: 쇼핑 탭 머리 영역을 새 공용 기능으로 바꾸기" 는 범위 축소로 쇼핑 탭을 만들지 않게 되어 거둬들였다. 그 공용 기능 — `subBarPlacement`, `ChipTabs rowHeight`, `ChipTag` — 도 지웠다.)

## 2. ui: Pressable(circle) 의 움직임을 영상 값에 가깝게 — 처리됨

- ui 후속 작업에서 `circleFrom="pointer"`, `circleGrowDuration`·`circleGrowEase`, `pressOutEase`, `pressMinDuration` 이 생겼다(docs/api/ui.md "Pressable").
- chrome 이 잰 값을 넣었다(`components/chrome/MainAppBar.tsx`): 지름 76 · `circleFrom="pointer"` · 커짐 0.24초 cubic-bezier(0.2, 0.8, 0.5, 1)(맞춤값) · 진하기 0.07초 · 최소 0.25초 · 옅어짐 0.1초 직선.
  근거 표는 명세 2절 "누를 때 회색 원". 더 요청할 것은 없다.

## 3. data(선택): 앱을 켠 첫 프레임부터 맞는 채팅 배지 — 처리됨(2026-12-10, data 의 getUnreadTotalSnapshot() 을 탭 배지의 첫 값으로 씀 — 124 를 박아 둔 값은 지움, components/chrome/tabBadges.ts)

- 무엇을: `prepareData()` 가 끝날 때 안 읽은 수 합계(오픈채팅 제외 — `useUnreadTotal` 과 같은 규칙)를 한 번 읽어 두고, 동기로 꺼내는 함수(예: `getUnreadTotalSnapshot(): number`)를 주면 TabLayout 이 첫 그림부터 그 값을 쓴다.
- 왜: 지금은 `useUnreadTotal()` 이 처음 읽히기 전(`undefined`)에 탭 배지가 기본값 124 를 보여 준다. 다시 잰 값(2026-12-09, 개발 서버, `seedState=video`, `/friends` 로 열기):
  저장소가 있을 때 124 가 225ms 보였다가 128, 저장소를 처음 심을 때 298ms(앞서 잰 49ms·323ms 보다 길다 — 개발 서버·친구 목록 읽기가 바쁠수록 늦다). 기본 상태(124)에서는 값이 같아 안 보인다.
  나중에 빈 계정으로 시작하면(ARCHITECTURE 10.1절) 켤 때마다 124 가 잠깐 보였다가 사라지게 된다.
  같은 규칙을 chrome 이 저장소를 직접 읽어 다시 짜면 "오픈채팅은 세지 않는다" 같은 규칙이 두 곳에 생기므로 data 쪽에 부탁한다.
- 그 사이에는: 0 으로 숨었다 나타나는 깜빡임은 없다(처음 읽기 전에는 기본값을 그대로 둔다).

## 4. 총괄(index.css): 쓰지 않는 색 이름 `--color-surface-gray` — 처리됨(총괄이 지움)

- 무엇을: `app/src/index.css` 의 `--color-surface-gray: #f5f5f5`(더보기 본문 바탕)를 지워도 된다.
- 왜: 더보기 탭을 만들지 않게 되어(COMMON 1.7) `bg-surface-gray` 를 쓰는 곳이 없다(app/src 전체 검색). TabScreen 주석·api 문서의 "더보기는 bg-surface-gray" 예도 뺐다.
- 그 사이에는: 남아 있어도 아무 영향이 없다.
- 뒤처리(shared-fix, 2026-12-10): docs/api/chrome.md 6절과 docs/spec/chrome.md 8절에 남아 있던 `surface-gray` 줄도 지웠다.

## 5. chats·feed: 탭 본문 스크롤 막대 — 처리됨(docs/requests/chats.md 4·feed.md 2 의 답)

- 한 것: `TabScreen` 이 오른쪽 스크롤 막대를 저절로 그린다(`components/chrome/TabScrollBar.tsx`). 화면 담당이 할 일은 없다.
  video1 원본 프레임에서 다시 쟀다(명세 docs/spec/chrome.md 4.1절): 폭 8.5(x 711.5..720), 검정 31%(흰 바탕 #b0b0b0), 끝 네모,
  길이 = 1467 × 1467 ÷ 내용 길이(가장 짧을 때 16.5), 트랙은 머리 영역 바로 아래에서 시작해 머리 영역과 함께 올라감,
  스크롤하면 바로 보이고 마지막 스크롤 0.4초 뒤 0.25초 동안 옅어짐. 친구 목록·소식 보기에도 같은 막대가 있다(친구 9.6~11.5초, 소식 19~25초).
- 쓰는 법·플래그: docs/api/chrome.md "스크롤 막대". 검사용 플래그 `tabScrollBar`: `"show"`(늘 보임)·`"hide"`(안 그림).
- 막대 길이는 내용 길이로 정해지므로 더미 목록이 기준보다 짧으면 막대가 길다(채팅 전체 422.5 ↔ 기준 약 127, 안읽음 527.5 ↔ 약 318, 소식 347 ↔ 369~214, 친구 16.5 ↔ 16.5).
  - chats: `chats-scrolled`(t077)는 지금처럼 플래그 없이 두는 것이 낫다. 스크롤 뒤 0.6초 넘어 찍으므로 막대가 거의 사라져(진하기 0.2 이하, 허용 오차 안) 수치가 그대로다(6.13% → 6.13%).
    플래그를 켜면 막대가 520..943 에 생겨 기준(168..292.5)과 겹치지 않아 6.51% 로 나빠진다. 기준에만 있는 막대(712..720)는 차이로 남는다.
  - feed: `tools/specs/feed.json` 의 막대 자리 가림(x 704..720)을 그대로 두면 된다(위와 같은 까닭으로 길이·위치가 다름).
- 확인: `node tools/check.mjs chrome friends-scrollbar-top` 3.47% · `friends-scrollbar-header` 2.67%(막대 둘레만 비교, 남은 것은 영상 확대로 반쯤 칠해진 끝 화소).
  chats·feed·friends 묶음의 모든 캡처는 막대를 그려도 수치가 그대로였다(막대를 끈 것과 나란히 찍어 비교).

## 6. friends: TabScreen 에 "본문 위에 떠 있는 것" 자리 — 처리됨(docs/requests/friends.md 2 의 답)

- 한 것: `TabScreen` 의 `overlay?: ReactNode` prop 과 `useTabOverlayRoot()`(`@/components/chrome/tabScroller`, 포털 자리). 쓰는 법은 docs/api/chrome.md "본문 위에 떠 있는 것".
- 화면 담당이 할 것(friends): `screens/friends/IndexBar.tsx` 의 `const host = scroller?.parentElement` 를 `const host = useTabOverlayRoot()` 로 바꾼다.
  기준 상자(TabScreen 바탕, 화면 좌표 그대로)·z-5 가 지금과 같아 그림은 바뀌지 않는다. 바꾸기 전까지도 지금 방식이 그대로 동작한다(스크롤 요소의 부모는 여전히 바탕 상자).


## 7. friends: 색인 막대로 목록을 위로 옮길 때 머리 영역이 다시 내려오지 않게 (friends, 2026-12-10) — 처리됨(2026-12-10, tabScroller.ts 의 useTabScrollTo 로 머리 영역을 숨은 만큼 둠, IndexBar 의 글자 이동이 그것을 부름. 맨 위로 미끄러질 때는 그대로 내려옴)

- 무엇을: 화면이 코드로 스크롤을 옮길 때(친구 색인 막대 `IndexBar` 가 `scroller.scrollTop = …` 로 그 글자의 첫 줄로 옮김) 머리 영역을 지금 숨은 만큼 그대로 두는 방법.
  예) `tabScroller` 쪽에 `scrollTabTo(top, { header: 'keep' })` 같은 함수, 또는 다음 스크롤 이벤트 하나를 "사람이 한 것이 아님"으로 처리하는 손잡이(지금의 `programmaticScrollRef` 는 되살리기용이라 머리 영역을 다 보이게(hidden 0) 한다).
- 왜: video1 의 색인 끌기는 아래(#)에서 위(ㄱ)로 끄는데 t014~t017 내내 머리 영역이 숨은 채이고 그 글자의 첫 줄 아바타가 y 22 에 있다(명세 friends.md 3절).
  지금 앱은 위쪽 글자로 갈 때마다 "위로 스크롤하면 그만큼 다시 내려온다"(TabScreen) 규칙으로 머리 영역이 다 내려와, 그 글자의 첫 줄 두 개 남짓(203)이 머리 영역에 가린다
  (2026-12-10 도구로 'ㅎ' → 'ㅇ' 으로 끌어 봄: 상단바·칩이 보이고 'ㅇ' 칸 1·2번 줄이 그 밑에 숨음). 'ㄱ' 칸 위로 끌어 맨 위로 미끄러질 때는 지금처럼 내려오는 것이 맞다(t018 ≈ 19.0초가 그 중간 모습).
- 그 사이에는: 검사 캡처 `friends-index-hold` 는 플래그로 처음부터 누른 상태(맨 위에서 아래로 한 번 옮김)라 머리 영역이 숨어 있어 수치에는 드러나지 않는다. 손가락으로 위로 끌 때만 다르다.
