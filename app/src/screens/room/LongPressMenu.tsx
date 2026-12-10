import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react'
import { getUnitPx } from '@/app/unit'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { u } from '@/lib/u'
import { ROOM_LABEL, ROOM_LONG_PRESS } from '@/screens/room/content'
import { LongPressPlusIcon } from '@/screens/room/icons'

/*
 * 말풍선을 길게 눌렀을 때(screenshots3 #16). 잰 값(화면 좌표):
 * - 어둠막: 화면 전체(상태바·제스처 바 자리까지) 검정 50%(방 배경 #abc0d1 → #566069).
 * - 공감 줄: 흰 알약 75..645 × 329.5..412.5(높이 83, 반지름 41.5). 이모티콘 7개(가운데 x 119 · 193 · 268 · 341 · 414 · 487,
 *   7번째는 x 566.5 에서 잘려 보임) + 검은 원 "+"(가운데 602,371, 지름 43).
 * - 메뉴 카드: 흰색 75..645 × 427.5..1293.5(공감 줄 아래 15, 높이 866, 모서리 46 — 왼쪽 위 가장자리를 원으로 맞춤 46.25).
 *   항목 10개, 줄 82(위 여백 25.5 · 아래 20.5), 글자 27 / 400 #191919, 잉크 시작 x 121(→ 글자 상자 카드 기준 45).
 * - 공감 줄 + 카드 묶음(329.5..1293.5)의 가운데 811.5 = 상태바 아래 ~ 제스처 바 위(48..1572)의 가운데 810 + 1.5
 *   → 가운데에 두고 1.5 내린다. 기준이 한 장이라 다른 말풍선·화면 높이에서 자리가 바뀌는지는 미확인.
 * 나타나고 사라지는 움직임, 항목·이모티콘을 눌렀을 때의 결과는 자료가 없다 → 바로 나타나고, 무엇을 누르든 닫히기만 한다.
 * 키보드가 올라와 있을 때(기준 없음 — 정한 동작, 명세 7절): 열리면 입력칸 초점을 빼서 키보드를 내린다(기기에서는 화면 틀이 다시 커진다).
 *   틀이 덩어리(967)보다 낮은 동안(키보드가 내려가는 중, 캡처 도구의 키보드 흉내)은 덩어리를 가운데 기준으로 줄여 다 보이게 한다
 *   (줄이지 않으면 공감 줄이 상태바 밑으로 올라가고 카드 아래가 잘렸다 — 검수 2026-12-11). 다 들어가면 줄이지 않는다(1배).
 */
const BAR = { left: 75, width: 570, height: 83 }
const CARD = { gap: 15, height: 866, radius: 46, padTop: 25.5, row: 82, textLeft: 45, fs: 27 }
/** 이모티콘 그림(56 x 56, 7번째는 잘린 36 x 56)을 자른 자리 − 알약 왼쪽 위(75, 329.5) */
const REACTION_ART = [
  { src: '/assets/room/lp-reaction-1.png', left: 16, w: 56 },
  { src: '/assets/room/lp-reaction-2.png', left: 90, w: 56 },
  { src: '/assets/room/lp-reaction-3.png', left: 165, w: 56 },
  { src: '/assets/room/lp-reaction-4.png', left: 238, w: 56 },
  { src: '/assets/room/lp-reaction-5.png', left: 311, w: 56 },
  { src: '/assets/room/lp-reaction-6.png', left: 384, w: 56 },
  { src: '/assets/room/lp-reaction-7.png', left: 456, w: 36 },
] as const
const ART_TOP = 13.5
/** "+" 원 상자: 가운데 (602, 371) − 지름/2 − 알약 왼쪽 위 */
const PLUS = { left: 505.5, top: 20, size: 43 }
/** 가운데에서 내리는 거리(위 1.5 = 여백 3 의 절반)와 덩어리(공감 줄 + 사이 + 카드) 높이 */
const SHIFT = 3
const BLOCK_H = BAR.height + CARD.gap + CARD.height

/**
 * 덩어리를 상태바 아래 ~ 아래 시스템 여백 위(area 의 안쪽)에 다 넣는 배율(1 이하).
 * 가운데 기준으로 줄이므로 (안쪽 높이 − 내림 3) / 덩어리 964 면 위아래 모두 들어간다. 틀 높이가 바뀌면(키보드) 다시 잰다.
 */
function useFitScale(area: RefObject<HTMLElement | null>): number {
  const [scale, setScale] = useState(1)
  useLayoutEffect(() => {
    const el = area.current
    if (!el) return
    const measure = () => {
      const cs = getComputedStyle(el)
      const inner = (el.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / getUnitPx()
      setScale(Math.min(1, Math.max(0, (inner - SHIFT) / BLOCK_H)))
    }
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [area])
  return scale
}

export function LongPressMenu({ onClose }: { onClose: () => void }) {
  const areaRef = useRef<HTMLDivElement>(null)
  const scale = useFitScale(areaRef)
  // 입력칸에 초점이 있으면(키보드가 올라와 있으면) 뺀다. 메뉴가 닫혀도 되돌리지 않는다(정한 동작)
  useEffect(() => {
    const el = document.activeElement
    if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || (el instanceof HTMLElement && el.isContentEditable)) el.blur()
  }, [])
  return (
    <div data-testid="room-longpress" className="absolute inset-0 z-30">
      <BackDismiss open onClose={onClose} />
      <button
        type="button"
        aria-label={ROOM_LABEL.closeMenu}
        data-testid="room-longpress-dim"
        className="absolute inset-0 bg-[#00000080]"
        onClick={onClose}
      />
      <div
        ref={areaRef}
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
        style={{ paddingTop: 'var(--inset-top)', paddingBottom: 'var(--inset-bottom)' }}
      >
        <div className="pointer-events-auto" style={{ width: u(BAR.width), marginTop: u(SHIFT), transform: scale < 1 ? `scale(${scale})` : undefined }}>
          <div data-testid="room-longpress-bar" className="relative rounded-full bg-[#ffffff]" style={{ height: u(BAR.height) }}>
            {REACTION_ART.map((a, i) => (
              <button
                key={a.src}
                type="button"
                aria-label={`${ROOM_LABEL.reaction} ${i + 1}`}
                data-testid={`room-longpress-reaction-${i + 1}`}
                onClick={onClose}
                className="absolute h-56"
                style={{ left: u(a.left), top: u(ART_TOP), width: u(a.w) }}
              >
                <img src={a.src} alt="" draggable={false} className="block size-full select-none" />
              </button>
            ))}
            <button
              type="button"
              aria-label={ROOM_LABEL.reactionMore}
              data-testid="room-longpress-more"
              onClick={onClose}
              className="absolute size-43"
              style={{ left: u(PLUS.left), top: u(PLUS.top) }}
            >
              <LongPressPlusIcon />
            </button>
          </div>
          <ul
            data-testid="room-longpress-menu"
            className="overflow-hidden bg-[#ffffff]"
            style={{ marginTop: u(CARD.gap), height: u(CARD.height), borderRadius: u(CARD.radius), paddingTop: u(CARD.padTop) }}
          >
            {ROOM_LONG_PRESS.map((label, i) => (
              <li key={label}>
                <button
                  type="button"
                  data-testid={`room-longpress-item-${i + 1}`}
                  onClick={onClose}
                  className="block w-full text-left font-normal whitespace-nowrap text-[#191919]"
                  style={{ height: u(CARD.row), lineHeight: u(CARD.row), paddingLeft: u(CARD.textLeft), fontSize: u(CARD.fs) }}
                >
                  {label}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  )
}
