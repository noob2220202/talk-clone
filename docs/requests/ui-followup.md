# ui-followup 의 요청

공용 부품(ui) 후속 작업 중 다른 구역에 필요해 보인 것. 직접 고치지 않았다.

## 1. chrome: 상단바 아이콘 눌림 원에 새 Pressable props 를 쓰기 (docs/requests/chrome.md 2 의 답) — 처리됨(2026-12-10, MainAppBar 가 씀. 값을 ICON_PRESS 한 곳으로 모으기는 docs/requests/ui.md 3)

- 무엇을: `MainAppBar` 의 `Pressable`(circle)에 `circleFrom="pointer"`, `circleGrowDuration`, `pressInDuration`, `pressOutDuration`, `pressOutEase`, `pressMinDuration`(필요하면 `circleStartSize`, `circleGrowEase`)을 준다. 값은 docs/spec/chrome.md 2절 "누를 때 회색 원"(또는 chrome 후속이 다시 잰 값).
- 왜: chrome.md 2 의 네 가지(누른 자리에서 시작 / 다 커지기까지 130~160ms / 떼면 90~100ms 동안 처음 빨리·나중 천천히 / 짧게 눌러도 다 커진 뒤 옅어짐)를 부품이 할 수 있게 했다. 다른 화면들이 같은 부품의 기본 동작을 이미 쓰고 있어 기본값은 바꾸지 않고 props 로 고르게 했다. 예시 값과 쓰는 법은 docs/api/ui.md "Pressable", 움직임은 갤러리 `press` 의 오른쪽 위 원(`g-press-pointer`).
- 그 사이에는: 지금처럼 기본 동작(가운데에서 커짐, 65ms / 70ms 직선).
- 상태(이 작업 끝에 다시 봄): chrome 후속이 이미 `MainAppBar` 에 썼다(circleFrom="pointer", 0.24초 곡선, pressMinDuration 등).
  채팅 탭 톱니를 가운데 −14 에서 짧게(80ms) 눌러 매 프레임 재 보니 원이 누른 자리(−12.4)에서 시작해 가운데로 옮겨 가며 76 까지 커지고, 누른 뒤 약 0.27초부터 0.1초 동안 옅어졌다. 오류 없음. 더 할 일 없음.

## 2. 총괄(또는 measure-friends): 요청서의 개인정보 지우기 — 처리됨(자리 표기로 바꿈)

- 무엇을: docs/requests/measure-friends.md 4번(ui, Avatar)의 파랑 기본 그림 근거 자리에 기준 화면 친구 목록의 이름(3자)이 그대로 적혀 있다. `friends.jpg (30,1067) 90 상자` 같은 자리 표기로 바꿔 달라.
- 왜: docs/agents/COMMON.md 1.2(사람 이름은 문서에도 옮기지 않음). 이 요청서와 ui 의 문서에는 그 이름을 옮기지 않았다.

## 3. 총괄: 범위 축소 뒤 쓰는 화면이 없는 공용 부품을 지울지 — 처리됨(shared-fix, 2026-12-10)

- 무엇을: `components/overlay/BottomSheet`(첨부 시트용), Avatar 의 `openchat` 종류와 `data/avatar.ts` 의 `OpenChatTone`(지금 탭용), Badge 의 `new`(N, 지금 탭용).
- 왜: 이번 작업 지시가 "이미 있는 이름·props·동작은 바꾸지 말고 더하기만" 이라 남겨 두었다. 갤러리 장면과 검사 캡처(`bottomsheet`, `avatar-openchat`)만 지웠다. 지금은 쓰는 곳이 없다(app/src 에서 찾아봄).
- 처리: 총괄 결정대로 Avatar `openchat`·`OpenChatTone`·Badge `new` 를 지웠다(갤러리 `badge` 장면의 N 도 뺌). 지우기 전에 app/src·갤러리·tools/specs 에서 쓰는 곳이 없음을 다시 확인했다.
  `BottomSheet` 는 남긴다(docs/EDITING.md 1절: 편집 시트가 그 위에 만들어짐). docs/api/ui.md·docs/spec/ui.md 도 고쳤다. 타입 검사·린트 오류 없음.

## 4. friend-add(와 chats): 위 시트를 시스템 뒤로 가기로 닫을 때의 오류는 고쳤다 — 명세의 해당 줄 정리 — 처리됨(2026-12-10, docs/spec/friend-add.md 7절이 "ui 후속 작업이 고쳤다"로 바뀜)

- 무엇을: docs/requests/friend-add.md 1 을 ui 쪽에서 고쳤다(오버레이가 `useBackDismiss` 대신 `BackDismiss` 부품을 씀, docs/api/ui.md "BackDismiss").
  docs/spec/friend-add.md 7절의 "시스템 뒤로 가기로 시트를 닫을 때 … 콘솔 오류" 줄을 지우거나 "고침(ui-followup)" 으로 바꿔 달라.
- 확인한 것: friends → 사람+ → `history.back()`, chats → 새 채팅 → `history.back()` 모두 오류 없이 시트 층이 약 0.36초 동안 올라간 뒤 사라짐, history 는 한 칸만 돌아감. ← 로 닫기도 이전과 같음.
- 시트 화면을 만들 때: OverlayOutlet 안에 그리는 시트 화면은 주소가 바뀔 때 다시 그려지는 훅(`useLocation`, `useSearchParams` 등)을 쓰지 않는다. 쓰면 같은 오류가 다시 난다(`useNavigate` 는 괜찮음).

## 5. 총괄: 겹침 그림(anaglyph) 색 설명이 도구와 반대 — 처리됨(COMMON 을 도구에 맞게 고침)

- 무엇이: docs/agents/COMMON.md 175줄은 "빨강 = 기준에만 있는 것, 청록 = 캡처에만 있는 것" 이라고 하는데, `tools/compare.mjs` 는 빨강 채널 = 기준 밝기, 초록·파랑 채널 = 캡처 밝기로 만든다.
  그래서 **기준은 흰데 캡처만 어두운 곳이 빨강**, 기준만 어두운 곳이 청록으로 보인다.
- 확인: `compare/ui/avatar-me.*` 의 (94,105) — 기준 #f2ffff(흰), 캡처 #c4e9e7(우리 아바타 끝 반 칸), 겹침 #fbdddd(빨강).
- 바라는 것: COMMON.md 의 설명을 도구에 맞게 고치거나(빨강 = 캡처에만, 청록 = 기준에만), 도구의 채널을 바꾼다. 다른 작업자가 어긋남의 방향을 거꾸로 읽을 수 있다.

## 6. chats: 주소로 연 위 시트를 ← 로 닫은 뒤 다시 열면 안 나오던 것 — 고침(docs/requests/chats.md 6 의 답) — 처리됨(2026-12-10, NewChatSheet 가 권장 방식 open → onExited={goBack} 으로 바뀜)

- 고친 곳: `components/overlay/OverlayOutlet.tsx`. 까닭·확인은 docs/api/ui.md "OverlayOutlet 이 고친 것", 명세 docs/spec/ui.md 4절.
  요약: 빠지는 자식이 스스로 `safeToRemove` 를 passive effect 에서 부르고(motion 15.0.2 의 알림 순서 문제), key 를 방문마다 새로("들어온 차례:주소").
- 화면 담당이 할 것(chats): `screens/chats/NewChatSheet.tsx` 의 임시 해결(← 가 주소부터 되돌림)을 권장 방식으로 되돌려도 된다 —
  `const [open, setOpen] = useState(true)`, ← 와 `onClose` 에서 `setOpen(false)`, `<TopSheet … onExited={goBack}>`(친구 추가 시트 `AddFriendSheet` 와 같은 꼴).
  되돌린 뒤 확인: `node tools/shot.mjs chats out.png --click "[data-testid=chats-new]" --wait 700 --click "[data-testid=chats-newchat-back]" --wait 1000 --click "[data-testid=chats-new]" --wait 700` → 새 채팅 시트가 보여야 한다.
- friends 는 이미 권장 방식이라 바꿀 것 없음(← → 0.33초 닫힘 → 다시 열기 확인).

## 7. friends: "잘린 글자를 가운데에" 두는 부품 — 만들지 않음(효과 작음, docs/requests/friends.md 4 의 답) — 처리됨(2026-12-10, 알림만이라 할 일 없음)

- 잰 것(2026-12-10, 캡처 도구의 브라우저, `/friends`): 업데이트 프로필 친구 칸 이름 13개가 모두 118 폭 안에 들어가 잘리지 않는다(`scrollWidth ≤ clientWidth`).
  그래서 지금은 `text-center` 가 그대로 듣는다 — 5번째 칸(기준이 잘린 칸) 글자 가운데 621.0, 기준 잉크 가운데 620.5 → 차이 0.5.
- 차이가 나는 때: 이름이 118 을 넘어 잘릴 때만. CSS 말줄임은 남은 글자를 왼쪽에 붙여 오른쪽에 한 글자보다 작은 빈칸이 남으므로 가운데가 최대 반 글자(fs 23 한글 약 11) 왼쪽으로 간다.
  또 기준은 잉크 99 에서 잘리는데 우리 상자는 118 이라 잘리는 자리도 다르다(이것은 친구 화면의 상자 폭 문제).
- 그래서: 지금 화면에서는 효과가 없어 만들지 않았다. 편집 모드에서 긴 이름을 넣게 되면 그때 다시 요청해 달라(글자 폭을 재어 "앞부분 + …" 를 만든 뒤 가운데 정렬하는 방식이 될 것).

