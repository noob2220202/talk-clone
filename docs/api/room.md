# 채팅방 화면 사용법 (`app/src/screens/room/`)

주소 `chat/:roomId` 의 화면. 명세는 `docs/spec/room.md`, 검사는 `tools/specs/room.json`.
모든 방을 일반 방(1:1·단체 공통) 모양으로 그린다. 오픈채팅방·알림톡 방은 만들지 않는다(사용자 결정).
첨부 시트·이모티콘 패널은 room-extras 가 만들고(`docs/api/room-extras.md`) 이 화면이 연다(1.2절). 채팅방 서랍(`chat/:roomId/menu`)은 `app/src/screens/room-menu/`(7절).

## 1. 부품

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `RoomPage.tsx` | `RoomPage()` | 주소의 방을 찾아 `GeneralRoom` 을 그린다. 처음부터 없는 방(또는 앞 칸이 없는 방)이면 `/chats` 로 바꿔 간다(replace). 보던 중 지워지면(편집 모드 방 시트의 "삭제") 시트·확인 창의 칸이 다 빠진 뒤 들어오기 전 칸으로 한 칸 뒤로 간다(기록에 /chats 가 두 칸 생기지 않게 — 요청 room 6, verify-room) |
| `GeneralRoom.tsx` | `GeneralRoom({ room })` | 화면 전체. 평소: 들어오면·메시지 수가 바뀌면 `markRoomRead(room.id)`(편집 모드에서는 하지 않음), 보내기는 `sendMessage(room.id, text)`. 뒤로는 공용 `useGoBack('/chats')`(`@/app/navigation`). 평소 모드의 누름(☰ · 상대 프사 · + · 이모티콘 · 길게 누름)은 1.2절, 편집 모드 연결은 6절 |
| `RoomAppBar.tsx` | `RoomAppBar({ title, memberCount?, theme, onBack, onEditRoom, onMenu })` | 상단바(뒤로 · 방 이름 · 인원 수 · 검색 · 통화 · 메뉴). 이름이 길면 "…", 인원 수는 자르지 않음. 방 이름 = 편집 모드 트리거(`EditTrigger`), 편집 모드에서 제목 줄 오른쪽 끝에 연필(`onEditRoom`) |
| `MessageList.tsx` | `MessageList({ rows, renderRow, top, bottomArea, theme })` | 메시지 목록(react-virtuoso). 맨 아래부터 보임(마지막 요소 아래 = 입력줄 위 − 24.5). 맨 아래에 있는 동안은 칸 높이가 늦게 바뀌어도(글꼴·접기) 맨 아래에 붙어 있음(사용자가 굴리거나 코드가 다른 곳으로 옮기면 떨어짐). 틀 높이·아래 시스템 여백이 바뀌면(키보드) 그만큼 스크롤 위치를 옮겨 내용이 입력줄과 함께 움직임(5절). 가로 넘침은 자름. 맨 아래로 버튼·스크롤 막대·날짜 칩. 하는 일은 아래 훅들로 나뉘어 있다(1.1절) |
| `rows.ts` | `buildRows(messages)`, `rowTime(row)`, `sideOf(message)`, 형 `Row`·`MessageRow`·`DateRow`·`SystemRow`·`Side` | 메시지 → 줄. 묶음(같은 사람·같은 분·같은 날)의 첫째(`first`: 프로필·이름·꼬리)·마지막(`last`: 시각), 날짜 구분 줄, 줄 위 간격(`gapTop`) |
| `MessageRowView.tsx` | `RowView({ row, theme, sender, onEdit, onLongPress?, onAvatar? })`, `MessageRowView`, `DateDividerRow`, `SystemRowView`, 형 `SenderFallback`·`OnEditMessage`·`MessageActions` | 줄 하나. `sender` 는 메시지에 보낸 사람 이름·그림이 없을 때 쓰는 값(1:1 상대). `onEdit(message)` 는 편집 모드에서 메시지·안내 줄을 누르면 불린다(`Editable`, 평소에는 그대로). `onLongPress(message)` 는 내용을 0.4초 누르면(`useLongPress`), `onAvatar(message)` 는 상대 프사를 누르면(주면 프사가 `room-avatar` 단추가 됨). 둘 다 평소 모드에서만 준다 |
| `MessageContent.tsx` | `MessageContent({ message, side, tail, theme })`, `EmoticonView({ name })`, `PhotoView({ image?, side, theme })` — `image.src`(`img:<id>`)가 있으면 그 사진을 `useImageSrc` 로 그림(틀에 꽉 차게 자름), 없거나 읽는 중이면 회색 자리 `` | 메시지 종류별 내용: 글 → 말풍선, 이모티콘 → 그림(모르는 이름 → 회색 자리), 사진 → 회색 자리(폭 360, 높이는 비율을 1:3~3:1 로 자른 값, 크기를 모르면 — `image` 없음·폭이나 높이 0 이하 — `PHOTO.defaultRatio` = 1600/720 → 360 x 800) + 공유 버튼, 글 아닌 답장 → 인용 말풍선 + 답장 표시 |
| `Bubble.tsx` | `TextBubble({ text, side, tail, theme, quote?, onMore? })`, `BubbleShell`, `QuoteBubble` | 말풍선. 폭 = 가장 긴 줄 + 여백(최대 494), 20줄 넘으면 "..." + "전체보기". 빈 글도 1줄 높이(64) |
| `ReactionRow.tsx` | `ReactionRow({ reactions, side, theme })` | 공감 줄(알약 + "+" + 공감한 사람, 높이 50). 상대 메시지 아래 진한 알약, 내 메시지 아래 옅은 알약. 한 줄(19.5..700.5)을 넘으면 다음 줄로 넘김. 모르는 종류는 이름 글자 |
| `InputBar.tsx` | `InputBar({ theme, onSend, onAttach?, onEmoji?, panelOpen?, onKeyboard?, onInputFocus?, above? })` | 입력줄. Enter 또는 보내기 단추로 보냄(한글 조합 중·빈 글 제외). 글이 있으면 # 자리에 노란 보내기 단추(`room-send`, screenshots3 #15). `panelOpen` 이면 이모티콘 단추 자리가 키보드 단추(`room-keyboard` → `onKeyboard` 뒤 입력칸 초점). # 은 누름 표시만. 평소: + → 첨부 시트, 이모티콘 → 패널. 편집 모드: + → 사진, 이모티콘 → 이모티콘 고르기, `above` = 알약 위 줄 |
| `ScrollOverlays.tsx` | `ScrollDownButton({ visible, onPress, bottomArea, theme })`, `ScrollIndicator({ thumbVisible, chipVisible, chipAppear?, progress, date, top, bottomArea })` | 맨 아래로 버튼(나타날 때 0.55 배에서 0.1초, 사라질 때 0.075초 옅어짐), 스크롤 막대 + 날짜 칩(막대와 칩이 보이는 때가 달라 따로 받는다. 막대는 바로 나타나고, 칩은 잰 진하기 표대로 — `chipAppear` 가 `'hand'`(기본) 면 0.19초, `'auto'`(맨 아래로 버튼) 면 0.27초. 둘 다 0.25초 동안 옅어짐) |
| `EmptyRoomCard.tsx` | `EmptyRoomCard({ theme, top, bottomArea })` | 메시지가 하나도 없는 방의 안내 카드(목록 영역 가운데). 캐릭터 자리는 회색 자리표시(`room-empty-art`, 편집 모드에서 누르면 자리표시 그림 시트) |
| `LongPressMenu.tsx` | `LongPressMenu({ onClose })` | 길게 누름 메뉴(screenshots3 #16): 50% 어둠막 + 공감 줄(그림 7 + 더하기) + 메뉴 10줄. 무엇을 눌러도 닫기만(결과 미확인). 뒤로 가기로도 닫힘(`BackDismiss`). 열릴 때 입력칸 초점을 뺀다(키보드 내림). 화면 틀이 덩어리(공감 줄 + 카드 964 + 내림 3)보다 낮으면 가운데 기준으로 줄여 상태바 아래 ~ 아래 여백 위에 다 넣는다(정한 동작, 명세 7절) |
| `useLongPress.ts` | `useLongPress(onLongPress, enabled)`, 형 `LongPressHandlers` | 0.4초 누르고 14u 안에서 움직이면 부름. 부른 뒤에는 그 손가락을 뗄 때까지 창(capture)에서 듣다가, 떼면(pointerup·pointercancel, 같은 pointerId) 그 뒤의 click 하나를 어디에 떨어지든 먹는다(`swallowNextClick` — 터치에서 손을 뗀 click 이 메뉴 어둠막에 떨어져 메뉴가 바로 닫히던 것, 검수 2026-12-11). 떼기 전 contextmenu 도 막는다. 다음 누름이 오면 듣기를 거둔다 |
| `swallowNextClick.ts` | `swallowNextClick(ms = 300)`, `SWALLOW_CLICK_MS` | 지금부터 ms 안에 오는 click 하나를 창 capture 에서 먹는다(돌려준 함수로 일찍 거둠). `useLongPress` 와 편집 줄의 보낼 사람 칩(`edit/RoomEditRow.tsx`)이 함께 쓴다 |
| `usePanelLift.ts` | `usePanelLift(rootRef, open)` | 이모티콘 패널 높이(0 ↔ 672.5)를 뿌리의 CSS 변수 `--room-panel-u` 로 움직이고(0.3초), 닫히는 동안도 true 를 돌려줌 |
| `art.ts` | `useRoomArt(slot)`, `openRoomArtSheet()`, `EMPTY_ART_SLOT` | 자리표시 그림 바꿔 넣기(6절). 자리 = `'empty'`·이모티콘 이름·공감 종류 |
| `theme.ts` | 형 `RoomTheme`, `GENERAL_THEME` | 방 색(배경·말풍선·글자·알약·입력줄 판 등). 방마다 색을 바꾸려면 `RoomTheme` 값 하나를 더 만든다 |
| `metrics.ts` | `APPBAR_H`, `PILL`, `INPUT_AREA_H`, `GAP`, `DIVIDER`(날짜 구분 줄), `BUBBLE`, `FOLD`, `REACTION`, `PHOTO`(`defaultRatio` 포함), `REPLY`(`lineH` 포함), `SCROLL_DOWN`, `SCROLL_DOWN_MOTION`, `INDICATOR`(나타나고 숨는 시간 포함), `EMPTY_CARD`, `TIME`(시각 글자와 말풍선 사이: 상대 9.5 · 내 글 11 · 내 사진 7.5 = 잉크 오른쪽 끝이 사진 왼쪽 − 9.5, 후속 2026-12-11) … | 잰 치수(u)와 시간(초·ms). 근거는 각 상수의 주석 |
| `content.ts` | `ROOM_TEXT`, `ROOM_LABEL`, `ROOM_LONG_PRESS`, `ROOM_ART_KEY`·`ROOM_ART` | 화면의 고정 문구("메시지 입력", "전체보기", "[이름]에게 답장" …), 버튼 이름(aria-label), 길게 누름 메뉴 10줄, 자리표시 그림 값(내용 키 `room.art`, 기본 `{}`) |
| `emoticons.ts` | `EMOTICONS`, `REACTIONS`, `UNKNOWN_EMOTICON_BOX`, `EMOTICON_LABEL` | 메시지의 `emoticon` 이름 → 그림 상자(`sticker-1`·`big-emoji-1` — 선명한 그림이 영상에만 있어 둘 다 `src: null` = 회색 자리표시), 공감 `kind` → 그림(`heart` = SVG, `laugh` = 회색 원 자리표시) |
| `icons.tsx` | `BackIcon` … `ShareIcon`, `DividerChevronIcon` | 화면 아이콘(SVG). 보내기 종이비행기(`SendIcon`)는 #15 의 줄별 잉크 가장자리에 맞춘 둥근 다각형, 통화(`CallIcon`)는 #11~#15 잉크 무게 중심에 맞춘 자리(명세 9.1절) |
| `useTightWidth.ts` | `useTightWidth(ref, text)` | 여러 줄 글의 가장 긴 줄 폭(u) |
| `useFontEpoch.ts` | `useFontEpoch()` | 글꼴 파일을 받을 때마다 느는 수. 글자 폭을 잰 값을 다시 재는 신호 |

`top` · `bottomArea` 는 CSS 길이다: `top` = 상태바 + 상단바(`calc(var(--inset-top) + 109u)`), `bottomArea` = 입력줄 영역(`calc(108u + BOTTOM_SPACE)`, `BOTTOM_SPACE` = 아래 시스템 여백과 이모티콘 패널 높이 가운데 큰 것 — `metrics.ts`).

### 1.2 평소 모드의 누름(`GeneralRoom`)

| 누르는 것 | 되는 것 | 근거 |
|---|---|---|
| 상단바 ☰(`room-menu`) | `/chat/:roomId/menu` 로 감(`useNavigateOnce`) | video3 k106 → k107 |
| 상대 프사(`room-avatar`) | 보낸 사람이 친구면 `/profile/:friendId`. 친구가 아니면(편집 모드로 만든 새 사람) 아무 일 없음 | video3 k027 → k028 |
| 입력줄 +(`room-attach`) | 패널을 닫고 `AttachSheet`(room-extras) 열기. 시트는 늘 그려 두고 `open` 만 바꾼다 | room-extras |
| 이모티콘(`room-emoji`) | `EmojiPanel`(room-extras)을 화면 아래 672.5 자리(`room-panel-slot`)에 열고 입력줄을 그 위로 올림(0.3초). 키보드 단추·입력칸·뒤로 가기로 닫힘 | room-extras 1.5 · 1.10 |
| 글 말풍선 길게 누름 | `LongPressMenu`. 사진·이모티콘의 길게 누름은 기준이 없어 열지 않음 | screenshots3 #16 |

편집 모드에서는 위 누름 대신 6절의 편집 동작이 돈다(☰ 는 그대로 서랍으로 감).

### 1.1 목록의 훅 (`MessageList` 안에서만 쓴다, 2026-12-10 room-fix 에서 나눔)

모두 같은 스크롤 요소(Virtuoso 의 바깥 div, `scrollerRef` 로 한 번만 받음)를 본다. 파일마다 맨 위 주석에 "왜"가 있다.

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `useUserScrollInput.ts` | `useUserScrollInput(scroller)` → `{ byUser(), lastInputAt(), forget() }`, 형 `UserScrollInput` | 스크롤 요소 안의 손가락·휠·키 입력 시각. 입력 뒤 1초 안의 스크롤 = 사용자가 굴린 것 |
| `useScrollReadout.ts` | `useScrollReadout(scroller, rows)` → `{ readout: { distance, progress, date }, requestRead() }` | 맨 아래까지 남은 거리(u)·스크롤 비율·상단바 바로 아래 줄의 시각을 한 프레임에 한 번 읽음 |
| `useScrollIndicator.ts` | `useScrollIndicator(scroller, byUser, forced)` → `{ thumb, chip, chipCause, onScroll(), autoStart(), autoEnd() }`, 형 `IndicatorCause`(`'hand' \| 'auto'`) | 막대·칩이 보이는 때. 손 스크롤: 막대 바로·칩 0.2초 뒤, 마지막 스크롤 0.8초 뒤 숨김. 맨 아래로 버튼: 막대 바로·칩 0.08초 뒤, 닿은 뒤 막대 0.4초·칩 0.53초에 숨김. `forced`(플래그 `roomScrollIndicator`)면 늘 보임 |
| `usePinToBottom.ts` | `usePinToBottom(scroller, itemList, virtuosoRef, byUser)` → `{ onTotalHeightChanged }` | 맨 아래에 붙어 있기(2.5). `itemList` 는 줄 담는 요소(`components.List` 로 받음) |
| `useFollowInputArea.ts` | `useFollowInputArea(scroller, areaRef, onMoved)` | 키보드·아래 여백·편집 줄이 바뀌면 그만큼 `scrollTop` 을 옮김(5절). 맨 아래를 보고 있었으면 맨 아래에 둠 |
| `useScrollToBottom.ts` | `useScrollToBottom(scroller, input, { onStart, onArrive })` → `{ scrollToBottom(), moving }`, `scrollDownProgress(t)` | 맨 아래로 버튼의 이동: 잰 표(`SCROLL_DOWN_MOTION`)대로 0.284초 동안 프레임마다 `scrollTop` 을 옮김. 움직이는 동안(`moving`) 버튼을 그대로 둠. 도중에 사용자가 만지면 멈춤 |

## 2. 선택자 (`data-testid`)

| 이름 | 무엇 |
|---|---|
| `room` | 화면 전체 |
| `room-appbar` · `room-back` · `room-title` · `room-member-count` · `room-search` · `room-call` · `room-menu` | 상단바 |
| `room-list` | 목록(스크롤 요소, `data-scroll-root` 도 달림) |
| `room-bubble` · `room-more` · `room-reply-quote` · `room-emoticon` · `room-photo` · `room-share` | 메시지 내용 |
| `room-reaction-add` · `room-reaction-who` | 공감 줄의 원 버튼 |
| `room-scroll-down` · `room-scroll-thumb` · `room-date-chip` | 맨 아래로 버튼, 스크롤 막대, 날짜 칩 |
| `room-input-bar` · `room-input` · `room-attach` · `room-emoji` · `room-hash` · `room-send` · `room-keyboard` | 입력줄(보내기 단추는 글이 있을 때, 키보드 단추는 패널이 열렸을 때만) |
| `room-avatar` | 상대 프사 단추(평소 모드에서만) |
| `room-panel-slot` | 이모티콘 패널 자리(열렸거나 닫히는 동안만) |
| `room-longpress` · `room-longpress-dim` · `room-longpress-bar` · `room-longpress-reaction-1`~`7` · `room-longpress-more` · `room-longpress-menu` · `room-longpress-item-1`~`10` | 길게 누름 메뉴 |
| `room-empty-card` · `room-empty-art` | 빈 방 안내 카드, 캐릭터 자리표시 |
| `room-edit-row` · `room-edit-sender` · `room-edit-time` · `room-edit-system` · `room-edit-attach` · `room-edit-emoji` · `room-edit-pencil` | 편집 모드에서만: 입력줄 위 줄과 그 칩, 상단바 연필(6절) |

줄에 붙는 속성: `data-row="message" | "date" | "system"`, 메시지 줄에는 `data-side="me" | "other"` 와 `data-message-id="<저장소 id>"`(안내 줄에도 `data-message-id`).
편집 모드에서 누를 수 있는 줄 안쪽에는 `data-editable="tap"`(점선), 상단바 제목 줄에는 `data-editable="badge"`.
말풍선 바탕에는 `data-bubble="me" | "other"`.
목록 안의 여백 요소: `data-room-top`(맨 위 = 상태바 + 상단바 높이, 날짜 칩이 "보고 있는 줄"을 고를 때 씀), `data-room-bottom`(맨 아래 = 아래 시스템 여백 `--inset-bottom` + 편집 줄 `--room-edit-row`, 평소 0).

## 3. 플래그

| 이름 | 기본 | 뜻 |
|---|---|---|
| `roomScrollIndicator` | false | true 면 스크롤 막대와 날짜 칩을 스크롤하지 않아도 보인다(검사용) |

## 4. 쓰는 데이터

`useRoomOrNull(roomId)`(읽는 중 `undefined` · 없는 방 `null` → 떠남, 위 `RoomPage.tsx` 줄), `useMessages(roomId)`, `useFriend(friendId)`, `markRoomRead(roomId)`, `sendMessage(roomId, text)`(`@/data`).
편집 모드에서는 더해서 `useMe`·`useFriends`(편집 줄만), 쓰기는 `@/data/edit` 의 `addMessage`·`updateMessage`·`deleteMessage`·`putImage`·`getImageSize` 만(6절).
메시지의 `senderName`·`senderAvatar` 가 있으면 그것을, 없으면 1:1 상대 친구(없으면 방 이름·그림)를 쓴다.

## 5. 키보드

실제 기기에서는 키보드가 올라오면 웹뷰가 줄어든다. 브라우저에서는 `--inset-keyboard` 만큼 화면 틀(`.app-frame`) 높이가 준다.
입력줄은 틀 아래에 붙어 있고(`var(--inset-bottom)` 만큼 띄움, 키보드가 있으면 0), `MessageList` 가 목록 높이와 입력줄 영역 높이의 변화를 재어(ResizeObserver)
그만큼 `scrollTop` 을 옮긴다(`useFollowInputArea`). 그래서 맨 아래에 있든 중간을 보고 있든 내용이 입력줄 윗변과 함께 올라가고 내려온다(명세 1.6: 모두 644 올라감).
목록 끝은 "끝 빈 줄(입력줄 영역 108 + 24.5, 높이 고정)" + 꼬리말 `data-room-bottom`(시스템 아래 여백)으로 나뉘어 있다. 끝 빈 줄의 높이를 바꾸면 Virtuoso 가 위로 움직이는 중에 그만큼 더 굴려 버리므로, 바뀌는 높이는 꼬리말에만 둔다.
검사·확인: `node tools/shot.mjs chat/general out.png --insets 48,0,672 --click "[data-testid=room-input]"`.

## 6. 편집 모드

편집 모드(방 이름을 빠르게 3번 누름, docs/EDITING.md 1절)에서 바뀌는 것. 끄면 아래 것이 모두 사라지고 평소 화면과 같다(검사 2026-12-10: 켰다 끈 화면 = 처음 화면, 커서 깜박임만 다름).
코드는 `app/src/screens/room/edit/` 에 모았다(파일마다 맨 위 주석에 "왜").

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `edit/RoomEditRow.tsx` | `RoomEditRow({ roomId, cycle, sender, onSender, onOpenAttach, onOpenEmoji })` | 입력줄 위 줄: 보낼 사람 칩(누름 = 다음 사람, 0.5초 길게 = 사람 고르기), 시각 칩(→ 시계 시트), "+ 안내", "첨부 시트", "이모티콘 패널"(넘치면 옆으로 민다) |
| `edit/RoomEditInputBar.tsx` | `RoomEditInputBar({ room, messages, theme, panelOpen, onKeyboard, onInputFocus, onOpenAttach, onOpenEmoji })` | 편집 모드의 입력줄(보낼 사람을 정해 칩과 보내기에 같은 값을 줌) |
| `edit/editRow.ts` | `EDIT_ROW`(높이 120 …), `EDIT_ROW_VAR`(`'--room-edit-row'`), `chipTimeText(at)` | 줄의 크기·CSS 변수 이름·시각 칩 글 |
| `edit/messageSheet.ts` | `openMessageSheet(messageId, fallback)`, `openNewSystemSheet(roomId, text)`, `openEmoticonSendSheet(roomId, who)`, `toMessageView`·`toMessagePatch`, `EMOTICON_OPTIONS`, 형 `MessageView` | 메시지·안내·이모티콘 시트(필드 목록과 값 바꾸기) |
| `edit/roomSend.ts` | `sendTextAs(roomId, who, text)`, `sendPhotoAs(roomId, who)` | 편집 모드의 보내기(칩의 사람, 시계의 지금, 자동 답장 없음). 실패하면 알림 |
| `edit/roomPeople.ts` | `roomPeopleOf(room, messages, friends)`, `nextPerson(cycle, current)`, `meRef(me)`, `senderFieldsOf(person)`, `personOfMessage(…)`, `SYSTEM_SENDER` | 이 방 사람의 차례(사람 고르기 시트와 같음: 1:1 상대 → 참여자 → 글쓴이)와 사람 ↔ 메시지 칸 바꾸기 |

| 바꾸는 것 | 어디서·어떻게 | 쓰는 함수 |
|---|---|---|
| 방(이름·종류·참여자·사진·인원·알림 끔·안 읽은 수·자동 답장·삭제) | 상단바 제목 줄 오른쪽 끝 연필(`room-edit-pencil`) → 방 시트 | chats 의 `openRoomSheet(roomId)`(`@/components/edit/sheets/roomSheet`, "들어가기" 없음) |
| 보낼 사람 | 입력줄 위 줄의 왼쪽 칩(`room-edit-sender`). 누를 때마다 나 → 이 방 사람1 → 사람2 …, 길게 누르면(0.5초) 사람 고르기(나·친구·새 사람). 길게 눌러 연 뒤 손을 떼고 0.3초 안에 오는 click 하나는 어디에 떨어지든 먹는다(터치에서 손 밑의 고르기 줄이 골라지지 않게 — verify-room) | `openPersonPicker({ includeMe, allowNew, roomId })` |
| 보낼 시각 | 시각 칩(`room-edit-time`, "12월 9일 오후 9:12", 멈춘 시계면 "· 멈춤") → 시계 시트(흐르기·멈춤·+1분·+10분·+1시간·+1일) | `openClockSheet()`. 보내는 메시지의 시각 = 시계의 지금(`now()`) |
| 글 보내기 | 입력칸 + Enter. 칩의 사람이 시계의 지금에 보낸다. 자동 답장은 부르지 않는다 | `addMessage({ roomId, senderId…, kind: 'text', text })` |
| 사진 보내기 | 입력줄 "+"(`room-attach`) → 앨범 → 사진 메시지(폭 360, 비율은 사진 크기, `PHOTO` 범위로 자름) | `pickImage` → `putImage` → `getImageSize` → `addMessage({ kind: 'image', image: { width, height, src: 'img:<id>' } })` |
| 이모티콘 보내기 | 입력줄 이모티콘 단추(`room-emoji`) → "이모티콘 보내기" 시트(`edit-sheet-emoticon`, 고르고 "저장" = 보내기) | `addMessage({ kind: 'emoticon', emoticon })`. 고를 수 있는 것 = `EMOTICONS` 의 이름(지금 `sticker-1`·`big-emoji-1`) |
| 안내 문구 더하기 | 입력줄 위 줄의 "+ 안내"(`room-edit-system`) → 문구 시트(`edit-sheet-system-new`, 처음 글 "<보낼 사람 또는 이 방 첫 사람>님이 들어왔습니다") | `addMessage({ senderId: 'system', kind: 'system', text })` |
| 메시지 하나 | 말풍선 줄(프로필·이름·내용·시각, 점선)을 누름 → 메시지 시트(`edit-sheet-message`): 종류(글·이모티콘·사진), 글, 보낸 사람, 시각, 이모티콘, 사진, 공감 목록(하트·웃는 얼굴, 수 1~999), 답장(원래 글쓴이·원래 글 — 원래 글만 적고 글쓴이를 비우면 "답장의 원래 글쓴이를 적으세요"로 저장하지 않음), 읽음 숫자 자동/직접(0~999), 삭제 | `updateMessage(id, patch)`·`deleteMessage(id)`. 값 바꾸기는 `toMessageView`·`toMessagePatch`(`edit/messageSheet.ts`) |
| 안내 문구 하나 | 안내 줄(가운데 작은 글)을 누름 → 안내 시트(`edit-sheet-system`): 문구, 시각, 삭제 | `updateMessage`·`deleteMessage` |
| 첨부 시트·이모티콘 패널 안 내용 | 입력줄 위 줄의 "첨부 시트"(`room-edit-attach`)·"이모티콘 패널"(`room-edit-emoji`)로 연 뒤 room-extras 의 편집(그 부품 안 `Editable`) | room-extras `editAttachContent`·`editEmojiContent` |
| 자리표시 그림(빈 방 캐릭터·스티커 1·큰 이모지 1·웃는 얼굴 공감) | 빈 방 카드의 회색 자리(`room-empty-art`)를 누르거나, 메시지 시트의 "이모티콘·공감 그림" → 자리표시 그림 시트(`room-edit-art`). 그림은 자리에 꽉 채워 그린다. "기본값으로" = 모두 자리표시 | `setContent('room.art', { [자리]: 'img:<id>' })`·`resetContentAction('room.art')` |

- 저절로 되는 것(편집하지 않음): 날짜 구분 줄(날이 바뀌는 곳), 시각 묶음(같은 사람·같은 분·같은 날), 채팅 목록의 미리보기·시각·순서(마지막 메시지에서 계산 — `addMessage` 등이 함께 고침).
- 읽음 숫자("1")는 그리지 않는다(docs/research/edit-research.md). 메시지 시트의 읽음 숫자는 데이터(`unreadOverride`)에만 남는다.
- 사람 → 메시지 칸(`senderFieldsOf`): 나 = `senderId: 'me'`, 이름·그림 지움 / 그 밖 = `senderId`·`senderName`·`senderAvatar`. 메시지 시트는 보낸 사람을 바꿨을 때만 이 칸을 쓴다(그대로면 이름이 비어 있는 예시 데이터 메시지가 계속 친구 이름을 따라간다).
- 종류를 바꿔 저장하면 그 종류에 맞지 않는 칸(글 메시지의 이모티콘·사진 등)은 지운다.
- 편집 모드에서는 `markRoomRead` 를 부르지 않는다(방 시트에서 정한 안 읽은 수가 상대 글을 쓸 때마다 0 이 되지 않게). 켜고 끄는 것만으로는 부르지 않는다.
- 배치: 입력줄 위 줄(높이 120 = 칩 96 + 위아래 12, `EDIT_ROW` — `edit/editRow.ts`)은 `InputBar` 의 뿌리 안, 알약 위에 놓여 입력줄 판이 함께 덮는다.
  늘어난 높이는 뿌리의 CSS 변수 `--room-edit-row` 로 목록 꼬리말·`BOTTOM_AREA` 에 더해진다(평소에는 변수가 없어 0). 떠 있는 "편집 중" 알약은 `useEditFloatLift(120)` 로 그만큼 올린다.
- content 키는 `room.art`(자리표시 그림) 하나뿐이다. 그 밖의 고칠 내용은 모두 저장소의 방·메시지.
- 정한 값(기준 없음): 줄 높이 120·칩 사이 12·칩 그림 52·이름 최대 폭 200·길게 누름 0.5초, 공감·읽음 숫자 위 끝 999, 이모티콘 이름표 "스티커 1"·"큰 이모지 1"(그림 내용을 글로 짐작하지 않음).

버튼은 공용 `Pressable` 을 쓴다. `onClick` 이 없어도 누름 표시는 나온다(지금 결과가 없는 버튼들이 그렇다).

## 7. 채팅방 서랍 (`app/src/screens/room-menu/`, 주소 `chat/:roomId/menu`)

명세 `docs/spec/room-menu.md`, 검사 `tools/specs/room-menu.json`.

| 파일 | 내보내는 것 | 하는 일 |
|---|---|---|
| `RoomMenuPage.tsx` | `RoomMenuPage()` | 서랍 화면. 머리줄(← · 알림 · 즐겨찾기 · 설정) + 방 프로필 + 카드 다섯 장. ← 는 `useGoBack('/chat/:roomId')`, 머리줄의 나머지 셋은 누름 표시(`Pressable`)만, 카드 안 줄은 아무 일도 없다(눌림 표시도 없음 — 기준 없음). 방이 없거나 읽는 중이면 머리줄만 |
| `MenuCards.tsx` | `MediaCard`, `ToolCards`, `MembersCard`, `LeaveCard` | 카드들(사진/동영상·파일·링크·일정 / 톡보드·공지·투표·통화 + 챗봇 / 대화상대 / 비밀채팅방 만들기·채팅방 나가기) |
| `useRoomMenuData.ts` | `useRoomMenuData(roomId)`, 형 `MenuPerson`·`RoomMenuData` | `{ room, me, profile, others, photos }`: `profile` = 방 이름·그림(상단바 제목과 같은 값, 1:1 방은 만들 때·친구를 고칠 때 상대 친구 값이 됨). 대화상대 `others` = 참여자(없으면 1:1 상대 친구, 그것도 없으면 메시지를 보낸 사람) — 이름·그림은 사람의 것이고, 친구면 `friend` 를 달아 둔다. 사진 = 방의 그림 메시지(최근 것부터, 최대 6칸) |
| `content.ts` | `ROOM_MENU_TEXT`, `ROOM_MENU_LABEL` | 고정 문구와 머리줄 단추 이름 |
| `metrics.ts` | `HEADER_H`, `HEADER_BUTTON`, `PROFILE`, `CARD`, `CARD_TOP`, `CARD_H`, `PHOTOS`, `MEMBERS` … | 잰 치수(u, screenshots3 #17·#18) |
| `icons.tsx` | `BellIcon`, `StarIcon`, `GearIcon`, 항목 아이콘들 | SVG 아이콘 |

선택자: `room-menu-page`(화면), `room-menu-scroll`(스크롤, `data-scroll-root`), `room-menu-header` · `room-menu-back` · `room-menu-alarm` · `room-menu-favorite` · `room-menu-settings` · `room-menu-header-line`(스크롤했을 때), `room-menu-profile` · `room-menu-avatar` · `room-menu-name`, 카드 `room-menu-card-media` · `-tools` · `-chatbot` · `-members` · `-leave`, 사진 칸 `room-menu-photo`, 내 줄 `room-menu-member-me`(프사 `room-menu-me-avatar`), 상대 줄 `room-menu-member`, 나가기 `room-menu-leave`.
(상단바 ☰ 단추의 `room-menu` 와 겹치지 않게 화면 뿌리는 `room-menu-page`.)

플래그: `roomMenuPhotosLoading`(기본 false) — true 면 사진 칸을 그림 없이 옅은 회색 칸으로(video3 f4228~f4231, 검사용).

편집 모드: 누른 곳에 보이는 값을 고치는 시트를 연다(고친 값이 서랍과 채팅방 상단바에 똑같이 보이게 — 검수 2026-12-11).
- 프로필 → 방 시트(`openRoomSheet(roomId)`).
- 대화상대 줄 → `friend` 가 있으면 친구 시트(`useFriendSheetOpener()` — `@/screens/friends/friendSheets`, 친구 탭과 같은 시트. "1:1 채팅" = 그 친구의 1:1 방으로 감). 이름·사진을 고치면 `updateFriend` 가 1:1 방 이름·그림도 바꿔(방에서 따로 바꾸지 않았을 때) 줄·프로필·상단바가 함께 바뀐다. 친구가 아니면 방 시트.
- 내 줄 → 내 프로필 시트(`openMyProfileSheet`).
- 사진 칸은 방의 그림 메시지라 채팅방에서 고친다. content 키는 쓰지 않는다.
- 확인(2026-12-11, 편집 모드 스크립트): 프로필 → 방 시트에서 이름을 바꾸면 서랍 이름·상단바 제목이 같이 바뀜, 대화상대 줄 → 친구 시트(방 시트 아님)에서 이름을 바꾸면 줄·프로필·상단바가 같이 바뀜, 내 줄 → 내 프로필 시트, 편집 모드를 끄면 줄을 눌러도 시트가 열리지 않음. 페이지 오류 없음.
