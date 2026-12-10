import { BottomSheet } from '@/components/overlay/BottomSheet'

type AttachSheetProps = {
  open: boolean
  onClose: () => void
  roomId: string
}

/**
 * 입력줄 + 를 누르면 열리는 첨부 시트(room-extras 담당). 채팅방 묶음(room)이 자리만 만들어 둔 것 — room-extras 가 이 파일을 채운다.
 * 시트가 열고 닫히는 것·뒤로 가기는 BottomSheet 가 맡는다.
 */
export function AttachSheet({ open, onClose, roomId }: AttachSheetProps) {
  return (
    <BottomSheet open={open} onClose={onClose} testId="room-extras-attach-sheet">
      <div data-room-id={roomId} />
    </BottomSheet>
  )
}
