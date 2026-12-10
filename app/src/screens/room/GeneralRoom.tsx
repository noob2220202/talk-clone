import { useCallback, useEffect, useMemo, type CSSProperties } from 'react'
import { useGoBack } from '@/app/navigation'
import { useEditFloatLift } from '@/components/edit/editFloat'
import { getEditMode, useEditMode } from '@/components/edit/editMode'
import { openRoomSheet } from '@/components/edit/sheets/roomSheet'
import { markRoomRead, sendMessage } from '@/data/actions'
import { useFriend, useMessages } from '@/data/hooks'
import type { ChatRoom, Message } from '@/data/types'
import { u } from '@/lib/u'
import { openMessageSheet } from '@/screens/room/edit/messageSheet'
import { EDIT_ROW, EDIT_ROW_VAR } from '@/screens/room/edit/editRow'
import { RoomEditInputBar } from '@/screens/room/edit/RoomEditInputBar'
import { EmptyRoomCard } from '@/screens/room/EmptyRoomCard'
import { InputBar } from '@/screens/room/InputBar'
import { MessageList } from '@/screens/room/MessageList'
import { RowView } from '@/screens/room/MessageRowView'
import { APPBAR_H, INPUT_AREA_H } from '@/screens/room/metrics'
import { RoomAppBar } from '@/screens/room/RoomAppBar'
import { buildRows } from '@/screens/room/rows'
import { GENERAL_THEME } from '@/screens/room/theme'

/** 목록 위를 덮는 높이: 상태바 + 상단바 */
const COVER_TOP = `calc(var(--inset-top) + ${u(APPBAR_H)})`
/** 목록 아래를 덮는 높이: 입력줄 + 제스처 바 + 편집 모드의 입력줄 위 줄(RoomEditRow. 평소에는 변수가 없어 0) */
const BOTTOM_AREA = `calc(${u(INPUT_AREA_H)} + var(--inset-bottom) + var(${EDIT_ROW_VAR}, 0px))`
/** 편집 모드일 때 뿌리에 거는 변수(편집 줄의 높이). 평소에는 걸지 않는다 → 평소 화면의 계산 값이 전과 같다 */
const EDIT_ROW_STYLE = { [EDIT_ROW_VAR]: u(EDIT_ROW.height) } as CSSProperties

/**
 * 채팅방 화면(1:1·여럿·팀·채널 모두 이 꼴). 영상의 일반 방(video2)과 빈 1:1 방(video1@70.5)을 그린다.
 * 층: 방 배경 → 메시지 목록(화면 전체를 스크롤, 위·아래는 상단바·입력줄 밑으로 지나감) → 상단바·입력줄.
 * 키보드가 올라오면 화면 틀(.app-frame) 높이가 줄어들므로 입력줄은 아래에 붙은 채 따라 올라가고, 목록은 아래쪽을 붙인 채 줄어든다(MessageList).
 *
 * 편집 모드(docs/EDITING.md 1절 "대화 꾸미기", 4절 room — 쓰는 법은 docs/api/room.md "편집 모드"):
 * - 입력줄 알약 위에 보낼 사람·시각·안내 칩 줄(RoomEditRow). 보내기·+(사진)·이모티콘은 칩의 사람이 시계의 지금에 보낸다.
 * - 말풍선·안내 문구를 누르면 메시지 시트, 상단바 연필은 방 시트, 방 이름 세 번 누르기는 편집 모드 켜고 끄기(RoomAppBar).
 * - 편집 모드를 끄면 이 줄·연필·점선이 모두 사라지고 평소 화면과 같다.
 */
export function GeneralRoom({ room }: { room: ChatRoom }) {
  const theme = GENERAL_THEME
  const messages = useMessages(room.id)
  const friend = useFriend(room.friendId)
  const onBack = useGoBack('/chats')
  const editMode = useEditMode()

  // 보고 있는 동안 온 글도 읽음으로(데이터 층 예시와 같은 방식).
  // 편집 모드에서는 하지 않는다: 방 시트에서 정한 안 읽은 수(목록 배지)가 상대 글을 쓸 때마다 0 으로 돌아가면 꾸밀 수 없다.
  // (편집 모드를 바꾸는 것만으로는 다시 부르지 않는다 — 평소 모드에서 들어오거나 새 글이 왔을 때만)
  useEffect(() => {
    if (!getEditMode()) void markRoomRead(room.id)
  }, [room.id, messages.length])

  // 편집 줄이 생기면 화면 위에 떠 있는 "편집 중" 알약을 그만큼 올린다(입력줄 위 줄과 겹치지 않게)
  useEditFloatLift(editMode ? EDIT_ROW.height : 0)

  const rows = useMemo(() => buildRows(messages), [messages])
  // 대화가 없는 방은 방 요약(lastMessageAt)이 없다. 요약은 있는데 메시지가 아직 비었으면 읽는 중이다
  const isEmpty = room.lastMessageAt === undefined && messages.length === 0
  const fallback = useMemo(
    () => ({ name: friend?.name ?? room.title, avatar: friend?.avatar ?? room.avatar }),
    [friend?.name, friend?.avatar, room.title, room.avatar],
  )
  // 말풍선을 누르면(편집 모드에서만 불린다 — Editable)
  const onEditMessage = useCallback((m: Message) => openMessageSheet(m.id, fallback), [fallback])

  return (
    <div data-testid="room" className="relative h-full overflow-hidden" style={editMode ? { backgroundColor: theme.bg, ...EDIT_ROW_STYLE } : { backgroundColor: theme.bg }}>
      {messages.length > 0 && (
        <MessageList
          rows={rows}
          renderRow={(row) => <RowView row={row} theme={theme} sender={fallback} onEdit={onEditMessage} />}
          top={COVER_TOP}
          bottomArea={BOTTOM_AREA}
          theme={theme}
        />
      )}
      {isEmpty && <EmptyRoomCard theme={theme} top={COVER_TOP} bottomArea={BOTTOM_AREA} />}
      <RoomAppBar title={room.title} memberCount={room.memberCount} theme={theme} onBack={onBack} onEditRoom={() => openRoomSheet(room.id)} />
      {editMode ? (
        // 보낼 사람 칩·편집 줄이 붙은 입력줄(보낼 사람은 그 안에서 정한다)
        <RoomEditInputBar room={room} messages={messages} theme={theme} />
      ) : (
        <InputBar theme={theme} onSend={(text) => void sendMessage(room.id, text)} />
      )}
    </div>
  )
}
