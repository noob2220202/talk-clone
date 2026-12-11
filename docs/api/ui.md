# 공용 부품(ui) 사용법

치수·색·움직임의 근거는 `docs/spec/ui.md`. 움직임 값은 `app/src/components/overlay/motion.ts` 한 곳에 있다.
모든 오버레이는 `#overlay-root`(AppFrame 의 화면 틀 맨 위 층)로 포털되어 그려진다. 화면 안 어디에 써도 화면 전체를 덮는다.

```ts
import { TopSheet } from '@/components/overlay/TopSheet'
import { BottomSheet, BOTTOM_SHEET_GRIP_H } from '@/components/overlay/BottomSheet'
import { AlertDialog } from '@/components/overlay/AlertDialog'
import { PopoverMenu } from '@/components/overlay/PopoverMenu'
import { CoachMark } from '@/components/overlay/CoachMark'
import { toast } from '@/components/overlay/toast'
import { useBackDismiss } from '@/components/overlay/useBackDismiss'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { OverlayOutlet } from '@/components/overlay/OverlayOutlet'
import { useReportOutletClosed } from '@/components/overlay/outletVisit'
import { ICON_PRESS } from '@/components/overlay/motion'
import { Dim } from '@/components/overlay/Dim'
import { Avatar, SquircleFill } from '@/components/ui/Avatar'
import { Badge, ROOM_BADGE_MAX, LIST_BADGE_MAX } from '@/components/ui/Badge'
import { SubAppBar } from '@/components/ui/SubAppBar'
import { Pressable } from '@/components/ui/Pressable'
```

확인 화면: `dev/gallery?item=<이름>` — topsheet-friendadd, topsheet-newchat, dialog, dialog-plain, popover, toast, toast-keep, avatar, avatar-list, avatar-photo, avatar-missing, badge, bottomsheet-header, subappbar, press, back.

## 범위 축소(2026-12-09) 뒤의 정리 — ui-followup

- 빠진 화면만 가리키던 갤러리 장면과 검사 캡처를 지웠다: `avatar-openchat`(지금 탭의 오픈채팅 기본 그림), `bottomsheet`(채팅방 첨부 시트).
- 부품·자료형은 이름을 바꾸지 않으려고 그대로 남겼다가, 총괄 결정(2026-12-10, shared-fix)으로 쓰는 곳이 없는 것을 지웠다:
  Avatar 의 `openchat` 종류와 `data/avatar.ts` 의 `OpenChatTone`, Badge 의 `new`(N). app/src·갤러리·검사 명세에서 쓰는 곳이 없음을 확인했다.
  `BottomSheet` 는 남긴다 — 다음 단계 편집 시트가 그 위에 만들어진다(docs/EDITING.md 1절).
- `AlertDialog`·`toast()` 는 다음 단계의 편집 모드가 확인 창으로 쓴다. 치수 근거가 빠진 화면(오픈채팅 입장, 쇼핑 탭)의 장면뿐이라 갤러리 `dialog`·`dialog-plain`·`toast` 장면과 검사 캡처는 남겼다(겹쳐 보려고 그 장면의 글을 그대로 씀).
- 새로 더한 것: Pressable 의 움직임 props(아래 "Pressable"), 기본 프로필 색 다시 잼(아래 "Avatar"), 사진(image) 확인.
- 고친 것: 주소로 연 위 시트(friends/add, chats/new)를 **시스템 뒤로 가기**로 닫을 때 콘솔 오류(같은 key 둘)가 나고 닫힘 움직임 없이 사라지던 것(docs/requests/friend-add.md 1).
  네 오버레이가 `useBackDismiss` 를 직접 부르지 않고 새 부품 `BackDismiss` 를 곁에 둔다(아래 "useBackDismiss"). props·쓰는 법은 그대로.

## 편집 단계의 손질(2026-12-10) — ui

평소 모드 화면은 아래 둘(머리줄 제목 1 왼쪽, 팀채팅 안내 본문 1 아래)만 기준 쪽으로 옮겼고, 나머지는 누름·쓰는 법·편집에서만 보이는 모습이다. 자세한 것은 각 부품 절.

| 무엇 | 바뀐 것 | 요청 |
|---|---|---|
| toast | 토스트가 떠 있어도 그 높이의 목록 줄·편집 "+" 가 눌린다(토스트 상자 위도 통과) | edit-core 2 |
| BottomSheet | `header` 안 단추·입력칸이 마우스로도 눌린다. 손잡이 줄 높이 `BOTTOM_SHEET_GRIP_H`(38) 내보냄 | edit-core 3·4 |
| Avatar | 사진이 없을 때(열리지 않는 주소·지워진 `img:`·불러오는 중) 옅은 회색 면. `rim` prop(가장자리 선 끄기). 같은 모양의 단색 칸 `SquircleFill` | chats 8, search 3·4 |
| Badge | 기본 상한 300(`ROOM_BADGE_MAX`, 넘으면 "300+"), 목록 합계용 `LIST_BADGE_MAX`(999) | 편집 조사(edit-research) |
| SubAppBar | 제목 상자 106(잉크 107, 기준과 같음). ← 눌림 원이 상단바 아이콘과 같은 움직임(`ICON_PRESS`) | chats 9, 점검 |
| CoachMark | 본문 두 줄 1 아래로(버튼 자리는 그대로) | chats 9 |
| OverlayOutlet | 같은 주소가 history 에 두 칸 쌓였을 때 ← 로 닫아도 주소와 시트가 어긋나지 않는다 | 점검(빠른 두 번 누름) |
| Pressable | 머리 주석을 지금 값(`ICON_PRESS`)에 맞게 | 점검 |
| Pressable · SubAppBar | `circleFrom="pointer"` 는 처음 원이 다 커진 원 밖으로 나가지 않게 누른 자리를 당김. ← 처음 지름 56 | verify-shared(아래 SubAppBar·Pressable 절) |
| 갤러리 | 아바타·배지·머리줄·누름 장면을 `dev/galleryUiScenes.tsx` 로 나눔(장면 이름·testId 그대로) | verify-shared(300줄) |

## 후속(2026-12-11) — shared-chats

| 무엇 | 바뀐 것 | 근거 |
|---|---|---|
| toast | 바탕 불투명 #707070 → 반투명 `rgba(66,66,66,0.74)` + `backdrop-filter: blur(33u)`. 안쪽 여백 위 23·아래 29 → 위 24·아래 28(상자 크기 그대로, 글 1 아래). 글자는 흰색 그대로 | video3 쇼핑 토스트 f2090~f2250(docs/spec/ui.md 2.6) |
| PopoverMenu | 그림자 `3u 4u 16u .12, 0 0 4u .05` → `2.5u 5u 19.5u rgba(0,0,0,.16), 0 0.5u 7.5u rgba(0,0,0,.08)`. 쓰는 법 그대로 | 스크린샷 3 #02 단면(docs/spec/ui.md 2.4) |
| Pressable | `rectFrom?: 'fill' \| 'pointer'` 추가(기본 'fill' = 지금과 같음). `motion.ts` 에 `RECT_RIPPLE` | video3 k015 내 프로필 줄(docs/spec/ui.md 3.6) |
| 갤러리 | `press` 장면에 `g-press-rect-pointer`(내 프로필 줄과 같은 칸·색으로 rectFrom="pointer") | 확인용 |
| 검사 ui.json | `dialog`·`dialog-plain`·`topsheet-newchat` 을 갤러리 대신 같은 부품이 뜨는 실제 화면(`open/open-1`·`open/open-2`·`chats/new`)에서 찍음. 마스크는 그대로 | 상자 둘레 띠가 기준 화면과 같아지게(docs/spec/ui.md 6) |

## 편집 모드

공용 부품에는 편집 모드에서만 그리는 것이 없다(편집 알약·"+"·시트는 `@/components/edit`). 편집 부품이 기대는 공용 동작은 위 표의 것들이다:
토스트 아래 누름 통과, BottomSheet `header` 안 단추·입력칸, `BOTTOM_SHEET_GRIP_H`, 사진이 없을 때의 회색 면(지운 `img:` 포함), 같은 주소 위 시트 다시 열기(OverlayOutlet).
확인(verify-shared, 2026-12-10, playwright): 토스트 가운데를 누르면 밑의 채팅 줄이 열림 · 시트 머리 단추를 마우스·터치(폭 720·360)로 누름, 150 끌면 시트가 따라옴, 터치 5 움직임은 누름·40 은 끌기 ·
위 시트를 ←·시스템 뒤로·주소로 바로 열기 뒤 다시 열기(친구·채팅) · 빈 계정의 모든 주소에서 오류 없음.

## 공통 규칙(오버레이)

- `open` 으로 열고 닫는다. 부품을 `{open && <X/>}` 로 빼지 말고 항상 그려 둔 채 `open` 만 바꾼다(그래야 닫히는 움직임이 나온다).
- `onClose`: 부품이 "닫아 달라"고 할 때(뒤로 가기, 어둠막 누름, 팝오버 항목 누름 등). 여기서 `open` 을 false 로 바꾼다.
- `onExited`: 닫히는 움직임이 끝난 뒤 한 번. **open 이 false 가 되어 닫힌 경우에만** 불린다(주소가 바뀌어 부품째 빠질 때는 안 불림 — 아래 주소 시트 참고).
- `dismissOnDim`: 어둠막을 누르면 닫을지. 기준 영상에 장면이 없어 기본 false.
- `dismissOnBack`: 뒤로 가기로 닫을지. 대화상자·아래 시트·팝오버는 기본 true, 위 시트는 기본 false(주소로 여는 시트라서).
- `testId`: 바깥 상자의 `data-testid`. 어둠막은 `<testId>-dim`.

## TopSheet — 위에서 내려오는 시트

| prop | 형 | 설명 |
|---|---|---|
| open | boolean | |
| onClose | () => void | |
| onExited? | () => void | 닫힘 움직임이 끝난 뒤 |
| children | ReactNode | 흰 시트 안 내용. 상태바 높이만큼의 위 여백은 시트가 넣는다. 높이는 내용대로 |
| below? | ReactNode | 시트 바로 아래(어둠막 위)에서 시트와 함께 움직이는 것(QR 카드, 안내). 위치는 여백으로 정한다 |
| dismissOnDim? | boolean | 기본 false |
| dismissOnBack? | boolean | 기본 false |
| testId? | string | |

### 주소로 여는 시트(friends/add, chats/new) — 권장 방식

1. 부모 경로 화면(친구 탭·채팅 탭)은 `<Outlet/>` 대신 `<OverlayOutlet/>` 을 둔다. 뒤로 가기로 주소가 바뀌어도 빠지는 시트를 잠시 붙잡아 닫힘 움직임을 재생한다.
2. 시트 화면은 열린 채로 시작하고, 화면 안 버튼으로 닫을 때는 **움직임이 끝난 뒤** 주소를 되돌린다.

```tsx
// 부모: 친구 탭 화면
export function FriendsScreen() {
  return (
    <>
      {/* …목록… */}
      <OverlayOutlet />
    </>
  )
}

// 자식 경로 friends/add 의 화면
export function FriendAddSheet() {
  const navigate = useNavigate()
  const [open, setOpen] = useState(true)
  const close = () => setOpen(false)
  return (
    <TopSheet open={open} onClose={close} onExited={() => navigate(-1)} testId="friend-add-sheet"
      below={<div className="pt-25">{/* QR 카드 */}</div>}>
      <SubAppBar title="친구 추가" onBack={close} backTestId="friend-add-back" />
      {/* 방법 버튼 줄 */}
    </TopSheet>
  )
}
```

- 시스템 뒤로 가기: 주소가 `friends` 로 바뀜 → OverlayOutlet 이 자식을 붙잡아 둔 채 TopSheet 가 닫힘 움직임 → 끝나면 지움. 이때 `onExited` 는 불리지 않는다(이미 주소가 바뀌었으므로 navigate(-1) 을 또 하면 안 되기 때문).
- ← 버튼: `open=false` → 닫힘 움직임 → `onExited` → `navigate(-1)` → 주소가 `friends` 로. OverlayOutlet 은 이미 닫힌(빈) 자식을 바로 지운다.
- 같은 시트를 다시 열면 새로 그린다(닫힌 시트가 되살아나지 않는다). ← 로 닫든 시스템 뒤로 가기로 닫든 같다 — 아래 "OverlayOutlet 이 고친 것".
- 같은 주소가 history 에 두 칸 쌓여도(사람+·새 채팅을 빠르게 두 번 누름) 주소와 화면이 맞는다: ← 로 닫으면 한 칸 돌아가 주소가 그대로 `/friends/add` 이므로 시트가 새로 열리고, 한 번 더 ← 하면 부모로 간다.
  이를 위해 `TopSheet` 가 OverlayOutlet 안에서 `open=false` 로 닫히면 `onExited` 바로 앞에 "스스로 닫혔다"를 알린다(`useReportOutletClosed`, 쓰는 쪽은 할 것 없음).
  TopSheet 말고 다른 부품으로 주소 오버레이를 만들면, 닫힘 움직임이 끝나 주소를 되돌리기 직전에 `useReportOutletClosed()` 가 돌려준 함수를 부른다(OverlayOutlet 밖에서는 아무 일 없음).
- `navigate(-1)` 대신 `useGoBack('/friends')`(이전 항목이 없으면 그 주소로 바꿈)를 써도 된다. 지금 `AddFriendSheet` 가 `onExited={goBack}` 으로 이렇게 한다.
- 주소로 바로 들어온 경우(history 에 이전 항목이 없음) `navigate(-1)` 은 앱 밖으로 나갈 수 있다. 그럴 걱정이 있으면 `onExited={() => navigate('/friends', { replace: true })}` 를 쓴다.
- 시트에서 다른 화면(QR 스캔 등)으로 갈 때는 기준 영상대로 `navigate('/add-friend/qr', { replace: true })` (시트는 움직임 없이 바로 사라진다 — spec/friend-add.md).
- OverlayOutlet 은 router.tsx 가 자식 경로를 그 화면 아래에 두어야 쓸 수 있다(app 담당). 쓰지 않아도 동작은 하지만, 시스템 뒤로 가기 때 닫힘 움직임 없이 바로 사라진다.

#### OverlayOutlet 이 고친 것(2026-12-10, docs/requests/chats.md 6)

- 있던 일: 위 권장 방식(← → `open=false` → `onExited` 에서 `navigate(-1)`)으로 닫은 뒤 같은 주소를 다시 열면 주소만 바뀌고 시트가 안 나왔다(새로 고칠 때까지).
- 까닭(코드와 실험으로 확인): 시트 안쪽 `AnimatePresence propagate` 가 이미 비어 있으면, 주소가 바뀌어 OverlayOutlet 의 자식이 빠지기 시작하는 바로 그 커밋에서
  안쪽이 "다 빠졌다"를 알린다. 그런데 motion 15.0.2 의 바깥 `AnimatePresence` 는 그 커밋의 layout effect 에서야 빠지는 자식을 명단에 올리므로(자식의 effect 가 먼저 돎) 알림이 버려진다.
  그래서 빠지는 자식이 끝나지 않고 남고, key 가 주소(`/friends/add`)라 다시 오면 닫힌 그 시트가 되살아났다.
  (vitest 로 두 겹 AnimatePresence 를 같은 순서로 만들어 보니 바깥 자식이 1개 남음 → 아래처럼 고치면 0개.)
- 고친 것(`components/overlay/OverlayOutlet.tsx`, 쓰는 쪽은 바꿀 것 없음):
  - 자식이 빠질 때 `usePresence()` 로 받은 `safeToRemove` 를 passive effect 에서 직접 부른다. 모든 layout effect 뒤라 버려지지 않는다.
    motion 은 빠지는 자식 안에서 `usePresence` 로 등록한 것(이 `Frozen` 과 시트 안쪽 `AnimatePresence propagate`)이 **모두** 끝났다고 알려야 지운다.
    그래서 시스템 뒤로 가기 때는 안쪽 시트의 닫힘 움직임이 끝난 뒤에 지워지고(②), ← 로 이미 닫힌 뒤에는 바로 지워진다(①).
  - key 를 "들어온 차례:주소" 로 바꿨다. 같은 주소에 다시 들어오면 새 자식이라 혹시 빠지는 중인 것이 있어도 되살아나지 않는다. 같은 주소 안에서 history 항목만 바뀔 때(BackDismiss 의 같은 주소 항목)는 key 가 그대로다.
  - 더 고침(2026-12-10, ui 편집 단계): 주소(pathname)만 보던 것을 history 항목(`location.key`)도 보게 했다. 새 방문이 되는 때는 ① 주소가 바뀜, ② 같은 주소에서 항목이 바뀌었는데 그 방문의 오버레이가 이미 스스로 닫혔다고 알려 옴(`outletVisit.ts`).
    열려 있는 동안 항목만 바뀌면(대화상자가 쌓은 같은 주소 항목, 같은 주소 두 칸에서 시스템 뒤로 가기) 그대로라 시트가 닫혔다 다시 열리지 않는다.
    고치기 전: 같은 주소 두 칸에서 ← → 한 칸 돌아가도 주소가 같아 닫힌 시트를 붙잡은 채 멈춤(주소는 /chats/new, 시트 없음, ← 도 없어 한 번 더 시스템 뒤로 가기가 필요).
    확인: OverlayOutlet.test.ts 다섯 시험(아래 둘 + 두 칸에서 ← 두 번 · 열린 채 항목만 바뀜 · 닫힌 뒤 같은 주소로 다시 쌓음),
    캡처 도구의 브라우저에서 friends 사람+·chats 새 채팅을 30ms 사이로 두 번 누름 → ← (주소 그대로, 시트 1) → ← (부모, 시트 0) → 다시 열기 → 시스템 뒤로 → 다시 열기 → ← 모두 주소와 시트 수가 맞음, 오류 없음.
- 확인(캡처 도구의 브라우저, 프레임마다 층 위치·어둠막·남은 부품 수를 읽음):
  ① friends 사람+ → ← : 층이 0 → −1600 으로 약 0.33초(프레임 −7, −21, −45, −78 …, 고치기 전과 같은 곡선), 어둠막은 끝까지 1 → 지워짐, 다시 열면 시트가 나옴.
  ② 시스템 뒤로 가기(`history.back()`): 같은 곡선으로 약 0.35초, 콘솔 오류·경고 없음, 다시 열기 됨.
  ③ ← 와 뒤로 가기 각각 뒤에 다시 열기 세 번씩: 모두 나옴. ④ 열자마자 닫기(0.1~0.2초)를 다섯 번: 남은 층·부품 0, 오류 없음.
  ⑤ /friends/add 의 QR(주소 바꿈 → 뒤로 가기는 /friends)·연락처로 추가 → 결과 카드 "1:1 채팅"(/chats 로 바꾼 뒤 /chat/empty, 뒤로 가기는 /chats) 그대로 동작.
  ← 를 누르고 0.35초 안에 시스템 뒤로 가기를 또 누르면 두 칸 돌아간다(누른 두 번이 각각 한 칸 — 일부러 막지 않음).
- **chats 의 임시 해결은 이 방식으로 되돌려도 된다**: `screens/chats/NewChatSheet.tsx` 의 ← 가 지금은 주소부터 되돌린다(`goBack` 을 바로 부름).
  친구 추가 시트처럼 `const [open, setOpen] = useState(true)`, ← 와 `onClose` 에서 `setOpen(false)`, `onExited={goBack}` 으로 바꾸면 기준처럼 움직임이 바로 시작된다(지금은 약 0.06초 늦음).
  바꾼 뒤 확인: `node tools/shot.mjs chats out.png --click "[data-testid=chats-new]" --wait 700 --click "[data-testid=chats-newchat-back]" --wait 1000 --click "[data-testid=chats-new]" --wait 700` → 시트가 보여야 한다.

## BottomSheet — 아래에서 올라오는 시트

> 첨부 시트가 범위 축소로 빠졌고, 지금은 편집 부품(편집 시트·편집 메뉴·시계·사람 고르기)이 쓴다. 갤러리 `bottomsheet-header`: header 안 단추·입력칸이 눌리는지(누른 것을 화면 글로 남김).

| prop | 형 | 설명 |
|---|---|---|
| open, onClose, onExited? | | 공통 |
| header? | ReactNode | 손잡이 아래, 끌 수 있는 머리 부분(예: "최근 사진" 줄). 안의 단추·입력칸은 마우스·터치로 눌린다 |
| children | ReactNode | 스크롤되는 본문 |
| halfHeight? | number | 반쯤 펼친 높이(u, 화면 아래 끝부터). 기본 792.5 |
| dismissOnDim? | boolean | 기본 false |
| dismissOnBack? | boolean | 기본 true |

- 손잡이·머리 부분을 끌면 따라오고, 놓으면 가장 가까운 단계(끝까지 펼침 · 반쯤 · 닫힘)로 간다. 닫힘이면 `onClose` 를 부른다.
- 본문을 끝까지 스크롤한 뒤 끌어서 펼치는 동작(기준 영상)은 아직 머리 부분 끌기로만 된다.
- header 안의 단추·입력칸·링크(`button, input, textarea, select, a, label, [role=button]`) 위에서 시작한 누름은 바로 붙잡지 않는다(고침 2026-12-10, docs/requests/edit-core.md 3).
  - 그대로 떼면 그 단추의 click 이 난다(마우스·터치 모두). 전에는 손잡이 줄이 누르자마자 포인터를 붙잡아 마우스 click 이 손잡이 줄로 갔다.
  - 16u(`DRAG_SLOP`, 정한 값) 넘게 끌면 그때부터 시트 끌기다. 끈 뒤에 오는 click 은 먹는다(터치는 조금 끌어도 click 이 오므로).
  - 확인(캡처 도구의 브라우저, 갤러리 `bottomsheet-header`): 마우스 click·터치 tap 으로 단추 눌림·입력칸 포커스, 단추 위에서 마우스로 150 끌면 시트가 126 따라옴(16 넘은 뒤부터) → 놓으면 반쯤으로,
    화면 폭 360(1u = 0.5px)에서 단추 위를 터치로 5px 끌면 click, 9~40px 끌면 시트만 움직이고 click 없음, 손잡이를 마우스·터치로 끌어 내리면 닫힘.
- `BOTTOM_SHEET_GRIP_H`(38): 손잡이 줄 높이(u). 내용 높이만큼 여는 쪽이 `halfHeight` 를 셈할 때 쓴다(`components/edit/menuLayout.ts`, docs/requests/edit-core.md 4).

```tsx
const [open, setOpen] = useState(false)
<BottomSheet open={open} onClose={() => setOpen(false)} header={<RecentPhotosHeader />} testId="room-attach">
  <AttachMenu />
</BottomSheet>
```

## AlertDialog — 가운데 대화상자

> 기준 장면(오픈채팅 입장, video1 @118·@122)은 빠진 화면이지만 부품은 남는다(다음 단계 편집 모드의 확인 창).

| prop | 형 | 설명 |
|---|---|---|
| open, onClose, onExited? | | 공통 |
| title? | string | 없으면 제목 없는 배치(본문 위 여백·버튼 간격이 다름) |
| children | ReactNode | 본문. 문자열이면 `\n` 으로 줄을 나눈다 |
| actions | `{ label, onPress, testId? }[]` | 왼쪽 → 오른쪽 순서. 기준: `['취소','참여']`, `['확인']` |
| dismissOnDim? / dismissOnBack? | | 기본 false / true |

버튼을 눌러도 자동으로 닫히지 않는다. `onPress` 에서 `open` 을 false 로 바꾼다.

```tsx
<AlertDialog open={open} onClose={close} title="채팅방 참여 허용"
  actions={[{ label: '취소', onPress: close }, { label: '참여', onPress: () => { join(); close() } }]}>
  {'내보내기가 해제되었습니다. 해당 채팅방에\n다시 참여하시겠습니까?'}
</AlertDialog>
```

## PopoverMenu — 상단바 메뉴

| prop | 형 | 설명 |
|---|---|---|
| open, onClose, onExited? | | 공통 |
| items | `{ label, onPress, testId? }[]` | 항목 하나 높이 90. 누르면 onPress 뒤 onClose |
| top? / right? / width? | number(u) | 기본 135 / 33.5 / 367 (채팅 탭 톱니 아래) |
| dismissOnBack? | boolean | 기본 true |

바깥(투명 막)을 누르면 `onClose`. 막이 눌림을 가로채므로 바깥의 버튼은 첫 누름에 반응하지 않는다.

## toast(text, duration?)

```ts
toast('와이파이 환경이 아닌 경우\n데이터 사용료가 발생할 수 있습니다.')
```

OverlayHost(AppFrame 이 이미 그림)가 화면 아래(제스처 바 위 135)에 띄운다. 새 글이 오면 바로 바뀐다. 기본 2초(임시값). 눌림은 통과한다(토스트 상자 위도 — 안드로이드 토스트처럼).
고침(2026-12-10, docs/requests/edit-core.md 2): 토스트 줄(화면 폭 전체)이 `pointer-events-none` 클래스를 달고도 누름을 막았다 — `index.css` 의 `#overlay-root > * { pointer-events: auto }` 가 Tailwind 층 밖 규칙이라 클래스를 이김.
토스트 줄에 `style={{ pointerEvents: 'none' }}` 을 주어 고쳤다. 확인: 채팅 탭에서 토스트를 띄운 채 토스트 가운데를 누르면 그 아래 채팅방이 열림, 편집 장면(`edit-editable`)에서 토스트 높이의 목록 줄과 편집 "+" 의 아래쪽(토스트 줄과 26 겹침)이 눌림.
`toast(text, Infinity)` 는 돌려받은 id 로 `useToastStore.getState().hide(id)` 할 때까지 떠 있다(갤러리 `toast-keep`).
기준 장면(쇼핑 탭, video1 @144)은 빠진 화면이지만 부품은 남는다(다음 단계 편집 모드).
바탕(2026-12-11): 반투명 `rgba(66,66,66,0.74)` + `backdrop-filter: blur(33u)` — 아래 화면이 비쳐 색이 바탕에 따라 바뀐다(흰 바탕 위 #727272, video3 쇼핑 토스트에서 잼, docs/spec/ui.md 2.6).

## CoachMark — 어둠막 위 기능 안내

| prop | 형 | 설명 |
|---|---|---|
| title, body | string | body 는 `\n` 으로 두 줄 |
| actionLabel?, onAction? | | 테두리 알약 버튼 |
| image?, imageWidth?, imageHeight? | | 기본 `/assets/ui/coach-teamchat.png` 320 x 147(스크린샷 3 #10 에서 자름) |

위치는 쓰는 쪽이 정한다. 새로운 채팅 시트에서는 `TopSheet` 의 `below` 안에 `pt-284`(시트 아래 545 → 그림 위 829, 그림 아래 끝 976)로 둔다(갤러리 `topsheet-newchat`).

## useBackDismiss(open, onClose)

직접 만든 오버레이에서 뒤로 가기를 닫기로 바꿀 때.

- 열릴 때 같은 주소로 history 항목을 하나 쌓는다(`navigate(같은 주소, { state: { __overlays: [...] } })`).
- 뒤로 가기 → 그 항목만 빠짐(주소는 그대로) → `onClose()`.
- 화면 안에서 닫기(`open` → false) → 쌓은 항목을 `navigate(-1)` 로 걷는다.
- 열린 채로 부품이 사라지면(unmount) 역시 걷는다.
- 주의
  - 열려 있는 동안 다른 주소로 `navigate(...)` 하면 쌓은 항목은 그 아래 남는다. 나중에 뒤로 가기로 돌아오면 같은 주소가 한 번 더 나온다(한 번 더 뒤로 가야 함). 오버레이를 먼저 닫고 이동하거나, `replace: true` 로 이동한다.
  - 같은 주소의 `location.state` 를 쓰는 화면은 `__overlays` 키를 건드리지 않는다.
  - 여러 개를 겹쳐 열면 위에 연 것부터 닫힌다.
- 확인: `node tools/shot.mjs "dev/gallery?item=back" out.png --click "[data-testid=g-back-open]" --wait 500 --eval "history.back()" --wait 600` → 화면 log 가 `open,close,exited`.

### BackDismiss — 같은 일을 부품으로

```tsx
return (
  <>
    <BackDismiss open={dismissOnBack && open} onClose={onClose} />
    <OverlayPortal>
      <AnimatePresence propagate onExitComplete={exited}>{open && <Body key="body" … />}</AnimatePresence>
    </OverlayPortal>
  </>
)
```

- 하는 일은 `useBackDismiss(open, onClose)` 와 같고 아무것도 그리지 않는다.
- **`AnimatePresence propagate` 로 닫힘 움직임을 재생하는 오버레이는 훅 대신 이것을 쓴다.** 훅은 `useLocation` 을 써서 부른 부품을 주소가 바뀔 때마다 다시 그린다.
  OverlayOutlet 이 주소로 연 오버레이를 빼는 중에 그 오버레이가 다시 그려지면 motion 15.0.2 가 같은 key 의 자식을 둘 만들어 오류가 나고 닫힘 움직임이 사라진다(고치기 전 위 시트에서 있던 일).
  같은 까닭으로, OverlayOutlet 안에 그리는 시트 화면도 주소가 바뀔 때 다시 그려지는 훅(`useLocation` 등)을 쓰지 않는다(`useNavigate` 는 데이터 라우터에서 주소를 구독하지 않아 괜찮다).
- 확인: 주소로 연 시트를 시스템 뒤로 가기로 닫으면 오류 없이 층이 0.35초 동안 올라간 뒤 사라진다(friends → 사람+, chats → 새 채팅).

## Dim

`<Dim alpha={0.5} onClick={…} />`. 화면 전체를 덮는 검정 막. opacity 0 으로 시작하므로 쓰는 쪽이 `data-part="dim"` 요소의 opacity 를 움직인다. 진하기 값은 `DIM_ALPHA`(motion.ts).

## Avatar

| prop | 형 | 설명 |
|---|---|---|
| spec | AvatarSpec(`@/data/avatar`) | default(tone: 'mint' \| 'blue' \| 'purple') · image · placeholder(hue) · group(members) |
| size | number(u) | 90(목록), 64.5(내 프로필), 43(단체방 칸) |
| rim? | boolean | 가장자리의 검정 6% 선(기본 true). 기준에서 잘라 온 로고처럼 그림이 자기 가장자리를 이미 품고 있으면 `false`. 단체방이면 칸마다 |
| className?, testId? | | 자리 잡기용 클래스 |

`AvatarTone` 을 `data/avatar.ts` 에 추가하고 default 의 tone 을 그 세 값으로 좁혔다(data 의 `DefaultTone` 과 같은 값). group 은 최대 4명, 2 x 2 칸을 왼쪽 위부터 채운다.

`placeholderFill(hue)`(`@/components/ui/avatarFill`): placeholder(사진 대신 그린 빈 자리)의 색 `hsl(hue 30% 80%)`. 같은 색으로 다른 크기의 자리를 그릴 때 쓴다(프로필 사진 크게 — 2026-12-11, docs/requests/video3-profile.md 3).

```tsx
<Avatar spec={{ kind: 'default', tone: 'mint' }} size={64.5} className="absolute top-73 left-30" />
```

- 기본 프로필 색(위 → 아래 그라데이션, measure-friends 요청 4 를 다시 재서 맞춤 — docs/spec/ui.md 2.8):
  blue `#a7d8fe → #86bffe`, mint `#a3e7e3 → #84dad4`, purple `#cccffe → #b8bafe`. 사람 모양도 같은 방법으로 다시 맞췄다.
  우리 캡처를 같은 방법으로 재면 넣은 색과 채널마다 0.5 안으로 같다(갤러리 `avatar`·`avatar-list`).
- 사진(image): 사용자가 고른 사진의 `data:` 주소·`blob:` 주소를 `src` 에 그대로 넣으면 된다(편집 단계용).
  - 정사각이 아니면 가운데를 기준으로 꽉 채워 자른다(`object-fit: cover` 와 같음, SVG `preserveAspectRatio="xMidYMid slice"`). 갤러리 `avatar-photo`: 가로로 긴 PNG data 주소, 세로로 긴 JPEG data 주소, blob 주소를 90·64.5·43 크기로, 그리고 단체방(group) 칸 안의 사진.
  - 휴대폰 사진의 EXIF 회전 값은 브라우저가 적용한다: 회전 값 6 인 JPEG 를 data·blob 주소로 SVG `<image>` 와 `<img>` 에 넣어 보니 넷 다 돌려서 그렸다(캡처 도구의 Edge 158). Chrome 81 부터 `image-orientation: from-image` 가 기본이다(https://developer.mozilla.org/docs/Web/CSS/image-orientation).
  - 저장소에 넣은 사진의 참조(`img:<id>`, `@/data/images`)도 그대로 넣는다. Avatar 가 `useImageSrc` 로 주소를 얻는다.
  - **사진이 없을 때는 모두 같은 옅은 회색 면(#ececec)** 이다(고침 2026-12-10, docs/requests/chats.md 8-1·search.md 4): 열리지 않는 주소(없는 파일·깨진 파일),
    저장소에서 지워진 `img:` 사진, `img:` 를 읽는 짧은 동안. 전에는 열리지 않는 주소면 브라우저의 "깨진 그림" 표시가 아바타 크기로 그려졌다.
    회색 면은 기준에 없어 정한 값이다(edit-core 가 지워진 `img:` 에 처음 쓴 색). 기본 그림(사람 모양)으로 대신하지 않은 까닭: 사진이 있는 사람이 "사진 없음"으로 보이고, `img:` 를 읽는 동안 사람 모양이 깜빡이기 때문.
    그 면에는 `data-avatar-missing` 속성이 붙는다(시험·확인용). 갤러리 `avatar-missing` 윗줄.
  - 가장자리 선: 기준에서 잘라 온 로고(`/assets/chats/logo-*.png` 등)는 자기 가장자리를 품고 있어 선을 한 번 더 그리면 가장자리가 10~13 어두워진다
    (chats.jpg 선물하기 로고 x=30: 기준 #dfcd2f · 우리 #d2c12c — docs/requests/chats.md 8-2). 그런 그림은 `rim={false}`. 갤러리 `avatar-missing` 가운데 줄(왼쪽 선 있음, 오른쪽 없음).
    기본값은 그대로(true)라 지금 화면은 바뀌지 않는다. 채팅 목록의 로고에 끌지는 chats 담당이 정한다.

### SquircleFill — 아바타와 같은 모양의 단색 칸

```tsx
import { SquircleFill } from '@/components/ui/Avatar'

// 친구 카드의 "+ 18" 칸(검색 명세 1.7절: 84 x 84, #ebebeb, 바로 옆 아바타와 같은 모양)
<span className="relative flex size-84 items-center justify-center">
  <SquircleFill color="#ebebeb" size={84} className="absolute inset-0" />
  <span className="relative …">+ 18</span>
</span>
```

| prop | 형 | 설명 |
|---|---|---|
| color | string(CSS 색) | 채울 색 |
| size | number(u) | 한 변. 모양은 Avatar 와 같은 규칙(80 이상 n = 2.5, 그보다 작으면 2.4) |
| className?, testId? | | 바깥 `<span>`(inline-block, 크기 고정)에 붙음 |

- 가장자리 선은 없다(단색 칸이므로). 그림자·글자는 쓰는 쪽이 위에 겹친다. Avatar 의 모양 계산을 그대로 쓰므로 Avatar 의 모양을 고치면 함께 바뀐다.
- `screens/search/Squircle.tsx`(Avatar 의 계산을 옮겨 쓴 것)는 search 담당이 이것으로 바꾸고 지운다(docs/requests/search.md 3).
  - `blob:` 주소는 쓰는 쪽이 만들고 걷는다(`URL.revokeObjectURL`). Avatar 는 주소를 그리기만 한다.

## Badge

```tsx
<Badge kind="count" count={2} />      // 지름 35 원, 두 자리부터 늘어남. max(기본 300) 넘으면 "300+"
<Badge kind="count" count={1500} max={LIST_BADGE_MAX} />  // "999+"
<Badge kind="dot" />                  // 8 x 8 점
```

하단 탭·칩 배지는 chrome 의 CountBadge 를 쓴다.

- 상한(바뀜 2026-12-10): 카카오톡 고객센터 도움말이 "채팅방 하나의 안 읽은 수는 300 까지 숫자로, 넘으면 300+", "채팅 목록·앱 아이콘의 합계는 999+" 라고 한다
  (https://cs.kakao.com/helps_html/1073209649 — docs/research/edit-research.md). 화면에서 본 적은 없다(기준에 그런 수가 없음).
  - `ROOM_BADGE_MAX` = 300: 기본값. 채팅 목록의 방 줄 배지가 이것을 쓴다(chats 는 `max` 를 주지 않으면 된다 — 지금 `ChatRow` 그대로).
  - `LIST_BADGE_MAX` = 999: 여러 방을 더한 수(채팅 목록 전체·앱 아이콘)에 `max={LIST_BADGE_MAX}`. 하단 탭 배지는 chrome 의 CountBadge 라, 이 값을 쓸지 정해 달라고 요청했다
    (docs/requests/ui.md 3 — 도움말의 "채팅 목록 999+" 가 하단 탭 배지를 뜻하는지는 설명이 없음).
  - 넘침 모양: 숫자 배지와 같은 규칙(높이 35, 글자에 맞춰 가로로 늘어남)으로 "300+"·"999+" 를 쓴다. 기준에 넘친 배지가 없어 '+' 의 크기·자리는 숫자와 같은 글꼴 그대로(미확인). 갤러리 `badge` 아래 셋(300, 301, 1500/999).

## SubAppBar

| prop | 형 | 설명 |
|---|---|---|
| title? | string | |
| onBack? | () => void | 있으면 ← (aria-label "뒤로", 눌림 원 지름 56 → 74 — 누른 자리에서 시작해 가운데로 옮겨 가며 커짐, `ICON_PRESS`) |
| action? | `{ label, enabled, onPress, testId? }` | 오른쪽 글자 버튼. 꺼짐 #a3a3a3 |
| right? | ReactNode | 글자 버튼 대신 넣을 것 |
| tone? | 'dark' \| 'light' | 어두운 화면(QR 스캔)에서는 light(흰색) |
| testId?, backTestId? | | |

높이 112. 상태바 아래에 둔다(시트 안에서는 시트가 상태바 여백을 넣어 준다).

- 제목 상자 왼쪽 106(고침 2026-12-10, docs/requests/chats.md 9): 이 글꼴은 상자 왼쪽 + 1 에서 잉크가 시작해, 107 에 두었을 때 잉크가 108 이었다.
  기준 잉크 시작: friend-add-qr.jpg 107, video1 t035·t040·t050 107, t104 106, t031 106 → 지금 우리 잉크 107.
- ← 눌림 원(고침 2026-12-10, 점검): 상단바 아이콘과 같은 움직임(`ICON_PRESS`). 기준(연락처 화면 ←, video1 37.997~38.18, 60fps)은 첫 프레임에 이미 지름 약 56~58 원이 누른 쪽에 있고
  가운데로 옮겨 가며 커지며 약 0.067초에 다 진해진다. 갤러리 `subappbar` 에서 가운데 +5,+3 을 80ms 눌러 매 프레임 재 보니: 14ms 지름 46.7·가운데 (57.5,107),
  66ms 63.8·(54.4,105.1)·불투명도 0.84, 150ms 72.1·(52.8,104.2)·1, 250ms 74·(52.5,104), 그 뒤 0.1초 동안 옅어져 350ms 0.04.
- ← 처음 지름 56(고침 2026-12-10, verify-shared): 기준 원래 프레임(가변 간격)을 다시 재니 처음 보인 원(38.050, 진하기 0.22)이 이미 지름 약 62다
  (가로·세로 현의 반밝기 끝, docs/spec/ui.md 3.6). 진하기가 같은 프레임끼리 맞대면 46.7 시작은 그 프레임에서 지름이 8 작았다 → `circleStartSize={56}`.
  다시 잼(갤러리 `subappbar`, +5,+3 을 240ms, 매 프레임): 29ms 61.4·0.31 → 62ms 66.8·0.78 → 96ms 70.1 → 146ms 72.6 → 229ms 74. 기준과 모든 프레임에서 지름 2 안.

## Pressable

```tsx
<Pressable shape="circle" aria-label="새 채팅" className="absolute top-72 left-556.5 size-64">…</Pressable>
<Pressable shape="rect" className="h-88 w-117">확인</Pressable>
```

`<button>` 의 모든 속성을 받는다. circle 은 지름 76(circleSize 로 바꿈), rect 는 칸 전체. className 에 absolute 가 있으면 그대로, 없으면 relative 가 붙는다.

지름·색·시간·움직임을 props 로 바꿀 수 있다(시간은 초). **아래 props 를 하나도 주지 않으면 이전과 똑같이 움직인다**: 가운데에서 지름 48 → 76 으로 65ms 직선, 떼면 70ms 직선으로 옅어짐.

| prop | 형 | 기본 | 설명 |
|---|---|---|---|
| shape | `'circle' \| 'rect'` | — | circle = 버튼 가운데의 회색 원, rect = 칸 전체 |
| circleSize | number(u) | 76 | 다 커진 원의 지름 |
| pressColor | string(CSS 색) | circle `rgba(0,0,0,0.115)`, rect `rgba(0,0,0,0.04)` | 색 있는 바탕에서는 그 화면에서 잰 색 |
| pressInDuration | number | 0.065 | 다 진해지기까지(직선) |
| pressOutDuration | number | 0.07 | 옅어져 사라지기까지 |
| pressOutEase | motion `Easing` | `'linear'` | 옅어지는 곡선. `'easeOut'`, `[x1, y1, x2, y2]`(cubic-bezier) 등 |
| pressMinDuration | number | 0 | 누른 때부터 적어도 이만큼 남아 있다가 옅어진다. 그보다 먼저 떼면 이 시간이 지난 뒤 옅어지기 시작, 더 길게 누르면 뗀 순간부터 |
| circleFrom | `'center' \| 'pointer'` | `'center'` | `'pointer'` = 누른 자리에서 시작해 버튼 가운데로 옮겨 가며 커짐(누를 때마다 새 원). 누른 자리가 가운데에서 (circleSize − 처음 지름)/2 보다 멀면 그 둘레에서 시작한다(처음 원이 다 커진 원 밖으로 나가지 않음 — 기준·안드로이드 리플과 같음, 2026-12-10) |
| circleStartSize | number(u) | circleSize × 24/38 | 누른 순간 원의 지름 |
| circleGrowDuration | number | pressInDuration | 다 커지기(가운데로 옮겨 가기)까지 |
| circleGrowEase | motion `Easing` | `'linear'`(rect 물결은 `RECT_RIPPLE.growEase`) | 커지는(옮겨 가는) 곡선 |
| rectFrom | `'fill' \| 'pointer'` | `'fill'` | rect 만. `'pointer'` = 칸 전체가 한꺼번에 옅게 나타나는 대신 누른 자리에서 원이 커지며 칸을 채운다(칸 밖은 잘림, 누를 때마다 새 원). 원은 칸 반대각선 × `RECT_RIPPLE.startScale`(0.45)로 누른 자리에서 시작해 가운데로 옮겨 가며 반대각선까지 커진다(`RECT_RIPPLE.growDuration` 0.18초, `growEase` cubic-bezier(0.4, 0, 0.2, 1)). 진해짐·색·옅어짐은 rect 와 같다. 커지는 시간·곡선은 `circleGrowDuration`·`circleGrowEase` 로 바꿀 수 있다 |

- 짧게 눌러도 원이 다 커진 뒤에 옅어지게 하려면 `pressMinDuration ≥ circleGrowDuration` 으로 준다.
- `pressMinDuration`·`pressOut*` 은 rect 에도 쓰인다. `circle*` 은 circle 만(단 `circleGrowDuration`·`circleGrowEase` 는 rect 의 `rectFrom="pointer"` 에도 쓰인다).
- 칸 물결 예(친구 탭 내 프로필 줄과 같은 값 — 근거 video3 k015, docs/spec/ui.md 3.6): `<Pressable shape="rect" rectFrom="pointer" pressColor="rgba(0,0,0,0.035)" pressInDuration={0.1}>`. 채팅 목록 줄(k025)은 퍼짐이 보이지 않아 기본(fill)이 맞다.
- `Easing` 형: `import type { Easing } from 'motion/react'`.

아이콘 버튼(상단바 아이콘·머리줄 ←)은 원래 프레임으로 잰 값을 `ICON_PRESS`(`components/overlay/motion.ts`)에 모아 두었다(근거: docs/spec/chrome.md 2절 "누를 때 회색 원", chrome 의 `MainAppBar` 주석).
SubAppBar 의 ← 가 쓰고, chrome 의 `MainAppBar`(지금은 같은 값의 `PRESS_CIRCLE`)도 이것을 쓰도록 요청했다(docs/requests/ui.md 3).

```tsx
<Pressable
  shape="circle"
  circleSize={76}                              // 다 커진 지름은 쓰는 쪽이(상단바 76, ← 74)
  circleFrom="pointer"                         // 누른 자리에서 시작해 가운데로 옮겨 가며 커짐
  circleGrowDuration={ICON_PRESS.growDuration}  // 0.24초
  circleGrowEase={ICON_PRESS.growEase}          // cubic-bezier(0.2, 0.8, 0.5, 1)
  pressInDuration={ICON_PRESS.inDuration}       // 0.07초 직선
  pressMinDuration={ICON_PRESS.minDuration}     // 짧게 눌러도 0.25초
  pressOutDuration={ICON_PRESS.outDuration}     // 0.1초 직선
  …
/>
```

아래는 그 값을 정하기 전, ui 후속이 갤러리 `press` 장면의 오른쪽 위 원(`g-press-pointer`)에 넣은 예시 값이다(범위의 가운데 값을 고른 확인용). 실제 값은 위 `ICON_PRESS`.

```tsx
<Pressable
  shape="circle"
  circleSize={76}
  circleFrom="pointer"        // 누른 자리에서 시작(사람+: 오른쪽 점이 왼쪽 점보다 62ms 먼저 어두워짐)
  circleGrowDuration={0.145}  // 다 커지기까지 130~160ms
  pressInDuration={0.07}      // 진하기 63~80ms
  pressOutDuration={0.095}    // 옅어지기 90~100ms
  pressOutEase="easeOut"      // 처음 빨리, 나중 천천히(밝기 223 → 236 → 238 → 243 → 245 → 251). 맞춘 곡선이 있으면 [x1, y1, x2, y2]
  pressMinDuration={0.25}     // 짧게 누른 톱니: 누른 뒤 0.234~0.267초에 옅어지기 시작
  …
/>
```

움직임 확인(누르는 동안·뗀 뒤 원의 가운데·지름·불투명도를 매 프레임 기록): 갤러리 `press` 에서 `g-press-circle`(기본)·`g-press-pointer`(위 예시). 기본 동작은 이번에 바꾸지 않았음을 같은 방법으로 확인했다(지름 48 → 76 · 불투명도 0 → 1 이 약 65ms, 떼면 70ms).
