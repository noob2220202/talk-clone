import { Editable } from '@/components/edit/Editable'
import { useEditMode } from '@/components/edit/editMode'
import { u } from '@/lib/u'
import { EMPTY_ART_SLOT, openRoomArtSheet, useRoomArt } from '@/screens/room/art'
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
  const editMode = useEditMode()
  const custom = useRoomArt(EMPTY_ART_SLOT)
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
        {/*
          캐릭터 그림 자리. 영상(video1 t070)에서 잘라 쓰던 그림은 흐려서 뺐다(흐린 그림 금지 규칙) → 같은 자리·크기의 회색 자리표시.
          편집 모드에서 누르면 그림을 넣을 수 있다(art.ts). 카드 묶음이 누름을 받지 않으므로(pointer-events-none) 편집 모드에서만 이 자리가 받는다.
        */}
        <Editable onEdit={openRoomArtSheet} label="빈 방 캐릭터 그림" testId="room-empty-art-edit">
          <div
            data-testid="room-empty-art"
            className={`absolute overflow-hidden r-20 bg-[#d8dcdf] ${editMode ? 'pointer-events-auto' : ''}`}
            style={{ left: u(art.x), top: u(art.y), width: u(art.w), height: u(art.h) }}
          >
            {custom && <img src={custom} alt="" draggable={false} className="size-full object-cover select-none" />}
          </div>
        </Editable>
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
