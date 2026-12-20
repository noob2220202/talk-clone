import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import { useLocation } from 'react-router'
import { useGoBack, useNavigateOnce } from '@/app/navigation'
import { useEditFloatLift } from '@/components/edit/editFloat'
import { getEditMode, useEditMode } from '@/components/edit/editMode'
import { openRoomSheet } from '@/components/edit/sheets/roomSheet'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { markRoomRead, sendMessage } from '@/data/actions'
import { useFriend, useFriends, useMessages } from '@/data/hooks'
import type { ChatRoom, Message } from '@/data/types'
import { u } from '@/lib/u'
import { AttachSheet } from '@/screens/room-extras/AttachSheet'
import { EmojiPanel } from '@/screens/room-extras/EmojiPanel'
import { openMessageSheet } from '@/screens/room/edit/messageSheet'
import { EDIT_ROW, EDIT_ROW_VAR } from '@/screens/room/edit/editRow'
import { RoomEditInputBar } from '@/screens/room/edit/RoomEditInputBar'
import { EmptyRoomCard } from '@/screens/room/EmptyRoomCard'
import { InputBar } from '@/screens/room/InputBar'
import { LongPressMenu } from '@/screens/room/LongPressMenu'
import { MessageList } from '@/screens/room/MessageList'
import { RowView, type MessageActions } from '@/screens/room/MessageRowView'
import { APPBAR_H, BOTTOM_SPACE, INPUT_AREA_H, PANEL_H, PANEL_VAR } from '@/screens/room/metrics'
import { RoomAppBar } from '@/screens/room/RoomAppBar'
import { buildRows } from '@/screens/room/rows'
import { GENERAL_THEME } from '@/screens/room/theme'
import { usePanelLift } from '@/screens/room/usePanelLift'

/** 목록 위를 덮는 높이: 상태바 + 상단바 */
const COVER_TOP = `calc(var(--inset-top) + ${u(APPBAR_H)})`
/**
 * 목록 아래를 덮는 높이: 입력줄 + 아래 자리 + 편집 모드의 입력줄 위 줄(RoomEditRow. 평소에는 변수가 없어 0).
 * 아래 자리 = 시스템 아래 여백과 이모티콘 패널 높이 가운데 큰 것(metrics BOTTOM_SPACE — 패널이 닫혀 있으면 변수가 없어 아래 여백 그대로)
 */
const BOTTOM_AREA = `calc(${u(INPUT_AREA_H)} + ${BOTTOM_SPACE} + var(${EDIT_ROW_VAR}, 0px))`
/** 편집 모드일 때 뿌리에 거는 변수(편집 줄의 높이). 평소에는 걸지 않는다 → 평소 화면의 계산 값이 전과 같다 */
const EDIT_ROW_STYLE = { [EDIT_ROW_VAR]: u(EDIT_ROW.height) } as CSSProperties
/**
 * 이모티콘 패널 자리: 화면 아래 672.5(room-extras 3.1). 높이는 그대로 두고 아직 올라오지 않은 만큼(672.5 − 변수) 아래로 밀어 둔다
 * → 입력줄과 같은 변수로 함께 올라온다(usePanelLift). 패널 안 내용은 다시 짜이지 않는다.
 */
const PANEL_SLOT_STYLE: CSSProperties = {
  height: u(PANEL_H),
  transform: `translateY(calc(var(--spacing) * (${PANEL_H} - var(${PANEL_VAR}, 0))))`,
}

/**
 * 채팅방 화면(1:1·여럿·팀·채널 모두 이 꼴). 영상의 일반 방(video2·video3)과 빈 1:1 방(video1@70.5)을 그린다.
 * 층: 방 배경 → 메시지 목록(화면 전체를 스크롤, 위·아래는 상단바·입력줄 밑으로 지나감) → 상단바·입력줄 → 이모티콘 패널 → 길게 누름 메뉴.
 * 키보드가 올라오면 화면 틀(.app-frame) 높이가 줄어들므로 입력줄은 아래에 붙은 채 따라 올라가고, 목록은 아래쪽을 붙인 채 줄어든다(MessageList).
 *
 * 평소 모드에서 누르면(기준: video3·screenshots3 — docs/spec/room.md 3절):
 * - 상단바 ☰ → 채팅방 서랍 /chat/:roomId/menu(video3 k106 → k107)
 * - 상대 프로필 사진 → 그 친구의 프로필 /profile/:friendId(video3 k027 → k028). 친구가 아닌 사람(편집 모드로 만든 새 사람)은 아무 일 없음
 * - 입력줄 + → 첨부 시트, 이모티콘 → 이모티콘 패널(room-extras). 패널이 열리면 입력줄이 패널 위로 올라가고 이모티콘 단추는 키보드 단추가 된다
 * - 글 말풍선을 길게 누름 → 공감 줄 + 메뉴(screenshots3 #16, LongPressMenu)
 *
 * 편집 모드(docs/EDITING.md 1절 "대화 꾸미기", 4절 room — 쓰는 법은 docs/api/room.md "편집 모드"):
 * - 입력줄 알약 위에 보낼 사람·시각·안내 칩 줄(RoomEditRow). 보내기·+(사진)·이모티콘은 칩의 사람이 시계의 지금에 보낸다.
 *   첨부 시트·이모티콘 패널 안 내용(room-extras 편집)을 고칠 수 있게 그 줄 끝의 칩으로도 연다.
 * - 말풍선·안내 문구를 누르면 메시지 시트, 상단바 연필은 방 시트, 방 이름 세 번 누르기는 편집 모드 켜고 끄기(RoomAppBar).
 * - 길게 누름 메뉴·프로필 이동은 쓰지 않는다(누름은 메시지 시트가 받는다).
 * - 편집 모드를 끄면 이 줄·연필·점선이 모두 사라지고 평소 화면과 같다.
 */
export function GeneralRoom({ room }: { room: ChatRoom }) {
  const theme = GENERAL_THEME
  const messages = useMessages(room.id)
  const friend = useFriend(room.friendId)
  const friends = useFriends()
  const onBack = useGoBack('/chats')
  const go = useNavigateOnce()
  const editMode = useEditMode()
  const rootRef = useRef<HTMLDivElement>(null)
  const [attachOpen, setAttachOpen] = useState(false)
  const [emojiOpen, setEmojiOpen] = useState(false)
  /** 길게 누른 메시지(메뉴가 열려 있는 동안) */
  const [pressed, setPressed] = useState<Message | null>(null)
  const panelShown = usePanelLift(rootRef, emojiOpen)
  const location = useLocation()
  /** 패널이 열린 채 다른 화면으로 갈 때: 패널의 뒤로 가기 항목이 빠진 뒤(주소 key 가 바뀐 뒤) 갈 곳 */
  const leaveAfterClose = useRef<{ path: string; key: string } | null>(null)
  /**
   * 다른 화면으로 가기(☰ · 프사). 패널이 열려 있으면 먼저 닫는다: 패널은 열릴 때 같은 주소의 뒤로 가기 항목을 쌓으므로(BackDismiss)
   * 그대로 가면 그 항목이 남아 돌아온 뒤 뒤로 가기를 두 번 눌러야 방을 나간다. 닫으면 항목이 걷히고(주소 key 가 바뀜) 그다음에 간다.
   */
  const leaveTo = useCallback(
    (path: string) => {
      if (!emojiOpen) {
        go(path)
        return
      }
      leaveAfterClose.current = { path, key: location.key }
      setEmojiOpen(false)
    },
    [emojiOpen, go, location.key],
  )
  useEffect(() => {
    const pending = leaveAfterClose.current
    if (!pending || pending.key === location.key) return
    leaveAfterClose.current = null
    go(pending.path)
  }, [location.key, go])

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
  // 평소 모드의 누름. 편집 모드에서는 주지 않는다(누름은 메시지 시트, 길게 누름 없음)
  const friendIds = useMemo(() => new Set(friends.map((f) => f.id)), [friends])
  const actions = useMemo<MessageActions>(
    () =>
      editMode
        ? {}
        : {
            // 길게 누름 메뉴의 기준(#16)은 글 말풍선 하나뿐이다 → 사진·이모티콘의 메뉴는 미확인이라 열지 않는다
            onLongPress: (m) => {
              if (m.kind === 'text') setPressed(m)
            },
            onAvatar: (m) => {
              if (friendIds.has(m.senderId)) leaveTo(`/profile/${m.senderId}?from=room`)
            },
          },
    [editMode, friendIds, leaveTo],
  )
  const closePanel = useCallback(() => setEmojiOpen(false), [])

  return (
    <div
      ref={rootRef}
      data-testid="room"
      className="relative h-full overflow-hidden"
      style={editMode ? { backgroundColor: theme.bg, ...EDIT_ROW_STYLE } : { backgroundColor: theme.bg }}
    >
      {messages.length > 0 && (
        <MessageList
          rows={rows}
          renderRow={(row) => <RowView row={row} theme={theme} sender={fallback} onEdit={onEditMessage} {...actions} />}
          top={COVER_TOP}
          bottomArea={BOTTOM_AREA}
          theme={theme}
        />
      )}
      {isEmpty && <EmptyRoomCard theme={theme} top={COVER_TOP} bottomArea={BOTTOM_AREA} />}
      <RoomAppBar
        title={room.title}
        memberCount={room.memberCount}
        theme={theme}
        onBack={onBack}
        onEditRoom={() => openRoomSheet(room.id)}
        onMenu={() => leaveTo(`/chat/${room.id}/menu`)}
      />
      {editMode ? (
        // 보낼 사람 칩·편집 줄이 붙은 입력줄(보낼 사람은 그 안에서 정한다)
        <RoomEditInputBar
          room={room}
          messages={messages}
          theme={theme}
          panelOpen={emojiOpen}
          onKeyboard={closePanel}
          onInputFocus={closePanel}
          onOpenAttach={() => setAttachOpen(true)}
          onOpenEmoji={() => setEmojiOpen((v) => !v)}
        />
      ) : (
        <InputBar
          theme={theme}
          onSend={(text) => void sendMessage(room.id, text)}
          onAttach={() => {
            setEmojiOpen(false)
            setAttachOpen(true)
          }}
          onEmoji={() => setEmojiOpen(true)}
          panelOpen={emojiOpen}
          onKeyboard={closePanel}
          onInputFocus={closePanel}
        />
      )}
      {panelShown && (
        <div data-testid="room-panel-slot" className="absolute inset-x-0 bottom-0 z-10" style={PANEL_SLOT_STYLE}>
          <EmojiPanel open onClose={closePanel} roomId={room.id} />
        </div>
      )}
      {/* 패널은 뒤로 가기로 닫힌다(room-extras: 뒤로 가기·여닫는 움직임은 방이 맡는다) */}
      <BackDismiss open={emojiOpen} onClose={closePanel} />
      {/* 첨부 시트는 늘 그려 두고 open 만 바꾼다(닫힌 뒤 사진 고르기가 그 부품 안에서 열린다 — docs/api/room-extras.md 2절) */}
      <AttachSheet open={attachOpen} onClose={() => setAttachOpen(false)} roomId={room.id} />
      {pressed && !editMode && <LongPressMenu onClose={() => setPressed(null)} />}
    </div>
  )
}
