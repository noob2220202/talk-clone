import { useEffect, useRef, type MouseEvent, type PointerEvent, type ReactNode } from 'react'
import { animate, AnimatePresence, motion, useMotionValue, usePresence } from 'motion/react'
import { getUnitPx } from '@/app/unit'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { Dim } from '@/components/overlay/Dim'
import { BOTTOM_SHEET, DIM_ALPHA, DIM_IN } from '@/components/overlay/motion'
import { OverlayPortal } from '@/components/overlay/OverlayPortal'
import { useExitedCallback } from '@/components/overlay/useExitedCallback'
import { u } from '@/lib/u'

/*
 * 아래에서 올라오는 시트. 잰 값은 video2 의 채팅방 첨부 시트 원본 프레임(영상, ±2).
 * 첨부 시트는 범위 축소(사용자 결정 2026-12-09)로 만들지 않았고, 지금은 편집 부품(components/edit 의 편집 시트·편집 메뉴·시계·사람 고르기)이 쓴다.
 *   - 위 모서리 반지름 60(가장자리 9점이 원에 맞음), 흰 바탕, 그림자 없음(어둠막 색에서 바로 흰색).
 *   - 손잡이: 시트 윗변 + 14, 68 x 8(잉크 x 325..393, y 822..829), 가운데 정렬, #919390(영상에서 흐려진 색이라 실제보다 옅을 수 있음).
 *   - 높이 두 단계: 반쯤(윗변 y 807.5 → 화면 아래까지 792.5) · 끝까지(윗변 = 상태바 + 4.5, y 52.5).
 *   - 어둠막 0.50.
 *   - 손잡이 줄을 끌면 시트가 손가락을 따라가고, 놓으면 가까운 단계로 간다(280ms). 닫힘 위치가 가장 가까우면 닫힌다.
 *     어디서 닫힘으로 판단하는지(문턱·속도)는 영상에 없다 → "가장 가까운 곳" 은 맞춤값(미확인).
 *   - header 안의 단추·입력칸에서 시작한 누름은 바로 붙잡지 않는다(아래 onPointerDown). 붙잡으면 마우스 click 이 손잡이 줄로 가서
 *     단추가 눌리지 않는다(docs/requests/edit-core.md 3). 그 위에서 끌어 시트가 따라갔으면, 뒤따르는 click 은 단추에 닿지 않게 먹는다.
 */

/** 끝까지 펼쳤을 때 시트 윗변이 상태바 아래로 내려와 있는 거리(video2 @17.3: 윗변 52.5 − 상태바 48) */
const FULL_GAP = 4.5
/** 반쯤 펼친 높이(video2 @12.2~16.7: 윗변 807.5, 화면 아래 1600 까지) */
const HALF_HEIGHT = 792.5
/**
 * 손잡이 줄(끌 수 있는 곳)의 높이(u). 손잡이 아래로 첫 내용이 오기 전까지.
 * 내용 높이만큼 여는 쪽(편집 메뉴의 halfHeight 계산 — components/edit/menuLayout.ts)이 쓰도록 내보낸다.
 */
export const BOTTOM_SHEET_GRIP_H = 38
/** 누르는 것(단추·입력칸·링크) 위에서 시작한 누름 — 바로 붙잡지 않고, 이만큼 움직였을 때 끌기로 바꾼다 */
const PRESSABLE = 'button, input, textarea, select, a, label, [role=button]'
/** 누르는 것 위에서 시작한 누름이 끌기로 바뀌는 거리(u). 기준에 끌기 시작을 잰 장면이 없어 정한 값(미확인) */
const DRAG_SLOP = 16

type BottomSheetProps = {
  open: boolean
  onClose: () => void
  onExited?: () => void
  /**
   * 손잡이 아래, 끌 수 있는 머리 부분(예: "최근 사진" 줄). 없으면 손잡이만.
   * 안에 단추·입력칸을 넣어도 마우스·터치로 눌린다(그 위에서 DRAG_SLOP 넘게 끌면 시트 끌기가 된다)
   */
  header?: ReactNode
  /** 스크롤되는 본문 */
  children: ReactNode
  /** 반쯤 펼친 높이(u, 화면 아래 끝부터). 기본 792.5 */
  halfHeight?: number
  dismissOnDim?: boolean
  /** 뒤로 가기로 닫기(기본 true). 아래 시트는 주소가 없으므로 useBackDismiss 로 history 항목을 쌓는다 */
  dismissOnBack?: boolean
  testId?: string
}

export function BottomSheet({ open, onClose, onExited, dismissOnBack = true, ...rest }: BottomSheetProps) {
  const exited = useExitedCallback(open, onExited)
  return (
    <>
      {/* 뒤로 가기 = 닫기. 훅을 여기서 바로 부르지 않는 까닭은 BackDismiss.tsx */}
      <BackDismiss open={dismissOnBack && open} onClose={onClose} />
      <OverlayPortal>
        <AnimatePresence propagate onExitComplete={exited}>
          {open && <BottomSheetBody key="bottom-sheet" onClose={onClose} {...rest} />}
        </AnimatePresence>
      </OverlayPortal>
    </>
  )
}

type BodyProps = Omit<BottomSheetProps, 'open' | 'onExited' | 'dismissOnBack'>

/** 단계별 이동량(px): 끝까지 펼침 0, 반쯤, 닫힘(시트 높이 전체만큼 아래) */
function sheetStops(sheet: HTMLElement | null, halfHeight: number) {
  const sheetH = sheet?.offsetHeight ?? 0
  return { full: 0, half: Math.max(0, sheetH - halfHeight * getUnitPx()), closed: sheetH }
}

function BottomSheetBody({ onClose, header, children, halfHeight = HALF_HEIGHT, dismissOnDim = false, testId }: BodyProps) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const dimRef = useRef<HTMLDivElement>(null)
  /** 시트의 세로 이동(px). 0 = 끝까지 펼침 */
  const y = useMotionValue(100000)
  const [isPresent, safeToRemove] = usePresence()
  /**
   * 지금 누름. active = 시트가 손가락을 따라가는 중(붙잡음). false 면 누르는 것 위에서 시작해 아직 끌기인지 모르는 누름.
   * onControl = 누르는 것 위에서 시작한 누름
   */
  const drag = useRef<{ pointerId: number; startY: number; startOffset: number; active: boolean; onControl: boolean } | null>(null)
  /** 누르는 것 위에서 시작해 시트를 끈 누름이 막 끝났다 → 뒤따르는 click 하나를 먹는다(onClickCapture) */
  const swallowClick = useRef(false)

  useEffect(() => {
    const dim = dimRef.current
    if (!dim) return
    const s = sheetStops(sheetRef.current, halfHeight)
    if (isPresent) {
      y.set(s.closed)
      animate(dim, { opacity: [0, 1] }, DIM_IN)
      animate(y, s.half, { delay: BOTTOM_SHEET.openDelay, duration: BOTTOM_SHEET.openDuration, ease: 'linear' })
    } else {
      animate(y, s.closed, { duration: BOTTOM_SHEET.closeDuration, ease: BOTTOM_SHEET.closeEase })
      animate(dim, { opacity: 0 }, DIM_IN).then(() => safeToRemove())
    }
  }, [isPresent, halfHeight, y, safeToRemove])

  /** 포인터를 붙잡고 시트가 손가락을 따라가기 시작한다 */
  const startFollowing = (e: PointerEvent<HTMLDivElement>, onControl: boolean) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    y.stop()
    drag.current = { pointerId: e.pointerId, startY: e.clientY, startOffset: y.get(), active: true, onControl }
  }
  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    swallowClick.current = false
    // header 안의 단추·입력칸 위: 붙잡지 않고 기다린다. 붙잡으면 마우스 click 의 대상이 이 줄이 되어 단추의 onClick 이 불리지 않는다
    // (Edge·playwright 로 확인, 터치 탭은 붙잡아도 눌림 — docs/requests/edit-core.md 3). 끌면(DRAG_SLOP) 그때 붙잡는다.
    const control = e.target instanceof Element ? e.target.closest(PRESSABLE) : null
    if (control && e.currentTarget.contains(control)) {
      drag.current = { pointerId: e.pointerId, startY: e.clientY, startOffset: 0, active: false, onControl: true }
      return
    }
    startFollowing(e, false)
  }
  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d || e.pointerId !== d.pointerId) return
    if (!d.active) {
      // 단추 밖에서 손을 떼 pointerup 을 못 받은 누름이 남아 있으면(마우스) 버린다
      if (e.buttons === 0) {
        drag.current = null
        return
      }
      if (Math.abs(e.clientY - d.startY) < DRAG_SLOP * getUnitPx()) return
      // 끌기로 바뀐 자리부터 따라간다(그때까지 움직인 만큼 시트가 튀지 않게)
      startFollowing(e, true)
      return
    }
    // 끝까지 펼친 위치(0)보다 위로는 못 올라간다
    y.set(Math.max(0, d.startOffset + e.clientY - d.startY))
  }
  /*
   * 단추 위에서 시작해 시트를 끈 누름 뒤의 click 은 단추를 누른 것이 아니므로 먹는다.
   * 마우스는 붙잡은 뒤라 click 이 이 줄로 오지만, 터치는 브라우저가 탭으로 치는 거리 안이면 끈 뒤에도 단추로 click 이 온다
   * (playwright 터치로 확인: 화면 폭 360(1u = 0.5px)에서 단추 위 11~15px 끌면 시트가 따라가고 단추도 눌렸다).
   * 키보드로 일으킨 click(detail 0)은 건드리지 않는다. 다음 누름(pointerdown)에서 늘 풀린다.
   */
  const onClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (!swallowClick.current || e.detail === 0) return
    swallowClick.current = false
    e.stopPropagation()
    e.preventDefault()
  }
  const onPointerUp = () => {
    const d = drag.current
    if (!d) return
    drag.current = null
    // 끌기가 되기 전에 뗀 누름: 단추의 click 이 그대로 일어나게 아무것도 하지 않는다
    if (!d.active) return
    if (d.onControl) swallowClick.current = true
    const s = sheetStops(sheetRef.current, halfHeight)
    const now = y.get()
    const nearest = (['full', 'half', 'closed'] as const).reduce((a, b) => (Math.abs(s[b] - now) < Math.abs(s[a] - now) ? b : a))
    if (nearest === 'closed') onClose()
    else animate(y, s[nearest], { duration: BOTTOM_SHEET.settleDuration, ease: BOTTOM_SHEET.settleEase })
  }

  return (
    <div className="absolute inset-0" data-testid={testId}>
      <Dim ref={dimRef} alpha={DIM_ALPHA.bottomSheet} onClick={dismissOnDim ? onClose : undefined} testId={testId && `${testId}-dim`} />
      <motion.div
        ref={sheetRef}
        className="absolute inset-x-0 bottom-0 flex flex-col overflow-hidden bg-surface"
        style={{ y, top: `calc(var(--inset-top) + ${u(FULL_GAP)})`, borderTopLeftRadius: u(60), borderTopRightRadius: u(60) }}
      >
        <div
          className="relative shrink-0 touch-none"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onClickCapture={onClickCapture}
          data-testid={testId && `${testId}-grip`}
        >
          <div style={{ height: u(BOTTOM_SHEET_GRIP_H) }}>
            <div className="absolute top-14 left-1/2 h-8 w-68 -translate-x-1/2 r-4 bg-[#919390]" />
          </div>
          {header}
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">{children}</div>
      </motion.div>
    </div>
  )
}
