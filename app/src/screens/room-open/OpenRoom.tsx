import type { ChatRoom } from '@/data/types'

/**
 * 오픈채팅방(room-open 담당). 채팅방 묶음(room)이 자리만 만들어 둔 것 — room-open 이 이 파일을 채운다.
 * 일반 방의 부품(상단바·목록·말풍선·입력줄)은 docs/api/room.md 를 보고 가져다 쓴다.
 */
export function OpenRoom({ room }: { room: ChatRoom }) {
  return (
    <div data-testid="room-open-placeholder" className="flex h-full items-center justify-center fs-27 text-[#595959]">
      {room.title}
    </div>
  )
}
