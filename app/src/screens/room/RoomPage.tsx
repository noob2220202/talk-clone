import { useEffect, useRef, useState, type RefObject } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { useRoomOrNull } from '@/data/hooks'
import { GeneralRoom } from '@/screens/room/GeneralRoom'

/**
 * 주소 chat/:roomId 의 화면. 모든 방을 일반 방으로 그린다.
 * 오픈채팅방과 알림톡 방은 만들지 않는다(사용자 결정 2026-12-09).
 * 방이 없으면 이 화면을 떠난다(LeaveMissingRoom). useRoomOrNull: 읽는 중 undefined · 없는 방 null.
 *
 * 방 id 마다 새로 그린다(key): 아래 RoomEntry 가 "이 화면이 열린 history 칸"을 처음 그릴 때 한 번 적어 두기 때문이다.
 */
export function RoomPage() {
  const { roomId } = useParams()
  return <RoomEntry key={roomId} roomId={roomId} />
}

/**
 * 지금 history 칸의 순번과 이름. React Router 가 history.state 에 적어 두는 idx(앱을 처음 연 칸이 0, push 마다 +1, replace 는 그대로)와
 * key(push·replace 마다 새로 만듦 — 칸마다 다르다). 근거와 같은 읽기는 공용 hasPreviousEntry(app/src/app/navigation.ts)에 있다 —
 * 여기서는 "몇 번째 칸인지"와 "어느 칸인지"가 필요해 따로 읽는다.
 */
function historyEntry(): { idx: number; key: string } {
  const state: unknown = window.history.state
  if (typeof state !== 'object' || state === null) return { idx: 0, key: '' }
  const idx = 'idx' in state ? Number(state.idx) : 0
  const key = 'key' in state && typeof state.key === 'string' ? state.key : ''
  return { idx, key: `${idx}:${key}` }
}
function historyIdx(): number {
  return historyEntry().idx
}

function RoomEntry({ roomId }: { roomId: string | undefined }) {
  const room = useRoomOrNull(roomId)
  // 이 화면이 열린 칸(방의 칸). 위에 시트·확인 창이 같은 주소로 칸을 쌓아도(useBackDismiss) 이 값은 그대로다
  const [entryIdx] = useState(historyIdx)
  /** 방을 한 번이라도 그렸는지(그리는 동안 지워진 것인지 가르려고) */
  const shown = useRef(false)
  useEffect(() => {
    if (room) shown.current = true
  }, [room])

  if (room === null) return <LeaveMissingRoom shown={shown} entryIdx={entryIdx} />
  // 읽는 중(아주 잠깐): 아무것도 그리지 않는다
  if (!room) return null
  return <GeneralRoom key={room.id} room={room} />
}

/**
 * 방이 없을 때 이 화면을 떠난다. 아무것도 그리지 않는다.
 * - 처음부터 없는 방(주소로 바로 옴 등)·앞 칸이 없는 방: 채팅 목록으로 바꿔 간다(뒤로 가기에 남지 않게 replace).
 * - 보던 중 지워짐(편집 모드 방 시트의 "삭제"): 들어오기 전 칸으로 한 칸 뒤로 간다.
 *   왜: 바로 /chats 로 바꾸면 들어오기 전 칸의 /chats 와 기록이 두 칸이 되어, 뒤로를 한 번 눌러도 같은 화면이었다(요청 room 6).
 * 어느 쪽이든 시트·확인 창이 쌓은 칸이 아직 위에 있으면 그것들이 닫히며 빠질 때까지 기다린다(주소가 바뀔 때마다 다시 본다).
 *   왜: 그 사이에 옮기면 시트의 뒤로(navigate(-1))가 옮김을 끊어 빈 화면에 멈추거나(검증 2026-12-10: 주소로 바로 연 방을 지우면 3번 중 2번),
 *   뒤로가 두 번 겹쳐 앱 밖으로 나갈 수 있다.
 * 방이 있을 때는 이것을 그리지 않는다: 주소를 구독(useLocation)하면 방 화면이 빠져나가는 움직임 동안 방 전체를 다시 그리게 된다.
 */
function LeaveMissingRoom({ shown, entryIdx }: { shown: RefObject<boolean>; entryIdx: number }) {
  const navigate = useNavigate()
  const location = useLocation()
  /** 이 화면의 주소. 주소가 바뀌었으면(이미 떠남 — 빠져나가는 움직임 동안에도 다시 그려진다) 아무것도 하지 않는다 */
  const [here] = useState(location.pathname)

  useEffect(() => {
    const entry = historyEntry()
    if (location.pathname !== here || entry.idx !== entryIdx || leftFrom === entry.key) return
    leftFrom = entry.key
    if (shown.current && entryIdx > 0) void navigate(-1)
    else void navigate('/chats', { replace: true })
  }, [location.pathname, location.key, here, shown, entryIdx, navigate])

  return null
}

/**
 * 떠나기를 시도한 history 칸(historyEntry().key). 같은 칸에서 두 번 하지 않는다. 옮김이 끊겨 다른 칸이 되면 다시 한다.
 * 왜 location.key 나 부품의 ref 가 아니라 history 칸의 이름을 모듈에 두나(검증 2026-12-10, 목록 → 방 → 지우기를 여러 번):
 * 뒤로(navigate(-1))가 아직 끝나지 않은(popstate 전) 같은 칸에서 효과가 다시 돌았는데 그때 location.key 가 새 값이어서
 * 뒤로가 두 번 → 앱 밖(빈 페이지)으로 나갔다(10번 중 3번). 새 key 가 어디서 왔는지는 확인 못 함. history.state 는 popstate 전까지 그 칸 그대로다.
 */
let leftFrom: string | undefined
