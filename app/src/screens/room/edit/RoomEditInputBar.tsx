import { useMemo, useState } from 'react'
import type { PersonRef } from '@/components/edit/editTypes'
import { meRef, roomPeopleOf } from '@/components/edit/people'
import { useFriends, useMe } from '@/data/hooks'
import type { ChatRoom, Message } from '@/data/types'
import { openEmoticonSendSheet } from '@/screens/room/edit/messageSheet'
import { RoomEditRow } from '@/screens/room/edit/RoomEditRow'
import { sendPhotoAs, sendTextAs } from '@/screens/room/edit/roomSend'
import { InputBar } from '@/screens/room/InputBar'
import type { RoomTheme } from '@/screens/room/theme'

/*
 * 편집 모드의 입력줄(GeneralRoom 이 편집 모드일 때만 그린다): 입력줄 + 그 위의 편집 줄(RoomEditRow).
 * 보낼 사람은 여기 한 곳에서 정해 칩(RoomEditRow)과 보내기(글·사진·이모티콘)에 같은 값을 내려 준다.
 * 예전에는 칩이 계산한 사람을 효과(useEffect)로 GeneralRoom 의 상태에 되써 넣어, 한 번 더 그려지는 사이에는
 * 칩과 보내기 값이 달랐다(품질 점검 7). 지금은 고른 사람만 상태로 들고, 보일·보낼 사람은 그릴 때마다 계산한다.
 * 고른 사람은 편집 모드를 끄거나 방을 나가면 잊는다(다시 켜면 나부터).
 * + · 이모티콘 단추는 편집 모드의 원래 동작(사진·이모티콘 메시지 보내기, docs/EDITING.md 4절)이고,
 * 첨부 시트·이모티콘 패널은 편집 줄 끝의 칩으로 연다(그 안 내용을 room-extras 편집으로 고치려면 열려 있어야 한다).
 */

type RoomEditInputBarProps = {
  room: ChatRoom
  messages: readonly Message[]
  theme: RoomTheme
  /** 이모티콘 패널이 열려 있는지(이모티콘 단추 자리가 키보드 단추가 된다) */
  panelOpen: boolean
  /** 키보드 단추·입력칸 누름: 패널을 닫는다 */
  onKeyboard: () => void
  onInputFocus: () => void
  /** 편집 줄의 "첨부 시트"·"이모티콘 패널" 칩 */
  onOpenAttach: () => void
  onOpenEmoji: () => void
}

export function RoomEditInputBar({ room, messages, theme, panelOpen, onKeyboard, onInputFocus, onOpenAttach, onOpenEmoji }: RoomEditInputBarProps) {
  const me = useMe()
  const friends = useFriends()
  /** 칩에서 고른 사람. null = 나 */
  const [picked, setPicked] = useState<PersonRef | null>(null)
  // 칩을 누를 때 도는 차례: 나 → 이 방 사람(사람 고르기 시트와 같은 계산 — components/edit/people.ts)
  const cycle = useMemo(() => [meRef(me), ...roomPeopleOf(room, messages, friends)], [me, room, messages, friends])
  /**
   * 지금 보낼 사람: 고른 사람의 지금 이름·그림(고른 뒤 친구 이름을 고쳐도 따라간다). 목록에 없는 새 사람은 고른 그대로.
   * 나면 이름·그림은 메시지에 쓰지 않는다(senderFieldsOf). 그래도 내 정보로 만드는 까닭: 이모티콘 시트의 안내 글
   * "보낼 사람(…)"이 칩과 같은 이름이어야 한다.
   */
  const who = picked === null ? cycle[0] : (cycle.find((p) => p.id === picked.id) ?? picked)

  return (
    <InputBar
      theme={theme}
      onSend={(text) => sendTextAs(room.id, who, text)}
      onAttach={() => sendPhotoAs(room.id, who)}
      onEmoji={() => openEmoticonSendSheet(room.id, who)}
      panelOpen={panelOpen}
      onKeyboard={onKeyboard}
      onInputFocus={onInputFocus}
      above={
        <RoomEditRow
          roomId={room.id}
          cycle={cycle}
          sender={who}
          onSender={setPicked}
          onOpenAttach={onOpenAttach}
          onOpenEmoji={onOpenEmoji}
        />
      }
    />
  )
}
