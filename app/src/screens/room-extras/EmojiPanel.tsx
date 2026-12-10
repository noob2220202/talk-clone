import { u } from '@/lib/u'

type EmojiPanelProps = {
  open: boolean
  onClose: () => void
  roomId: string
}

/**
 * 이모티콘 패널(room-extras 담당). 채팅방 묶음(room)이 자리만 만들어 둔 것 — room-extras 가 이 파일을 채운다.
 * 채팅방이 화면 아래에 높이 672.5 의 자리를 만들고, 열고 닫을 때 입력줄과 함께 그 자리를 밀어 올리고 내린다.
 * 이 부품은 그 자리를 꽉 채워 그리기만 한다(열림 상태·뒤로 가기는 채팅방이 맡는다).
 * 바탕 #fdfdfd · 위 모서리 반지름 약 20 (room-extras 명세 1.5).
 */
export function EmojiPanel({ open, onClose, roomId }: EmojiPanelProps) {
  return (
    <div
      data-testid="room-extras-emoji-panel"
      data-open={open}
      data-room-id={roomId}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose()
      }}
      className="size-full bg-[#fdfdfd]"
      style={{ borderTopLeftRadius: u(20), borderTopRightRadius: u(20) }}
    />
  )
}
