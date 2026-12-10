# edit-core 의 요청

편집 부품(docs/EDITING.md 3절)을 만들다가 다른 구역에 필요해 보인 것. 직접 고치지 않았다.
부품 쓰는 법은 `docs/api/edit.md`, EDITING 과 다르게 한 것은 `docs/EDITING.md` 9절 "edit-core".

## 1. chrome: 탭 배지가 편집 메뉴의 값을 따르게, 탭 제목에 숨은 트리거 — 처리됨(2026-12-10, 하단 탭·"안읽음" 칩 모두 chrome.tabBadges 를 따름(tabBadgeValues.ts), MainAppBar 제목을 EditTrigger 로 감쌈. 친구 탭 이름은 friends 몫)

- 탭 배지: 편집 메뉴 "탭 배지" 시트가 content 표 `chrome.tabBadges` 에 `{ now: number; moreDot: boolean; chats: number | null }` 를 저장한다(EDITING 1절 "배지").
  지금 하단 탭은 `useTabBadges`(`components/chrome/tabBadges.ts`)의 `now`·`moreDot` 을 `TAB_BADGE_CONTENT` 에서 고정으로 받으므로, 저장해도 화면이 바뀌지 않는다.
  - 읽는 법: `useContent(TAB_BADGES_KEY, TAB_BADGES_DEFAULT)`(`@/data/content`, 키·기본값·형 `TabBadgeContent` 는 `@/components/edit/editMenuActions`).
    `now`·`moreDot` 은 그 값, 채팅 배지는 `chats` 가 숫자면 그 숫자, `null`·없음이면 지금처럼 안 읽은 수 합계.
  - 주의: 채팅 탭의 "안읽음" 칩(`screens/chats/ChatsTab.tsx` 31줄)도 `useTabBadges().chats` 를 읽는다. 직접 정한 배지 숫자를 `useTabBadges.chats` 에 넣으면 칩 숫자도 같이 바뀐다.
    칩까지 따라가게 할지, 하단 탭 배지만 바꿀지(예: `BottomTabBar` 에서만 덮어쓰기) 정해 주면 된다.
  - 평소 모드 픽셀: 저장한 값이 없으면 `useContent` 가 기본값을 그대로 돌려주므로 지금과 같다.
- 숨은 트리거: 탭 화면의 제목 글자를 `<EditTrigger>` 로 감싼다(EDITING 4절 chrome). `MainAppBar` 72줄의 `<h1>`(채팅 탭 "채팅" 등)은 그대로 감싸면 된다.
  친구 탭의 상단바 왼쪽은 제목이 아니라 `leading={<MyProfile />}`(`screens/friends/FriendsTab.tsx` 62줄, 내 그림·이름)이라 friends 담당이 그 이름 글자를 감싼다.
  자식은 onClick 을 DOM 까지 넘기는 요소 하나여야 한다. 감싸는 요소를 만들지 않으므로 픽셀은 그대로다(`Editable.test.ts`·`docs/api/edit.md` 2절).

## 2. ui(overlay): 토스트가 떠 있는 동안 그 가로줄 전체가 누름을 막는다 — 처리됨(2026-12-10, 토스트 줄에 style pointerEvents none — 아래 6)

- 무엇: `index.css` 101줄 `#overlay-root > * { pointer-events: auto }` 는 층(layer) 밖 규칙이라 Tailwind 의 `pointer-events-none`(utilities 층)을 이긴다.
  그래서 `OverlayHost` 의 토스트 줄(`absolute inset-x-0`, 화면 폭 전체, 높이 84)이 `pointer-events-none` 을 달고도 누름을 받는다.
- 확인(2026-12-10 01:28, 채팅 탭, 편집 메뉴 "편집 끝내기"로 토스트를 띄움): 토스트 줄의 계산된 `pointer-events` = `auto`, 줄의 왼쪽 끝(x=10, 말풍선 밖)에서 `elementFromPoint` = 토스트 줄.
  토스트가 보이는 동안 그 높이(아래 163~247)의 채팅 목록 줄·편집 "+" 단추 아래쪽 26 이 눌리지 않는다.
- 고치는 법(제안): 그 규칙을 `@layer base` 안으로 옮기거나, 토스트 줄을 `#overlay-root` 의 바로 아래 자식이 아니게(감싼 요소 하나 더) 하거나, 토스트 줄에 `style={{ pointerEvents: 'none' }}`.
  평소 모드 픽셀은 바뀌지 않는다(누름만).
- 편집 쪽은 토스트가 떠 있는 동안 "편집 중" 알약을 숨겨 피했다(자리가 겹친다).

## 3. ui(overlay): BottomSheet 의 `header` 안 단추는 마우스로 눌리지 않는다 — 처리됨(2026-12-10, 단추·입력칸 위 누름은 끌기가 될 때만 붙잡음 — 아래 6)

- 무엇: `header` 는 손잡이(grip) div 안에 그려지고 손잡이는 `pointerdown` 에서 `setPointerCapture` 를 한다. 그러면 마우스 click 의 대상이 손잡이가 되어 header 안 단추의 onClick 이 불리지 않는다.
- 확인(playwright, Edge): 같은 구조의 시험 쪽에서 마우스 click → 단추 click 없음(click 대상 = 손잡이), 터치 tap → 단추 click 있음. 입력칸 포커스는 둘 다 된다.
  기기(터치)에서는 되지만, 데스크톱 확인과 캡처 도구의 `--click` 에서는 안 된다.
- 편집 시트는 header 를 쓰지 않고 머리줄을 본문 맨 위에 sticky 로 두었다. 지금 header 를 쓰는 화면이 단추를 넣을 일이 생기면 문제가 된다.
- 고치는 법(제안): `onPointerDown` 에서 `e.target` 이 단추·입력칸(`closest('button, input, textarea, select, a')`)이면 붙잡지 않기. 또는 props 설명에 "header 에는 누르는 것을 넣지 않는다"를 적기.

## 4. ui(overlay): BottomSheet 의 손잡이 높이를 내보내기 — 처리됨(2026-12-10, BOTTOM_SHEET_GRIP_H 를 내보내고 menuLayout.ts 가 씀 — 아래 6)

- 편집 메뉴는 내용 높이만큼 열려고 `halfHeight` 를 계산하는데, 손잡이 줄 높이 `GRIP_H`(38, `BottomSheet.tsx` 27줄)를 내보내지 않아 `components/edit/menuLayout.ts` 에 같은 값을 다시 적었다.
  `export const BOTTOM_SHEET_GRIP_H` 처럼 내보내 주면 그것을 쓰겠다. 값이 바뀌면 메뉴 아래쪽이 잘리거나 빈칸이 생긴다.

## 5. room·chats·friends·feed·search(화면 담당): 편집 연결 때 참고 — 처리됨(2026-12-10, edit-fix: 여섯 묶음 모두 Editable 연결, room 은 useEditFloatLift 를 씀을 grep 으로 확인)

- 쓰는 법·예(친구·방·메시지 시트, 화면 내용 고치기, 사진 그리기)는 `docs/api/edit.md`. 모든 편집 UI 는 그 부품으로만 만든다.
- 채팅방이 입력줄 위에 편집용 줄(시각 칩 등)을 더 그리면 `useEditFloatLift(높이)` 로 알약·"+" 를 올린다.
- 화면 안 사진(`img:` 참조)은 `useImageSrc`(`@/data/images`)로, 프로필 그림은 `Avatar` 가 알아서 그린다.

## 6. 고침(ui): 2·3·4 와 menuLayout.ts (2026-12-10)

- 2 토스트: `components/overlay/OverlayHost.tsx` 의 토스트 줄에 `style={{ pointerEvents: 'none' }}`(제안의 셋째 방법, index.css 는 그대로). 토스트 상자도 그 값을 물려받아 누름을 막지 않는다(안드로이드 토스트처럼).
  확인(캡처 도구의 브라우저): 채팅 탭에서 토스트를 띄운 채 토스트 가운데를 누름 → 아래 채팅방이 열림. 갤러리 `edit-editable`(편집 모드)에서 토스트 높이의 목록 줄(x 10) → "원래 동작", 편집 "+" 의 아래쪽(토스트 줄과 26 겹친 곳) → "+ 를 눌렀습니다".
  알약을 숨기는 편집 쪽 처리는 자리가 겹쳐서이므로 그대로 둬도 된다.
- 3 BottomSheet header: 손잡이 줄이 `button, input, textarea, select, a, label, [role=button]` 위에서 시작한 누름은 바로 붙잡지 않고, 16u 넘게 끌면 그때 붙잡아 시트를 끈다. 끈 뒤에 오는 click 은 먹는다.
  확인(갤러리 `bottomsheet-header`): 마우스 click·터치 tap 으로 단추 click·입력칸 포커스, 단추 위에서 끌면 시트가 따라옴, 손잡이 끌기·끌어 닫기는 전과 같음. 화면 폭 360(1u = 0.5px)에서 단추 위를 터치로 9~40px 끌면 시트만 움직이고 click 없음.
- 4 손잡이 높이: `export const BOTTOM_SHEET_GRIP_H = 38`(`@/components/overlay/BottomSheet`). `components/edit/menuLayout.ts` 의 `SHEET_GRIP_H` 를 이 값으로 바꿨다(이름·내보내는 것은 그대로).
  시험 `components/edit/menuLayout.test.ts` 를 더함(손잡이 + 머리줄 + 줄 수 × 줄 높이 + 아래 여백). 쓰는 법은 docs/api/edit.md 7절에 적음.
- 함께(편집에 쓰임): `Avatar` 의 사진이 열리지 않는 주소이면 "깨진 그림" 대신 지워진 `img:` 와 같은 회색 면 `#ececec`(docs/api/edit.md 9절).

## 7. 고침(verify-feed): 편집 시트 머리줄이 위에 뜬 사람 고르기·확인 창을 덮던 것 (2026-12-10) — 처리됨(2026-12-10, edit-fix: 남은 ClockSheet 의 머리줄도 isolate 감쌈 안으로)

- 고친 곳: `components/edit/EditSheet.tsx` 본문 div 에 `isolate`(쌓임 맥락) 한 단어와 머리 주석 세 줄. 이름·props·testId 는 그대로. 시험 하나 더함(`EditSheet.test.ts` "머리줄(sticky z-1)은 시트 본문의 쌓임 맥락(isolate) 안에 있다"), 쓰는 법 docs/api/edit.md 5절에 한 줄.
- 왜: 머리줄 `sticky top-0 z-1` 의 z-1 이 `#overlay-root` 전체에서 통해, 편집 시트 위에 뜬 다른 층보다 위에 그려지고 누름도 받았다(BottomSheet 판은 움직임이 끝나면 transform 이 없어 쌓임 맥락이 없다).
  - 소식 "새 게시물" → "쓴 사람" 바꾸기: 사람 고르기의 머리줄 자리에 "새 게시물 ×" 가 보이고, 그 × 를 누르면 아래 편집 시트가 닫혀 쓰던 글이 사라지고 고르기 시트만 남았다(playwright: 누른 자리 `elementFromPoint` = `edit-sheet-post-new-close`).
  - 삭제 확인 창: 어둠막 위로 편집 시트 머리줄("게시물 ×")만 밝게 남았다(눌러도 아래 시트가 닫힘).
- 확인(고친 뒤, playwright): 고르기의 × 자리 = `edit-person-close`, 누르면 고르기만 닫히고 편집 시트는 그대로. 확인 창 때 머리줄 자리 = `edit-confirm-dim`. 편집 시트를 굴려도 머리줄이 본문 위에 그대로 보인다. 편집 모드를 끈 평소 화면은 바뀌지 않는다(feed 8장 겹침 값 그대로).
- 같은 꼴(`sticky top-0 z-1`)이 `ClockSheet.tsx` 에도 있다. 시계 시트 위에는 지금 다른 층이 뜨지 않아 고치지 않았다 — 위에 무엇을 띄우게 되면 같은 `isolate` 를 단다.

## 8. 고침(chats): 편집 시트에 `afterSave` 더함, 방 시트 `sheets/roomSheet.ts` 새로 둠 (2026-12-10)

- 고친 곳(더하기만, 이름·props·testId 그대로):
  - `editTypes.ts` `EditSheetSpec.afterSave?: (value: T) => void` — 저장이 끝나 시트가 다 닫힌 뒤 부른다.
  - `editSheets.ts` `ErasedSheet.afterSave?`(spec 에서 옮겨 담음), `EditSheet.tsx` 저장 성공 때 `afterSave` 가 있으면 `actions` 와 같은 길(`onAction` → 닫힘이 끝난 뒤)로 부른다. 없으면 예전과 같다.
  - 새 파일 `components/edit/sheets/roomSheet.ts`(`openRoomSheet`·`openNewRoomSheet`, 시험 `roomSheet.test.ts`). 쓰는 법 docs/api/edit.md 5절·12절.
- 왜: 새 방은 메시지가 없어 채팅 목록에 나오지 않으므로 만든 뒤 바로 들어가야 한다. `onSave` 안에서 `navigate` 하면 시트가 닫히며 걷는
  뒤로 가기 기록(useBackDismiss 의 `navigate(-1)`)과 겹쳐 들어간 방에서 되돌아올 수 있다. "들어가기"(`actions`)와 같은 때에 부르려고 더했다.
- 시험: `EditSheet.test.ts` "afterSave: 저장이 끝나 시트가 다 닫힌 뒤 저장한 값으로 부른다. 저장에 실패하면 부르지 않는다"(부를 때 시트 목록이 비어 있음까지 본다).

## 9. search: `Editable`(tap)의 점선이 카드 안 위치 지정 자식의 바탕에 가려진다 (2026-12-10) — 처리됨(2026-12-10, edit-polish·edit-fix: 점선을 요소 위에 덮는 ::after 로(editable.css), 편집 모드 캡처 여러 장에서 네 변이 보임)

- 본 것: 검색 결과의 프로필·채널 카드(`<section class="relative overflow-hidden">`)를 `Editable` 로 감싸면, 카드 아래 "더보기 >" 바닥줄
  (`Pressable` — `relative`, 바탕 #fafafa)이 점선 위에 그려져 카드 아래 끝과 바닥줄 옆의 점선이 보이지 않는다(위·옆은 보임).
  점선은 `outlineOffset: -OUTLINE_W` 로 요소 안쪽에 그린다. 위치 지정된(relative) 자식이 부모의 점선보다 나중에(위에) 칠해지는 것으로 보인다
  (칠하는 차례 때문이라는 것은 캡처로 본 것뿐이고 브라우저 문서로는 확인하지 않았다).
- 편집 모드에서만의 모습이고 누름(시트 열기)은 그대로라 search 는 손대지 않았다. 고칠지·어떻게 고칠지는 공용 쪽 판단.
- 다시 보기: `node tools/shot.mjs search out.png --type "[data-testid=search-input]=>남" --wait 500 --eval "window.__editMode.set(true)" --wait 300 --scrollY 600`

## 10. verify-friend-add: 키보드가 올라온 동안 편집 모드의 떠 있는 줄이 화면 내용을 덮는다 — 판단 요청 (2026-12-10) — 처리됨(2026-12-10, edit-fix: 화면의 글자 입력칸에 초점이 있는 동안 떠 있는 층을 숨김 — editFloat.ts useScreenTyping)

- 본 것: `/add-friend/contact` 에서 키보드(672)가 올라온 채 편집 모드로 없는 번호를 "확인"하면, "입력하신 번호를 친구로 추가할 수 없습니다." 문구 줄을
  "편집 중" 알약과 "+" 가 덮는다. 잰 상자(u, 화면 틀 기준, 틀 높이 928): 문구 y 684..718(x 30..690), 알약 단추 y 635..731(x 265..455), "+" y 631..735(x 586..690).
  떠 있는 줄은 화면 틀 아래 끝에서 재는 자리라 틀이 키보드만큼 줄면 같이 올라온다.
- 영향: 편집 모드에서만. 이 문구는 "+"(번호로 찾을 친구 추가)를 누르기 전에 읽는 줄이다. 키보드를 내리면 보인다. 평소 모드는 상관없다.
- 제안(판단은 edit-core): 키보드가 올라온 동안 떠 있는 줄을 숨기거나 다른 자리로 — 또는 그대로(떠 있는 단추가 내용 일부를 덮는 것은 다른 화면도 같다). friend-add 는 손대지 않았다.
- 다시 보기: `node tools/shot.mjs add-friend/contact out.png --insets "48,0,672" --eval "window.__editMode.set(true)" --wait 300 --type "[data-testid=friend-add-phone]=>01000000009" --type "[data-testid=friend-add-name]=>하" --click "[data-testid=friend-add-confirm]" --wait 500`

## 11. verify-friends: 9 와 같은 갈래 — `Pressable` 에 준 `Editable`(tap) 점선은 그 안의 그림에 늘 덮인다 (2026-12-10) — 처리됨(2026-12-10, 9 와 같은 고침)

- 잰 것(친구 배너, `Editable` → `Pressable` → 그림): 편집 모드에서 배너 위 끝 점선 자리가 #050d19(파랑 #2f7cf6 × 배너 #1a1a1a, 곱하기 섞기)로 거의 보이지 않았다.
  `Pressable` 은 내용을 `relative` span 에 넣어 칠한다(components/ui/Pressable.tsx 끝). 그림의 섞기를 빼도 그림이 점선을 덮었고(#1a1a1a), 단추에 `isolate` 만 줘도 그대로,
  `isolate` + 그림 `relative -z-1` 이면 점선이 #2f7cf6 으로 보였다 — 9 의 "칠하는 차례" 짐작과 맞는 결과(브라우저 문서는 보지 않았다).
- 화면 쪽에서 비켜 간 것: friends 는 편집 모드에서만 칸에 `isolate`, 그림에 `-z-1`(`AdBanner.tsx`·`icons.tsx` 선물 그림). 소식 배너는 docs/requests/feed.md 6 으로 알림.
- 공용으로 고친다면(판단은 edit-core): 점선을 내용 위에 그리는 방법(예: 자식 위에 덮는 그림 층) — 감싸는 요소를 만들지 않는 규칙과 함께 정해야 해서 손대지 않았다.

## 12. 고침(chrome): 탭 배지 시트의 "채팅 배지 숫자" 처음 값 (2026-12-10) — 예전에는 6 이 둘이던 둘째 6(edit-fix 가 번호를 12 로 옮김)

- 고친 곳: `components/edit/editMenuActions.ts` `openTabBadgeSheet` — `chats ?? useTabBadges.getState().chats` → `chats ?? readUnreadTotal()`(`@/components/chrome/tabBadges`), 가져오는 이름 하나와 주석 한 줄. 내보내는 이름·형·저장 값은 그대로.
- 왜: chrome 이 `useTabBadges` 의 숫자를 기준 화면 값(124)으로 시작하지 않게 바꾸면서, 그 값은 탭 틀이 저장소를 읽은 뒤에야 채워진다.
  탭 화면을 거치지 않고(채팅방 주소로 바로 열기 등) 메뉴를 열면 "지금 보이는 합계" 대신 0 이 처음 값이 될 수 있어, 앱을 열 때 읽어 둔 합계까지 보는 `readUnreadTotal()` 로 바꿨다.
- 확인: 채팅 탭에서 시트를 열면 처음 값 124(자동 켜짐, 예시 데이터) — 임시 playwright 스크립트(지움). `npm --prefix app run typecheck`·`test` 통과.

## 13. privacy-data: 기본 그림·안내 보낸 사람 id 를 data 의 상수로 (2026-12-10)
- 무엇: data 에 `DEFAULT_AVATAR`(`@/data/avatar`, 파랑 기본 그림 — data.md E10)와 `SYSTEM_SENDER_ID`(`@/data/types`, `'system'`)를 두었다(품질 점검 final-audit-quality-final 10·11번).
  `components/edit/people.ts` 의 `FALLBACK_AVATAR`·`SYSTEM_SENDER` 는 import 와 값 한 줄만 이 상수로 바꿨다(이름·내보내기는 그대로).
- 남은 것(edit-fix 몫): `components/edit/PersonPicker.tsx` 34행 `FALLBACK_AVATAR` 가 아직 따로 `{ kind: 'default', tone: 'blue' }` 다 — people.ts 의 것이나 `DEFAULT_AVATAR` 를 가져다 쓰면 된다.
  people.ts 11·14행 주석("공용 Avatar 의 기본 그림 파랑", "데이터와 같은 값(data/edit/messages.ts)")도 "data 의 DEFAULT_AVATAR / SYSTEM_SENDER_ID" 로 고쳐 주면 맞다.
  다른 근거(기준 t091 의 자리표시)로 정한 `screens/search/metrics.ts` 의 `DEFAULT_FACE` 는 그대로 둔다.
