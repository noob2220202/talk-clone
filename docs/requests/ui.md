# ui 의 요청

## 1. app(router) · friends · chats: 주소로 여는 위 시트를 부모 화면의 OverlayOutlet 안에 두기 — 처리됨(2026-12-10, router.tsx 의 자식 경로 add·new 와 FriendsTab·ChatsTab 의 OverlayOutlet 확인)

- 무엇을: `friends/add`, `chats/new` 를 각각 친구 탭·채팅 탭 경로의 **자식 경로**로 두고, 부모 화면이 `<Outlet/>` 대신 `<OverlayOutlet/>`(`@/components/overlay/OverlayOutlet`)을 그린다. 시트 화면은 `TopSheet` 를 열린 채로 시작하고 ← 에서 `onExited={() => navigate(-1)}` (docs/api/ui.md "주소로 여는 시트").
- 왜: 기준 영상에서 새로운 채팅 시트는 닫힐 때 350ms 동안 위로 올라간다(video1 @105.84~106.06, docs/spec/ui.md 3.2). 자식 경로를 `<Outlet/>` 으로 그리면 뒤로 가기 순간 시트가 지워져 이 움직임이 나오지 않는다. 또 시트 아래에 친구 탭·채팅 탭이 그대로 보여야 한다(friend-add-qr.jpg, video1 t104).
- 그 사이에는: 형제 경로로 두어도 시트는 열리고 ← 로 닫힐 때 움직임이 나온다. 시스템 뒤로 가기 때만 움직임 없이 사라진다.

## 2. chrome(선택): 상단바 아이콘 눌림 원 — 처리됨(2026-12-10, MainAppBar 가 Pressable circle 에 PRESS_CIRCLE 값을 줌)

- 무엇을: MainAppBar 아이콘 버튼에 `Pressable shape="circle"`(지름 76, 검정 11.5%, 65ms/70ms)을 쓸 수 있다.
- 왜: video1 @102.8~103.2 새 채팅 아이콘, t106 톱니에서 아이콘 가운데(588.5,104 / 664,104)에 회색 원(#e2e2e2, 흰 바탕)이 보인다.

## 3. chrome: 아이콘 눌림 값과 채팅 탭 배지의 상한을 공용 값으로 (ui 편집 단계, 2026-12-10) — 처리됨(2026-12-10, MainAppBar 가 ICON_PRESS 를 씀, CountBadge 의 기본 max = LIST_BADGE_MAX → 하단 탭·"안읽음" 칩 999+)

- 무엇을:
  - `MainAppBar.tsx` 의 `PRESS_CIRCLE`(size 빼고)을 `import { ICON_PRESS } from '@/components/overlay/motion'` 로 바꾼다. 값은 같다(inDuration 0.07, growDuration 0.24, growEase [0.2, 0.8, 0.5, 1], minDuration 0.25, outDuration 0.1).
    지름 76 은 그대로 `circleSize={76}`. 쓰는 법은 docs/api/ui.md "Pressable".
  - (선택) 하단 채팅 탭 배지(`CountBadge`, 여러 방의 합계)가 999 를 넘으면 "999+" 로(`import { LIST_BADGE_MAX } from '@/components/ui/Badge'`).
    도움말의 "채팅 목록 999+" 가 하단 탭 배지를 뜻하는지는 설명이 없다(docs/research/edit-research.md 152줄) — 쓸지는 chrome 이 정한다. 칩 "안읽음" 수도 같다.
- 왜: 머리줄 ←(SubAppBar)도 같은 움직임이라(점검 docs/audit/before-edit.json ui, video1 37.997~38.18) 값을 한 곳에 모았다. 두 곳에 같은 숫자가 있으면 한쪽만 고쳐질 수 있다.
  배지 상한은 카카오톡 고객센터 도움말(채팅방 하나 300+, 채팅 목록·앱 아이콘 합계 999+ — https://cs.kakao.com/helps_html/1073209649, docs/research/edit-research.md). 편집 모드에서 큰 수를 넣을 수 있게 되어 필요하다.
- 그 사이에는: 눌림은 지금과 똑같다(같은 값). 배지는 지금 CountBadge 규칙대로 숫자를 다 쓴다.

## 4. chats(선택): 채팅 목록의 로고 그림에 Avatar 의 `rim={false}` (docs/requests/chats.md 8-2 의 답) — 처리됨(2026-12-10, chats: 잘라 온 로고(content.ts isCroppedLogo, /assets/chats/logo-*)만 rim={false} — 가장자리 색이 기준과 같아짐(#dfcd2f·#b5cae5), chats-unread 4.46 → 4.45 등 0.01 낮아짐)

- 한 것: `Avatar` 에 `rim?: boolean`(기본 true)을 더했다. false 면 가장자리의 검정 6% 선을 그리지 않는다(단체방이면 칸마다). docs/api/ui.md "Avatar".
- 화면 담당이 할 것: 기준에서 잘라 온 로고(`/assets/chats/logo-*.png`)를 그리는 줄에 `rim={false}` 를 줄지 정한다. 주면 평소 화면이 바뀌므로(가장자리 한 점) `node tools/check.mjs chats` 로 나빠지지 않는지 본다.
  기본 그림·사진에는 그대로 선을 그린다(기준의 기본 그림 가장자리에 있음).
- 8-1(불러오기 실패)은 ui 에서 끝났다: 열리지 않는 그림은 옅은 회색 면(#ececec). 제안의 "기본 아바타로" 대신 회색 면으로 한 까닭은 docs/api/ui.md "Avatar".
- 배지: `Badge` 의 기본 상한이 300(`ROOM_BADGE_MAX`, 넘으면 "300+")이 되었다. 채팅 목록의 방 줄은 그대로(`max` 를 주지 않음) 쓰면 된다.

## 5. search: `screens/search/Squircle.tsx` 를 공용 `SquircleFill` 로 바꾸고 지우기 (docs/requests/search.md 3 의 답) — 처리됨(2026-12-10, search: FriendResults 가 SquircleFill size 84 를 쓰고 Squircle.tsx 지움, 겹침 10장 기준과 같음)

- 한 것: `import { SquircleFill } from '@/components/ui/Avatar'` — `color`, `size`(u), `className?`, `testId?`. 모양 계산은 Avatar 한 곳(80 이상 n = 2.5).
- 화면 담당이 할 것: `FriendResults.tsx` 의 `<Squircle color="#ebebeb" />` 를 `<SquircleFill color="#ebebeb" size={84} className="absolute inset-0" />` 로 바꾸고 `Squircle.tsx` 를 지운다.
  같은 모양·같은 점 수라 그림은 바뀌지 않아야 한다(바꾼 뒤 `node tools/check.mjs search` 로 확인). 갤러리 `avatar-missing` 아랫줄이 같은 꼴의 "+ 18" 칸이다.
- search.md 4(사진이 열리지 않을 때)는 ui 에서 끝났다: Avatar 가 "깨진 그림" 표시 대신 옅은 회색 면을 그린다. 화면 쪽은 할 것 없음.
