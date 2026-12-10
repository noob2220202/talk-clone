import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { useContent } from '@/data/content'
import { useImageSrc } from '@/data/images'
import { u } from '@/lib/u'
import { CameraGlyph, ExpandBadge, MenuIcon, SelectRing, SmallChevron, ToolbarArt, type MenuIconName } from '@/screens/room-extras/attachIcons'
import { ATTACH_CONTENT_KEY, ATTACH_DEFAULT, sanitizeAttach, type PhotoSlot } from '@/screens/room-extras/content'
import { editAttachContent } from '@/screens/room-extras/editSheets'

/*
 * 첨부 시트의 내용(스크롤되는 한 덩어리). 아래 위치는 "시트 윗변 기준, 스크롤 0" 의 u(screenshots3 #11·#13·#14, 스크롤 0·543·1096).
 * 스크롤 칸은 손잡이 줄(위 38) 아래에서 시작한다(#13: 내용이 y 845 = 윗변 + 38 에서 잘림) → 코드의 top 값은 아래 값 − 38.
 *   0..354   최근 사진: "최근 사진"(굵기 700 크기 29, 왼쪽 39, 줄 가운데 81.5) · 전송(613..701 x 47..111, #f0f0f0)
 *            사진 줄 128..323: 카메라 칸 30..225(#949494) 뒤로 사진 칸 195x195 간격 12, 모서리 22
 *   354..1686 메뉴: 줄 87, 아이콘 칸 (36, +18) 48x48, 글자 왼쪽 110·크기 27.25·굵기 400·줄 가운데 +46.4(#191919)
 *            칸막이 38(가운데 +17..+19 에 2u #eeeeee 줄): 선물하기 뒤·통화 뒤·미니게임 뒤
 *   1715..1831 툴바 카드(30..690, #f5f5f5, 모서리 22) · 아래 여백 30 + 제스처 바(1889 = 반 높이 끝 스크롤 1096 + 793)
 */

type MenuRow = { icon: MenuIconName; label: string; testId: string }
const MENU: (MenuRow | 'divider')[] = [
  { icon: 'photo', label: '사진', testId: 'room-extras-attach-photo' },
  // 송금: 돈 화면은 모양만(COMMON 1.3) — 눌러도 아무 일 없다
  { icon: 'transfer', label: '송금', testId: 'room-extras-attach-transfer' },
  { icon: 'gift', label: '선물하기', testId: 'room-extras-attach-gift' },
  'divider',
  { icon: 'call', label: '통화', testId: 'room-extras-attach-call' },
  'divider',
  { icon: 'map', label: '지도', testId: 'room-extras-attach-map' },
  { icon: 'friendLocation', label: '친구위치', testId: 'room-extras-attach-friend-location' },
  { icon: 'music', label: '뮤직', testId: 'room-extras-attach-music' },
  { icon: 'miniGame', label: '미니게임', testId: 'room-extras-attach-minigame' },
  'divider',
  { icon: 'file', label: '파일', testId: 'room-extras-attach-file' },
  { icon: 'contact', label: '연락처', testId: 'room-extras-attach-contact' },
  { icon: 'voice', label: '음성메시지', testId: 'room-extras-attach-voice' },
  { icon: 'scheduled', label: '예약메시지', testId: 'room-extras-attach-scheduled' },
  { icon: 'capture', label: '캡처', testId: 'room-extras-attach-capture' },
  { icon: 'calendar', label: '일정', testId: 'room-extras-attach-calendar' },
]

/** 메뉴 줄을 누르는 동안의 바탕(video2: 흰 바탕 → #f6f6f6) */
const ROW_PRESS = 'rgba(0, 0, 0, 0.035)'

export function AttachMenu({ onPhoto }: { onPhoto: () => void }) {
  const content = sanitizeAttach(useContent(ATTACH_CONTENT_KEY, ATTACH_DEFAULT))
  return (
    <div className="relative bg-white" style={{ paddingBottom: `calc(${u(30)} + var(--inset-bottom))` }}>
      <div className="relative h-316">
        <span className="absolute top-43.5 left-39 flex h-0 items-center fs-29 font-bold whitespace-nowrap text-[#191919]">최근 사진</span>
        {/* 전송: 고른 사진이 없을 때의 모양(회색 글자). 눌러도 아무 일 없다 */}
        <span className="absolute top-9 left-613 h-64 w-88 r-32 bg-[#f0f0f0]" data-testid="room-extras-attach-send" />
        <span className="absolute top-42.75 left-613 flex h-0 w-88 items-center justify-center fs-27 text-[#9b9b9b]">전송</span>
        <Editable label="최근 사진" testId="room-extras-attach-photos-edit" onEdit={() => editAttachContent(content)}>
          <div className="absolute inset-x-0 top-90 flex h-195 gap-12 overflow-x-auto px-30" data-testid="room-extras-attach-photos">
            <span className="flex size-195 shrink-0 items-center justify-center r-22 bg-[#949494]" aria-label="카메라">
              <CameraGlyph width={57.5} ring="#949494" />
            </span>
            {content.recentPhotos.map((slot, i) => (
              <PhotoTile key={i} slot={slot} />
            ))}
          </div>
        </Editable>
      </div>
      {MENU.map((row, i) =>
        row === 'divider' ? (
          <div key={`d${i}`} className="relative h-38" aria-hidden>
            <div className="absolute inset-x-0 top-17 h-2 bg-[#eeeeee]" />
          </div>
        ) : (
          <Pressable
            key={row.testId}
            shape="rect"
            pressColor={ROW_PRESS}
            className="flex h-87 w-full items-center text-left"
            data-testid={row.testId}
            onClick={row.icon === 'photo' ? onPhoto : undefined}
          >
            {/* Pressable 은 내용을 가운데(43.5)에 둔다: 아이콘 칸 18..66 → 가운데 42(−1.5).
                글자는 #11·#13·#14 의 잉크(예: 사진 1193..1216, 음성메시지 1081..1105)에 맞춰 +2.9 — 1.4 일 때 모든 줄이 1.5 위였다 */}
            <span className="flex items-center">
              <span className="relative -top-1.5 ml-36 size-48">
                <MenuIcon name={row.icon} />
              </span>
              <span className="relative ml-25 fs-27.25 whitespace-nowrap text-[#191919]" style={{ top: u(2.9) }}>
                {row.label}
              </span>
            </span>
          </Pressable>
        ),
      )}
      <Editable label="툴바 카드" testId="room-extras-toolbar-edit" onEdit={() => editAttachContent(content)}>
        <div className="relative mx-30 mt-29 h-116 r-22 bg-[#f5f5f5]" data-testid="room-extras-attach-toolbar">
          {/* #14 잉크: 첫 줄 62..365 x 1456..1479 · 둘째 줄 글자 61..168 x 1494..1514, 뒤 > 178..187 x 1497..1513(글자 끝에서 10) */}
          <span className="absolute top-42.5 left-31 flex h-0 items-center fs-25 font-medium whitespace-nowrap text-[#191919]">{content.toolbarTitle}</span>
          <span className="absolute top-79 left-30 flex h-0 items-center gap-6.5 fs-23 whitespace-nowrap text-[#595959]">
            {content.toolbarLink}
            <SmallChevron />
          </span>
          <span className="absolute top-24 left-518">
            <ToolbarArt />
          </span>
        </div>
      </Editable>
    </div>
  )
}

/** 최근 사진 한 칸: 사진(편집에서 넣은 것) 또는 회색 자리표시 + 고르기 동그라미 + 크게 보기 표시 */
function PhotoTile({ slot }: { slot: PhotoSlot }) {
  const src = useImageSrc(slot.image)
  return (
    <span className="relative size-195 shrink-0 overflow-hidden r-22 bw-1 border-[#e9e9e9] bg-[#f1f1f1]">
      {src && <img src={src} alt="" className="absolute inset-0 size-full object-cover" draggable={false} />}
      <span className="absolute top-10 right-10.5">
        <SelectRing />
      </span>
      <span className="absolute bottom-10 left-10">
        <ExpandBadge />
      </span>
    </span>
  )
}
