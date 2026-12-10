import { u } from '@/lib/u'
import { ROOM_TEXT } from '@/screens/room/content'
import { EMPTY_CARD } from '@/screens/room/metrics'
import type { RoomTheme } from '@/screens/room/theme'

type EmptyRoomCardProps = {
  theme: RoomTheme
  /** 카드가 가운데에 놓일 영역: 위 = 상단바 아래, 아래 = 입력줄 영역 위(CSS 길이) */
  top: string
  bottomArea: string
}

/**
 * 대화가 하나도 없는 방의 안내 카드(1.7, video1@70.5): 흰색 약 40% 카드 353 x 390.5, 반지름 24.
 * 카드 가운데 = 메시지 영역(157..1464)의 가운데. 캐릭터 그림 + 안내 두 줄(27 / 400, 줄 간격 34).
 * 카드를 누르면 무엇이 되는지는 자료 없음 → 누를 수 없는 그림으로 둔다.
 */
export function EmptyRoomCard({ theme, top, bottomArea }: EmptyRoomCardProps) {
  const { art } = EMPTY_CARD
  return (
    <div className="pointer-events-none absolute inset-x-0 flex items-center justify-center" style={{ top, bottom: bottomArea }}>
      <div
        data-testid="room-empty-card"
        className="relative shrink-0"
        style={{
          width: u(EMPTY_CARD.w),
          height: u(EMPTY_CARD.h),
          borderRadius: u(EMPTY_CARD.radius),
          backgroundColor: theme.emptyCard,
          color: theme.emptyInk,
          // 카드 가운데 x 359 = 화면 가운데 360 − 1 (영상, ±2)
          marginLeft: u(-2),
        }}
      >
        <img
          src="/assets/room/empty-character.png"
          alt=""
          draggable={false}
          className="absolute max-w-none select-none"
          style={{ left: u(art.x), top: u(art.y), width: u(art.w), height: u(art.h) }}
        />
        {ROOM_TEXT.emptyLines.map((line, i) => (
          <div
            key={line}
            className="absolute inset-x-0 text-center fs-27 leading-34"
            style={{ top: u(EMPTY_CARD.firstLineCenter + i * EMPTY_CARD.lineGap - 17) }}
          >
            {line}
          </div>
        ))}
      </div>
    </div>
  )
}
