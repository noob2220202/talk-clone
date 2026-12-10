# 편집 부품(edit-core) 사용법

편집 모드의 공용 부품. 결정은 `docs/EDITING.md` 1절, 약속은 3절, 이 문서와 다르게 한 것은 9절 "edit-core".
데이터 쓰기 함수(`@/data/edit`)·시계(`@/lib/clock`)·화면 내용(`@/data/content`)·사진(`@/data/images`)은 `docs/api/data.md`.

```ts
import { useEditMode, setEditMode, toggleEditMode, getEditMode } from '@/components/edit/editMode'
import { EditTrigger } from '@/components/edit/EditTrigger'
import { Editable } from '@/components/edit/Editable'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { useEditFloatLift } from '@/components/edit/editFloat'
import { openEditSheet, openClockSheet, openPersonPicker, confirmEdit, openEditMenu } from '@/components/edit/editSheets'
import type { Field, EditSheetSpec, PersonRef, PersonPickerOptions } from '@/components/edit/editTypes'
import { pickImage, pickFile, downloadBlob } from '@/components/edit/pickFile'
import { openAfterLoad } from '@/components/edit/openAfterLoad'          // 저장소를 읽은 뒤 여는 시트(5절)
import { resetContentAction } from '@/components/edit/resetContentAction' // "기본값으로" 단추(8절)
import { FALLBACK_AVATAR, friendRef, meRef, roomPeopleOf, SYSTEM_SENDER } from '@/components/edit/people' // 6절
// EditHost 는 AppFrame 이 이미 한 번 그린다. 화면 담당은 쓰지 않는다.
```

확인 화면: `dev/gallery?item=<이름>` — `edit-pill`, `edit-menu`, `edit-field-text`, `edit-field-number`, `edit-field-toggle`, `edit-field-select`,
`edit-field-datetime`, `edit-field-image`, `edit-field-avatar`, `edit-field-person`, `edit-field-color`, `edit-field-list`, `edit-sheet-all`,
`edit-clock`, `edit-person`, `edit-person-multi`, `edit-confirm`, `edit-editable`. 시트 장면은 저장하면 저장한 값을 알림으로 보인다.
장면 코드는 개발용이라 `src/dev/galleryEditScenes.tsx`(장면)·`src/dev/galleryEditList.ts`(이름 → 장면 표 `EDIT_SCENES`)에 있다(edit-fix 2026-12-10, 전에는 components/edit).

## 0. 꼭 지킬 것

- **편집 모드가 꺼져 있으면 화면이 지금과 픽셀까지 같아야 한다**(EDITING 5절 1). `EditTrigger`·`Editable`·`EditAddButton` 은 꺼져 있을 때
  자식을 그대로 돌려주거나(같은 요소, 감싸는 요소 없음) 아무것도 그리지 않는다. 편집용으로 더 그리는 것(시각 칩 등)은 `useEditMode()` 가 참일 때만 그린다.
- 편집 UI 는 이 부품들로만 만든다(모양이 한결같게). 새 입력 모양이 필요하면 `docs/requests/<작업>.md` 에 edit-core 앞으로 적는다.
- 화면에서 `Date.now()`·인자 없는 `new Date()` 를 쓰지 않는다. `now()`·`useNow()`(`@/lib/clock`).

## 1. 편집 모드 — `editMode.ts`

```ts
useEditMode(): boolean          // 부품 안에서. 바뀌면 다시 그린다
getEditMode(): boolean          // 부품 밖(이벤트 처리 등)에서
setEditMode(on: boolean): void
toggleEditMode(): void
onEditModeChange(fn: (on: boolean) => void): () => void   // 부품 밖에서 듣기. 돌려받은 함수로 그만 듣는다
```

- 저장하지 않는다. 앱을 다시 열면 늘 꺼져 있다.
- 개발 모드에서만 `window.__editMode = { set, toggle }`. 검사: `node tools/shot.mjs friends out.png --eval "window.__editMode.set(true)" --wait 300`
- 끄면(메뉴의 "편집 끝내기", 숨은 트리거) 열린 편집 시트·대화상자가 모두 닫힌다.

## 2. 숨은 트리거 — `<EditTrigger>`

화면 맨 위 **제목 글자**를 감싼다(EDITING 1절 "트리거"). 0.8초 안에 3번, 누름 사이 0.4초 미만이면 `toggleEditMode()` + 알림("편집 모드를 켰습니다/껐습니다").

```tsx
// MainAppBar(채팅 탭 "채팅" 등)
<EditTrigger>
  <h1 className="absolute top-29.5 left-30 fs-41 leading-56 font-bold whitespace-nowrap text-ink">{title}</h1>
</EditTrigger>
// 채팅방: 방 이름
<EditTrigger>
  <span data-testid="room-title">{room.title}</span>
</EditTrigger>
```

- 자식은 **하나**, `onClick` 을 DOM 까지 넘기는 요소(h1·span·div 같은 DOM 요소)여야 한다. 감싸는 요소를 만들지 않고 `cloneElement` 로 `onClick`·`onMouseDown` 만 더한다.
- 자식의 원래 `onClick`·`onMouseDown` 은 먼저 그대로 불린다.
- 데스크톱에서 두 번째 누름부터는 글자 선택을 막는다(`mousedown` 의 `detail > 1` 이면 preventDefault). 첫 누름은 그대로다.
- `pointer-events-none` 인 요소는 누름을 받지 못하므로 감싸도 소용없다(제목은 보통 누를 수 있다).
- 판정은 순수 함수 `registerTap`(`tripleTap.ts`, 테스트 `tripleTap.test.ts`). 시각은 이벤트의 `timeStamp`(캡처 도구가 `Date.now()` 를 고정해도 된다).
- 검사: 같은 제목에 `--click` 세 번을 잇달아(사이에 `--wait` 를 넣지 않는다. 누름 사이가 0.4초를 넘으면 처음부터 다시 센다).

## 3. 편집할 수 있는 요소 — `<Editable>`

```tsx
type EditableProps = {
  onEdit: () => void              // 보통 openEditSheet(...) 를 부른다
  mode?: 'tap' | 'badge'          // 기본 'tap'
  label?: string                  // 연필 단추의 읽기 이름 앞부분: "채팅방" → "채팅방 편집"
  testId?: string                 // 연필 단추 data-testid. 기본 "edit-pencil"
  children: ReactElement          // 자식 하나(DOM 요소)
}
```

- **꺼짐**: `children` 을 그대로 돌려준다(같은 요소 객체, props 그대로).
- **tap**(내용 요소: 이름, 사진, 말풍선, 광고, 숫자): 자식을 복사하며 `onClickCapture`(누름을 capture 단계에서 막고 `onEdit`), 점선 테두리(`outline` 3u 파랑 `#2f7cf6`, 안쪽으로 그려 배치를 밀지 않음),
  `pointer-events: auto`(글자에 `pointer-events-none` 이 있어도 눌리게)를 더한다. 자식 안쪽의 단추·링크의 원래 동작은 일어나지 않는다.
- **badge**(다른 화면으로 가는 줄: 채팅 목록 줄, 검색 결과 줄): 원래 누름은 그대로 두고, 자식 안 오른쪽 끝에 연필 단추(누르는 자리 96×96, 보이는 원 60, `right-6`, 세로 가운데)를 겹쳐 그린다.
  자식에 위치 지정(className 의 `relative|absolute|fixed|sticky` 또는 style.position)이 없으면 `position: relative` 를 더한다.
- 켜고 꺼도 자식 DOM 은 새로 만들어지지 않는다(cloneElement, 원래 자식들은 그대로 두고 연필만 끝에 더함) → 가상화 목록(react-virtuoso) 줄 안에서 그대로 쓴다.
- 자식 조건: DOM 요소를 준다. 부품을 바로 주려면 그 부품이 `onClickCapture`·`style`·`children`·`data-*` 를 바깥 DOM 요소까지 넘겨야 한다.
  `Avatar` 처럼 넘기지 않는 부품은 감싼 DOM 요소를 준다(그 DOM 요소는 원래 있던 것이어야 한다 — 편집 때문에 요소를 더하면 평소 화면이 바뀐다).
- 손가락을 대는 순간(`pointerdown`)에 일어나는 동작(끌기·누름 표시)은 막지 않는다. tap 으로 감싼 요소의 누름 표시(Pressable 의 회색)는 그대로 보일 수 있다.

```tsx
// 채팅 목록 한 줄(ChatRow). 뿌리 <div className="relative"> 안에 Pressable(absolute inset-0) + 내용(pointer-events-none)
<Editable mode="badge" label="채팅방" onEdit={() => openRoomSheet(room)}>
  <div className="relative">…</div>
</Editable>
// 말풍선(누르면 메시지 시트)
<Editable onEdit={() => openMessageSheet(message)}>
  <div className="…말풍선…">{message.text}</div>
</Editable>
```

## 4. "+" 단추 — `<EditAddButton>`, 올림 — `useEditFloatLift`

```tsx
<EditAddButton label="친구 추가" onPress={() => openNewFriendSheet()} testId="edit-add" />
```

- 편집 모드에서만 그린다. 화면 안 어디에 두어도 EditHost 의 떠 있는 층(z-50, 화면 위·시트 아래)으로 옮겨 그린다(포털). 화면 배치는 밀지 않는다.
- 자리: 오른쪽 30, 아래 = `--inset-bottom` + 193(하단 탭·입력줄 108 + 탭 위 안내 말풍선 71 + 간격 14). 지름 104, 카톡 노랑. 한 화면에 하나.
- "편집 중" 알약(아래 가운데)도 같은 줄(세로 가운데가 "+" 와 같음)에 있다. 토스트가 떠 있는 동안 알약은 숨는다(자리가 겹친다).
- 화면 자체의 글자 입력칸(input·textarea, 시트·대화상자 안은 빼고)에 초점이 있는 동안은 알약과 "+" 가 함께 숨는다(`useScreenTyping`, `editFloat.ts`).
  키보드가 올라오면 화면 틀이 줄어 떠 있는 줄도 올라와 입력칸 아래 문구를 덮었기 때문(docs/requests/edit-core.md 10). 화면의 빈 곳을 눌러 초점이 빠지면 다시 보인다.
- 화면이 아래쪽에 편집용 줄을 더 그리면(채팅방의 시각 칩 등) 그 높이만큼 올린다: `useEditFloatLift(editMode ? 72 : 0)`(u). 화면이 사라지면 저절로 되돌린다. 여러 화면이 부르면 큰 값.

## 5. 편집 시트 — `openEditSheet(spec)`

```ts
openEditSheet<T>(spec: EditSheetSpec<T>): void

type EditSheetSpec<T> = {
  title: string
  value: T                              // 처음 값. 시트가 복사본을 고치다가 "저장" 때 onSave(고친 값)
  fields: Field[]
  onSave: (value: T) => Promise<void> | void      // Error 를 던지면 그 message 를 알림으로 보이고 시트는 열어 둔다
  onDelete?: () => Promise<void> | void           // 있으면 "삭제" 단추. 확인 대화상자("삭제할까요?")를 거친다
  actions?: { label: string; onPress: (value: T) => void }[]   // 예 "들어가기", "1:1 채팅", "기본값으로"
  afterSave?: (value: T) => void        // 저장이 끝나 시트가 다 닫힌 뒤 부른다(더한 것, chats 2026-12-10). 예: 새 방을 만들고 그 방으로
  deleteMessage?: string                // 삭제 확인의 글. 기본 "지우면 되돌릴 수 없습니다."
  testId?: string                       // 기본 "edit-sheet"
}
```

- 흰 시트, 끝까지 펼쳐 열린다. 머리줄(제목 + ×)은 위에, 단추 줄(삭제·저장)은 아래에 붙어 있다. 닫기(× · 뒤로 가기)는 고친 것을 버린다. 어둠막을 눌러도 닫히지 않는다.
- 시트 본문은 쌓임 맥락을 따로 만든다(`isolate`, verify-feed 가 더함): 머리줄의 `z-1` 이 그 시트 안에서만 통해서, 시트 위에 뜬 사람 고르기·확인 창이 머리줄까지 덮는다.
  (없을 때는 사람 고르기의 × 자리를 누르면 아래 편집 시트가 닫혀 고치던 것이 사라졌고, 삭제 확인 창의 어둠막 위로 머리줄만 밝게 남았다. 시험 `EditSheet.test.ts`)
- 저장: 숫자 칸을 범위로 맞춘 값(`normalizeDraft`)을 넘긴다. 기다리는 동안 단추가 잠긴다(두 번 눌러도 한 번). 성공하면 닫힌다.
- 닫히기 시작한 뒤(저장·삭제 성공, ×, 뒤로 가기, `actions`)에는 시트가 내려가는 동안 남아 있는 단추를 눌러도 아무 일도 없다(같은 것을 두 번 저장·삭제하지 않는다).
- `actions` 를 누르면 시트를 닫고, **닫힘이 끝난 뒤** `onPress(지금 고치던 값)` 를 부른다(다른 화면으로 가거나 다른 시트를 열어도 뒤로 가기 기록이 엉키지 않는다). 저장은 하지 않는다 — 필요하면 onPress 안에서 저장한다.
- `afterSave`(더한 것, chats 2026-12-10): 저장이 성공하면 시트를 닫고, **닫힘이 끝난 뒤** `afterSave(저장한 값)` 를 부른다(`actions` 와 같은 길). 저장한 결과로 화면을 옮길 때 쓴다 —
  `onSave` 안에서 바로 `navigate` 하면 시트가 닫히며 걷는 뒤로 가기 기록(useBackDismiss 의 `navigate(-1)`)과 겹친다. 저장에 실패하면 부르지 않는다(시험 `EditSheet.test.ts`).
  `onSave` 가 만든 것(새 id 등)은 바깥 변수에 담아 두었다가 `afterSave` 에서 쓴다(12절 `openNewRoomSheet`).
- 키보드: 화면 틀이 줄어들면 시트도 줄어들고, 고르던 입력칸을 머리줄·단추 줄에 가리지 않게 굴린다.
- 값은 `key` 로 읽고 쓴다: `'name'` → `value.name`, `'bot.enabled'` → `value.bot.enabled`(없는 칸은 저장할 때 만든다), `''` → 값 전체(list 항목이 글자 하나일 때).
  시트는 데이터 꼴 그대로가 아니어도 된다 — **보기 좋은 꼴(view model)로 바꿔 넘기고 onSave 에서 되돌린다**(아래 예).

### 필드 종류

모든 필드: `{ kind, key, label, help? }`(`help` = 아래 작은 설명, 더한 것).

| kind | 더 받는 것 | 값 | 모양 |
|---|---|---|---|
| `text` | `placeholder?`, `multiline?` | string | 한 줄 입력칸 / 여러 줄(3~8줄로 늘어남, 줄바꿈 유지). 빈칸은 `''` |
| `number` | `min?`, `max?` | number | − [칸] + 와 범위 표시. 치는 동안은 맞추지 않고 칸을 벗어날 때·저장할 때 범위로. 숫자로 읽을 수 없는 글은 값을 바꾸지 않는다 |
| `toggle` | | boolean | 스위치 줄(이름이 줄에 있다) |
| `select` | `options: { value, label, image? }[]` | string | 칩(고른 것은 노랑). 선택지에 `image`(자산 경로)가 하나라도 있으면 작은 그림(120) + 이름 칸(고른 것은 파란 고리). 선택지는 `role=radio`·`aria-checked`(묶음은 `radiogroup`) |
| `datetime` | | number(ms) | 날짜·시각 글 + 빠른 단추(지금, −1분, +1분, +10분, +1시간, 하루 전 — 앱 시계 `now()` 기준) + `<input type="date">`·`<input type="time">`(분까지. 칸으로 바꾸면 원래 값의 초는 그대로) |
| `image` | `shape?: 'circle' \| 'rounded' \| 'rect'` | `'img:<id>'` · 자산 경로 · undefined | 미리보기(모양대로) + "사진 고르기"(앨범 → `putImage`, 긴 변 1280px) + "지우기"(값만 비움) |
| `avatar` | | `AvatarSpec` | 미리보기 + "사진 고르기" + 기본 그림 세 색(민트·파랑·보라). 처음 값이 세 색이 아니면(placeholder·group·사진) "원래 그림" 칸이 남는다 |
| `person` | `multiple?`, `includeMe?`, `allowNew?`, `roomId?` | `PersonRef`(multiple 이면 `PersonRef[]`) | 고른 사람 줄 + "고르기/바꾸기"(하나) 또는 "사람 더하기"(여럿, 줄마다 × 로 빼기). 사람 고르기 시트(6절)를 연다 |
| `color` | | `'#rrggbb'` | 색 8개 + 기기 색 고르기 칸(`<input type="color">`) |
| `list` | `item: Field[]`, `newItem: () => unknown`, `max?: number` | 배열 | 항목 카드(번호, ↑ ↓ ×) 안에 item 필드들 + "추가". 항목 key 는 항목 안의 칸 이름. `max` 가 있으면 "추가" 옆에 남은 칸 수(`edit-list-room`), 다 차면 "추가" 가 꺼진다(2026-12-11, video3-more 요청 6) |

### 예: 친구 시트(friends)

```ts
import { deleteFriend, updateFriend } from '@/data/edit'
import { now } from '@/lib/clock'

function openFriendSheet(friend: Friend, goChat: (friendId: string) => void) {
  type View = {
    name: string; avatar: AvatarSpec; statusMessage: string; birthday: string; phone: string
    updated: boolean; addedAt: number
  }
  openEditSheet<View>({
    title: '친구',
    value: {
      name: friend.name, avatar: friend.avatar, statusMessage: friend.statusMessage ?? '',
      birthday: friend.birthday ?? '', phone: friend.phone ?? '',
      updated: friend.profileUpdatedAt !== undefined, addedAt: friend.addedAt,
    },
    fields: [
      { kind: 'text', key: 'name', label: '이름' },
      { kind: 'avatar', key: 'avatar', label: '프로필 사진' },
      { kind: 'text', key: 'statusMessage', label: '상태 메시지' },
      { kind: 'text', key: 'birthday', label: '생일', placeholder: '12-25', help: '월-일. 오늘이면 "생일인 친구"에 나옵니다.' },
      { kind: 'text', key: 'phone', label: '전화번호', placeholder: '숫자만' },
      { kind: 'toggle', key: 'updated', label: '업데이트 프로필에 보이기' },
      { kind: 'datetime', key: 'addedAt', label: '친구가 된 시각' },
    ],
    onSave: async (v) => {
      if (!v.name.trim()) throw new Error('이름을 적어 주세요')
      if (v.birthday && !/^\d{2}-\d{2}$/.test(v.birthday)) throw new Error('생일은 12-25 꼴로 적어 주세요')
      await updateFriend(friend.id, {
        name: v.name.trim(), avatar: v.avatar,
        statusMessage: v.statusMessage || undefined,        // undefined = 그 칸을 지운다
        birthday: v.birthday || undefined, phone: v.phone.replace(/\D/g, '') || undefined,
        profileUpdatedAt: v.updated ? (friend.profileUpdatedAt ?? now()) : undefined,
        addedAt: v.addedAt,
      })
    },
    onDelete: () => deleteFriend(friend.id),
    deleteMessage: '친구 목록에서 지웁니다. 대화는 남습니다.',
    actions: [{ label: '1:1 채팅', onPress: () => goChat(friend.id) }],
    testId: 'edit-sheet-friend',
  })
}
```

### 예: 방 시트(chats·room) — 만들어 두었다: 12절

방 시트는 `components/edit/sheets/roomSheet.ts` 에 만들어 두었다(chats, 2026-12-10). 화면은 `openRoomSheet(roomId)`·`openNewRoomSheet()` 를 부르기만 한다 — **12절**.
전에 여기 있던 예시 코드는 그 파일로 옮겨 다듬었다(들어가는 주소는 `/chat/<id>`, 1:1 상대 `friendId`, 인원 칸, 같은 친구의 1:1 방 찾기).

### 예: 메시지 시트(room)

```ts
type MessageView = {
  kind: MessageKind; text: string; sender: PersonRef; createdAt: number; photo?: string
  reactions: Reaction[]; readAuto: boolean; unread: number
}
const me = { id: ME_ID, name: myName, avatar: myAvatar, kind: 'me' } satisfies PersonRef
openEditSheet<MessageView>({
  title: '메시지',
  value: {
    kind: message.kind, text: message.text ?? '', createdAt: message.createdAt, photo: message.image?.src,
    sender: message.senderId === ME_ID ? me
      : { id: message.senderId, name: message.senderName ?? '', avatar: message.senderAvatar ?? { kind: 'default', tone: 'blue' }, kind: 'other' },
    reactions: message.reactions ?? [], readAuto: message.unreadOverride === undefined, unread: message.unreadOverride ?? 0,
  },
  fields: [
    { kind: 'select', key: 'kind', label: '종류', options: [
      { value: 'text', label: '글' }, { value: 'emoticon', label: '이모티콘' }, { value: 'image', label: '사진' }, { value: 'system', label: '안내' },
    ] },
    { kind: 'text', key: 'text', label: '글', multiline: true },
    { kind: 'person', key: 'sender', label: '보낸 사람', includeMe: true, allowNew: true, roomId: message.roomId },
    { kind: 'datetime', key: 'createdAt', label: '보낸 시각' },
    { kind: 'image', key: 'photo', label: '사진', shape: 'rounded' },
    { kind: 'list', key: 'reactions', label: '공감', newItem: () => ({ kind: 'heart', count: 1 }), item: [
      { kind: 'select', key: 'kind', label: '종류', options: [{ value: 'heart', label: '하트' }, { value: 'laugh', label: '웃음' }] },
      { kind: 'number', key: 'count', label: '수', min: 1, max: 999 },
    ] },
    { kind: 'toggle', key: 'readAuto', label: '읽음 숫자 자동' },
    { kind: 'number', key: 'unread', label: '읽음 숫자(직접)', min: 0, max: 999 },
  ],
  onSave: async (v) => {
    const isMe = v.sender.kind === 'me'
    const size = v.photo ? await getImageSize(v.photo) : undefined
    await updateMessage(message.id!, {
      kind: v.kind, text: v.text || undefined, createdAt: v.createdAt,
      senderId: v.sender.id, senderName: isMe ? undefined : v.sender.name, senderAvatar: isMe ? undefined : v.sender.avatar,
      image: v.photo ? { width: size?.width ?? 1, height: size?.height ?? 1, src: v.photo } : undefined,
      reactions: v.reactions.length ? v.reactions : undefined,
      unreadOverride: v.readAuto ? undefined : v.unread,
    })
  },
  onDelete: () => deleteMessage(message.id!),
  testId: 'edit-sheet-message',
})
```

## 6. 사람 — `PersonRef`, `openPersonPicker`

```ts
type PersonRef = {
  id: string                       // 'me'(ME_ID) = 나, 친구 id = 친구, 그 밖 = 친구가 아닌 사람(새로 만든 사람은 'person-…')
  name: string
  avatar: AvatarSpec
  kind: 'me' | 'friend' | 'other'
}
openPersonPicker(opts?: { multiple?: boolean; includeMe?: boolean; allowNew?: boolean; roomId?: string; title?: string }): Promise<PersonRef[] | null>
```

- 고르면 배열(하나만 고를 때도 길이 1), 취소(× · 뒤로 가기)면 `null`. 결과는 시트의 닫힘이 끝난 뒤 온다.
- 목록: 맨 위 찾기 칸(이름, 초성도 됨) → "새 사람 만들기"(allowNew, 찾는 중이 아닐 때) → "새로 만든 사람"(여럿 고르기에서 이 시트로 만든 사람)
  → "이 방"(roomId: 1:1 상대, `room.members`, 이 방에 글을 쓴 사람. 나는 빼고) → "나"(includeMe) → "친구 N"(전체, 가상화 목록). 한 사람이 여러 묶음에 나올 수 있다.
- 하나 고르기는 줄을 누르면 바로 끝난다(새 사람도 만들면 바로). 여럿 고르기는 줄마다 체크하고 아래 "고르기 (N)" 를 누른다.
- **새 사람은 저장소에 넣지 않는다**: `{ id: 'person-…', kind: 'other' }` 만 만든다. 메시지(`senderId`·`senderName`·`senderAvatar`)나 방 참여자(`members`)로 저장하는 것은 부른 쪽이다.
- 메시지에 쓸 때: `senderId = p.id`, 나면 `senderName`·`senderAvatar` 를 비우고, 아니면 `senderName = p.name`, `senderAvatar = p.avatar`.
  방 참여자에 넣을 때: `{ id, name, avatar }`(kind 는 뺀다).
- 친구의 지금 이름·그림을 쓴다(친구를 고치면 `updateFriend` 가 메시지·참여자까지 따라 고친다 — docs/api/data.md).
- "이 방" 사람의 계산은 `roomPeopleOf(room, messages, friends)`(`components/edit/people.ts`) 하나다. 채팅방 보낼 사람 칩도 같은 함수를 써서 순서가 같다.
  같은 파일에 `meRef(me)`·`friendRef(friend)`·`FALLBACK_AVATAR`(그림 없는 사람)·`SYSTEM_SENDER`('system', 안내 문구의 보낸 사람).

## 7. 그 밖의 부품

```ts
openClockSheet(): void
// 시계 시트: 맨 위 지금 상태(실제 시각 / 맞춘 시각에서 흐르는 중(실제보다 …) / 멈춤)와 그 시계의 시각(1초마다),
// 흐름 스위치(끄면 지금 시각에 멈춤), 날짜·시각 + "이 시각으로 맞추기", +1분·+10분·+1시간·+1일, "실제 시각으로"

confirmEdit(o: { title?: string; message: string; confirmLabel?: string; cancelLabel?: string }): Promise<boolean>
// 확인 대화상자(공용 AlertDialog). 단추 폭이 117 이라 글은 3글자 이하("확인", "삭제", "지우기"). 결과는 닫힘이 끝난 뒤

pickImage(): Promise<Blob | null>      // 앨범에서 사진 하나. 취소면 null. 누름(사용자 동작) 처리 안에서 바로 불러야 고르는 창이 열린다
pickFile(accept: string): Promise<File | null>
downloadBlob(blob: Blob, fileName: string): void
openEditMenu(): void                   // 편집 메뉴(알약이 부른다)
```

- `pickImage` 는 숨은 `<input type="file" accept="image/*">`(capture 없음, `data-testid="edit-file-input"`)를 body 끝에 잠깐 붙여 누른다.
  취소는 `cancel` 이벤트로 안다. 그 이벤트가 없는 환경을 위해, 창이 다시 포커스를 받은 뒤 1.5초가 지나도 고른 것이 없으면 취소로 본다.
  고른 사진은 부른 쪽이 `putImage(blob)` → `'img:<id>'` 로 저장한다(image·avatar 필드는 알아서 한다). APK 웹뷰에서 앨범이 열리는지는 미확인(EDITING 8절).
- 편집 메뉴를 내용 높이만큼 여는 셈(`menuHalfHeight`, `components/edit/menuLayout.ts`)은 BottomSheet 의 손잡이 줄 높이를 `BOTTOM_SHEET_GRIP_H`(`@/components/overlay/BottomSheet`, 38)로 받는다.
  전에는 같은 값을 따로 적어 두었다(고침 ui 2026-12-10, docs/requests/edit-core.md 4 — `menuLayout.test.ts` 가 셈을 지킨다).
- BottomSheet 의 `header` 안 단추·입력칸은 이제 마우스로도 눌린다(고침 ui 2026-12-10, docs/requests/edit-core.md 3). 편집 시트처럼 머리줄을 본문 맨 위에 sticky 로 둔 것은 그대로 둬도 된다.
- 토스트가 떠 있어도 그 아래(목록 줄·"+" 아래쪽)가 눌린다(고침 ui 2026-12-10, docs/requests/edit-core.md 2).

## 8. 화면 내용(content.ts 기본값) 고치기

광고·배너처럼 데이터가 아닌 화면 내용은 각 묶음의 `content.ts` 에 기본값으로 두고, 바꾼 값만 content 표에 둔다(EDITING 1절 "화면 내용").

```ts
import { readContent, useContent } from '@/data/content'
import { resetContent, setContent } from '@/data/edit'

// 화면: 바꾼 값이 없으면 기본값 그대로(평소 화면 그대로)
const cards = useContent('chats.adCards', CHAT_AD_CARDS)

// 편집: 그 광고를 tap 으로 감싸고 시트를 연다
<Editable onEdit={() => openEditSheet({
  title: '광고',
  value: { cards: readContent('chats.adCards', CHAT_AD_CARDS) },
  fields: [{ kind: 'list', key: 'cards', label: '광고 카드', newItem: () => ({ title: '', image: undefined }), item: [
    { kind: 'text', key: 'title', label: '문구' },
    { kind: 'image', key: 'image', label: '그림', shape: 'rect' },
  ] }],
  onSave: (v) => setContent('chats.adCards', v.cards),       // 값은 기본값과 같은 꼴(배열이면 배열)
  actions: [resetContentAction('chats.adCards')],                // "기본값으로": 되돌리고 성공·실패를 알림으로
})}>
  <div className="…광고…">…</div>
</Editable>
```

- "기본값으로" 단추는 `resetContentAction(key, label?)` 하나로 만든다(모든 시트가 같게: 성공 "기본값으로 되돌렸습니다", 실패는 오류 문구).
- 숫자 칸의 위 끝은 `EDIT_COUNT_MAX`(99999, `@/components/edit/editTheme`) 하나를 쓴다. 편집 부품의 글자색을 style 로 줄 때는 `EDIT_INK`(= `var(--color-ink)`).
- 키는 `<묶음>.<항목>`. 저장 값의 꼴(배열 여부·자료형)이 기본값과 다르면 `useContent` 는 기본값을 준다. `null` 은 늘 받는다(숨김).
- **탭 배지**(`chrome.tabBadges`)는 편집 메뉴의 "탭 배지" 시트가 저장한다: `{ now: number; moreDot: boolean; chats: number | null }`(chats null = 안 읽은 수 합계 자동).
  기본값은 `{ ...TAB_BADGE_CONTENT, chats: null }`(`TAB_BADGES_KEY`·`TAB_BADGES_DEFAULT`·`TabBadgeContent` 는 `@/components/edit/editMenuActions`).
  탭 틀은 이 값을 `useTabBadgeValues()`·`useChatsBadgeCount()`(`@/components/chrome/tabBadgeValues`, docs/api/chrome.md "탭 배지 값")로 읽는다 — 저장하면 하단 탭과 채팅 "안읽음" 칩이 바로 바뀐다(2026-12-10 chrome).
  시트의 "채팅 배지 숫자" 처음 값(자동일 때)은 `readUnreadTotal()`(`@/components/chrome/tabBadges`) — 탭 화면을 거치지 않고 메뉴를 열어도 지금 합계다(docs/requests/edit-core.md 12).

## 9. 사진 그리기 — `useImageSrc`

```tsx
import { useImageSrc } from '@/data/images'
const src = useImageSrc(message.image?.src)        // 'img:<id>' → blob: 주소, 자산 경로·data: 는 그대로, 읽는 중·지운 사진이면 undefined
return src ? <img src={src} alt="" className="…" /> : <div className="…빈 자리…" />
```

- `Avatar` 는 `{ kind: 'image', src: 'img:<id>' }` 를 알아서 그린다(읽는 동안·지운 사진이면 옅은 회색 면 `#ececec`). 그 밖의 그림은 예전과 똑같다.
  열리지 않는 주소(없는 파일·깨진 파일, 백업을 옮긴 뒤 등)도 같은 회색 면이다(고침 ui 2026-12-10 — 전에는 브라우저의 "깨진 그림" 표시가 그려졌다. docs/api/ui.md "Avatar").
- 사진 메시지·게시물 사진의 비율은 `getImageSize(ref)`(`@/data/edit`)로 얻어 `width`·`height` 에 넣는다.

## 10. data-testid(검사용)

| 이름 | 무엇 |
|---|---|
| `edit-float` | 떠 있는 층(편집 모드에서만) |
| `edit-pill` | "편집 중" 알약 |
| `edit-add` | "+"(기본값. `testId` 로 바꿀 수 있다) |
| `edit-pencil` | badge 의 연필 단추(기본값) |
| `edit-menu`, `edit-menu-close`, `edit-menu-<exit\|me\|clock\|badges\|sample\|clear\|export\|import>` | 편집 메뉴와 줄 |
| `edit-sheet`(또는 spec.testId), `…-close`, `…-save`, `…-delete`, `…-action-<n>`, `…-body` | 편집 시트. 메뉴의 시트: `edit-sheet-me`, `edit-sheet-badges`. 방 시트(12절): `edit-sheet-room`(`…-action-0` = 들어가기), `edit-sheet-room-new` |
| `edit-field-<key>` | 필드 틀 하나 |
| `edit-text-<key>`, `edit-number-<key>`, `edit-toggle-<key>`, `edit-select-<key>-<value>` | 입력 |
| `edit-datetime-<key>`, `edit-datetime-<now\|minus-1m\|plus-1m\|plus-10m\|plus-1h\|minus-1d>`, `edit-datetime-text` | 시각 필드 |
| `edit-image-<key>`, `edit-image-pick`, `edit-image-clear`, `edit-image-preview` | 사진 필드 |
| `edit-avatar-<key>`, `…-preview`, `…-photo`, `…-tone-<mint\|blue\|purple>`, `…-original` | 프로필 그림 필드 |
| `edit-person-<key>`, `edit-person-<key>-pick` | 사람 필드 |
| `edit-list-<key>`, `edit-list-item`, `edit-list-up`, `edit-list-down`, `edit-list-remove`, `edit-list-add`, `edit-list-room` | 목록 필드(`edit-list-room` 은 `max` 가 있을 때 남은 칸 수) |
| `edit-person-picker`, `edit-person-search`, `edit-person-head`(묶음 머리), `edit-person-row`(`data-person-id`), `edit-person-new`, `edit-person-new-name`, `edit-person-new-create`, `edit-person-done`, `edit-person-close` | 사람 고르기 |
| `edit-clock`, `edit-clock-state`, `edit-clock-now`, `edit-clock-date`, `edit-clock-run`, `edit-clock-date-input`, `edit-clock-time-input`, `edit-clock-apply`, `edit-clock-bump-<1m\|10m\|1h\|1d>`, `edit-clock-real`, `edit-clock-close` | 시계 시트 |
| `edit-confirm`, `edit-confirm-ok`, `edit-confirm-cancel` | 확인 대화상자 |
| `edit-file-input` | 파일 고르기의 숨은 input(playwright `setInputFiles` 또는 `filechooser`) |

## 11. 확인하는 법

```sh
# 알약 → 메뉴
node tools/shot.mjs friends out.png --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=edit-pill]" --wait 700
# 내 프로필 이름 바꾸기
node tools/shot.mjs friends out.png --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=edit-pill]" --wait 700 \
  --click "[data-testid=edit-menu-me]" --wait 900 --type "[data-testid=edit-text-name]=>새 이름" --click "[data-testid=edit-sheet-me-save]" --wait 900
# 시계 하루 뒤로 → 채팅 목록 표기
node tools/shot.mjs chats out.png --eval "window.__editMode.set(true)" --wait 300 --click "[data-testid=edit-pill]" --wait 700 \
  --click "[data-testid=edit-menu-clock]" --wait 900 --click "[data-testid=edit-clock-bump-1d]" --click "[data-testid=edit-clock-close]" --wait 800
```

- 메뉴에서 시트를 여는 줄은 메뉴의 닫힘(약 0.3초) 뒤에 시트가 열린다 → 다음 단계 전에 `--wait 900` 쯤.
- 사진은 playwright 의 `filechooser` 이벤트로 고른다(`page.waitForEvent('filechooser')` 와 고르기 단추 누름을 함께, 그다음 `setFiles`).
- 직접 playwright 스크립트를 쓸 때: `page.clock.setFixedTime` 을 건 **한 페이지에서 `page.goto` 를 여러 번** 하면 `performance.now()` 가
  `document.timeline` 보다 앞 문서에서 지난 시간만큼 앞서 나간다(재 보니 6177 대 3450). 그러면 시트가 닫힐 때 어둠막이 사라지는 움직임(WAAPI)의 시작이
  그만큼 늦어져, 메뉴 → 시트처럼 "닫힘이 끝난 뒤 다음 시트" 단계가 멈춘 것처럼 보인다. 이동할 때마다 새 페이지·새 문맥을 쓴다. 기기와 shot.mjs(한 번만 이동)에는 상관없다.
- 3번 누름은 `--click` 세 번을 잇달아 주면 된다(갤러리 `edit-editable` 의 제목으로 확인).
- 테스트: `components/edit/*.test.ts`(3번 누름 판정, Editable 꺼짐 = 같은 요소, 편집 시트 값·저장·삭제).

## 12. 방 시트 — `openRoomSheet` · `openNewRoomSheet` (chats 가 만듦, room 도 씀)

```ts
import { openNewRoomSheet, openRoomSheet } from '@/components/edit/sheets/roomSheet'

openRoomSheet(roomId: string, options?: { onEnter?: (roomId: string) => void }): void
openNewRoomSheet(options?: { onEnter?: (roomId: string) => void }): void
```

- **`openRoomSheet(roomId, { onEnter })`** — 방 하나를 고친다(EDITING 4절 chats·room). 저장소에서 그 방을 읽은 뒤 열리므로 아주 잠깐 늦게 뜬다. 없는 방이면 알림("없는 채팅방입니다")만.
  읽는 동안 또 부르면(빠르게 두 번 누름) 버린다 — `openAfterLoad(load, open, { missing, fail })`(`components/edit/openAfterLoad.ts`). 말풍선 메시지 시트도 같은 것을 쓰고, 막음은 시트 종류를 가리지 않는 하나다. 저장소를 읽은 뒤 여는 새 시트도 이것으로 연다.
  - 필드: 이름(비우면 참여자 이름을 `", "` 로 이음) · 종류(1:1 / 단체 / 팀채팅 / 채널) · 참여자(사람 고르기 여럿, 새 사람 만들기, 그 방 사람 먼저) · 사진(AvatarSpec) ·
    인원(이름 옆 숫자, 0 = 없음) · 알림 끔 · 안 읽은 수(목록 배지, 0..99999 — 300 이 넘으면 "300+") · 자동 답장. 그리고 **삭제**(확인 → 방과 그 메시지 전부, `deleteRoom`).
  - `onEnter` 를 주면 **"들어가기"** 단추가 생긴다(`edit-sheet-room-action-0`). 저장하지 않고 시트를 닫은 뒤 `onEnter(roomId)` 를 부른다 — 보통 `go('/chat/' + id)`(`useNavigateOnce`). 채팅방 안에서 열 때는 주지 않는다.
  - 저장하는 칸(`updateRoom`): `title`(비우면 참여자 이름), `kind`, `avatar`, `members`(비면 지움), `memberCount`(0 이면 지움), `muted`(꺼짐이면 지움), `unreadCount`,
    `bot.enabled`(답장 문장·간격은 그대로, 없던 설정을 꺼진 채 만들지 않음), `friendId`(1:1 방만: 지금 상대가 참여자에 남아 있으면 그대로, 빼면 첫 친구, 친구가 없으면 지움.
    다른 종류의 방에서는 건드리지 않음). 마지막 메시지(미리보기·시각·순서)는 메시지에서 계산하므로 이 시트에 없다. 고치지 않고 저장하면 보이는 것은 그대로다.
  - 참여자 목록이 없는 방(예시 데이터)은 1:1 상대(`friendId`)를 참여자로 보인다(그 친구가 지워졌으면 방 이름·그림으로, "친구 아님"). 그대로 저장하면 그 상대가 참여자 목록에 들어간다(보이는 것은 같다).
    예시 단체방은 참여자 목록이 비어 있다(말풍선의 이름·그림은 메시지마다 있다).
  - 채팅방 안에서 "삭제"하면 `deleteRoom` 이 끝나는 순간 그 방 화면의 `useRoomOrNull` 이 `null` 이 된다. 화면이 그때 바로 `/chats` 로 옮기면 시트가 닫히며 걷는
    뒤로 가기 기록(같은 주소에 쌓아 둔 한 칸 — useBackDismiss)과 겹친다. chats 가 본 것(2026-12-10): 오류 없이 /chats 로 돌아오지만 /chats 가 기록 두 칸(idx 0·1)이 되어 시스템 뒤로 한 번이 같은 화면으로 간다 → docs/requests/room.md 6.
- **`openNewRoomSheet({ onEnter })`**(채팅 탭 "+") — 종류 · 참여자 · 이름 → **저장**하면 방을 만들고, 시트가 다 닫힌 뒤 `onEnter(방 id)`(5절 `afterSave`).
  - 메시지가 없는 방은 채팅 목록에 나오지 않는다(docs/api/data.md E2 `createRoom`). 그래서 만든 뒤 바로 그 방으로 들어가 첫 메시지를 쓰게 한다.
  - **1:1**: 참여자의 첫 사람이 상대. 친구면 그 친구와의 1:1 방(`friendId` 가 같고 종류 `direct`)이 이미 있는지 먼저 찾아, 있으면 새로 만들지 않고 그 방으로 들어간다
    (알림 "이미 있는 1:1 채팅방으로 들어갑니다"). `createRoom` 은 이 확인을 하지 않고, `openDirectRoom`(`@/data/actions`)은 없으면 방을 바로 만들어 버려서 찾기만 따로 한다.
    친구가 아닌 새 사람이면 이름 = 그 사람 이름, 그림 = 그 사람 그림, 상대(`friendId`) 없음. 1:1 에 두 사람 이상을 고르면 알림("1:1 은 상대 한 사람만 고르세요")만 띄우고 시트는 그대로.
  - 단체·팀채팅·채널: 이름·그림·인원은 `createRoom` 이 참여자로 채운다(이름 = 이름들을 이음, 그림 = 묶음 그림, 인원(단체·팀) = 참여자 + 나). 이름도 참여자도 없으면 알림만.
  - 사진·알림 끔·안 읽은 수는 만든 뒤 방 시트에서 바꾼다(첫 메시지를 쓰면 목록에 나오고, 줄의 연필로 연다).
- 순수 함수(시험용으로 내보냄): `toRoomView(room, friends)`, `toRoomPatch(view, room)`, `createOrFindRoom(view) → { id, existed }`. 숫자 칸의 위 끝은 공용 `EDIT_COUNT_MAX`(editTheme.ts).
  시험 `components/edit/sheets/roomSheet.test.ts`.
