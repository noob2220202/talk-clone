import { useEffect, useRef, useState, type RefObject } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router'
import { OpenRoomView } from '@/screens/room-open/OpenRoomView'
import { useOpenRooms } from '@/screens/room-open/useOpenRooms'

/**
 * 오픈채팅방(/open/:openId). 지금 탭 목록의 줄(openId 가 이어진 줄)에서 연다. 담당: now. 기준: video1 t116~t123.5(docs/spec/room-open.md).
 * 방 내용은 content 표 'now.openRooms'(useOpenRooms — 예시 계정이면 예시 두 방, 빈 계정이면 없음).
 * 계정을 읽는 동안(아주 잠깐)은 아무것도 그리지 않는다. 방이 없으면 이 화면을 떠난다(LeaveMissingRoom).
 * 방 id 마다 새로 그린다(key): 대화상자는 들어올 때마다 다시 뜨고, 아래 "이 화면이 열린 history 칸"도 방마다 따로 적는다.
 * (옛 자리 파일 OpenRoom.tsx 는 쓰는 곳이 없어 지우고 여기로 합쳤다.)
 */
export function OpenRoomPage() {
  const { openId } = useParams()
  return <OpenRoomEntry key={openId} openId={openId} />
}

/** 지금 history 칸의 순번과 이름(React Router 가 history.state 에 적는 idx·key — 일반 방 RoomPage 와 같은 읽기) */
function historyEntry(): { idx: number; key: string } {
  const state: unknown = window.history.state
  if (typeof state !== 'object' || state === null) return { idx: 0, key: '' }
  const idx = 'idx' in state ? Number(state.idx) : 0
  const key = 'key' in state && typeof state.key === 'string' ? state.key : ''
  return { idx, key: `${idx}:${key}` }
}

function OpenRoomEntry({ openId }: { openId: string | undefined }) {
  const rooms = useOpenRooms()
  // 이 화면이 열린 칸. 대화상자·편집 시트가 같은 주소로 칸을 쌓아도 그대로다
  const [entryIdx] = useState(() => historyEntry().idx)
  /** 방을 한 번이라도 그렸는지(편집으로 지운 것인지 가르려고) */
  const shown = useRef(false)
  const room = rooms?.find((r) => r.id === openId)
  useEffect(() => {
    if (room) shown.current = true
  }, [room])

  if (rooms === undefined) return null
  if (!room) return <LeaveMissingRoom shown={shown} entryIdx={entryIdx} />
  return <OpenRoomView room={room} rooms={rooms} />
}

/**
 * 방이 없을 때 이 화면을 떠난다(일반 방 RoomPage 의 LeaveMissingRoom 과 같은 규칙 — 까닭은 그 파일의 설명).
 * - 처음부터 없는 방(주소로 바로 옴, 빈 계정 등): 지금 탭으로 바꿔 간다(replace — 뒤로 기록에 남지 않게).
 * - 보던 중 지워짐(편집 모드 방 시트의 "삭제"): 들어오기 전 칸으로 한 칸 뒤로.
 * 시트·확인 창이 쌓은 칸이 아직 위에 있으면 그것들이 닫히며 빠질 때까지 기다린다(주소가 바뀔 때마다 다시 본다).
 */
function LeaveMissingRoom({ shown, entryIdx }: { shown: RefObject<boolean>; entryIdx: number }) {
  const navigate = useNavigate()
  const location = useLocation()
  const [here] = useState(location.pathname)

  useEffect(() => {
    const entry = historyEntry()
    if (location.pathname !== here || entry.idx !== entryIdx || leftFrom === entry.key) return
    leftFrom = entry.key
    if (shown.current && entryIdx > 0) void navigate(-1)
    else void navigate('/now', { replace: true })
  }, [location.pathname, location.key, here, shown, entryIdx, navigate])

  return null
}

/** 떠나기를 시도한 history 칸. 같은 칸에서 두 번 하지 않는다(뒤로가 끝나기 전에 효과가 다시 돌아 두 번 뒤로 가는 것을 막는다) */
let leftFrom: string | undefined
