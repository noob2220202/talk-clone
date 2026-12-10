import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, useAnimate, usePresence } from 'motion/react'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { Dim } from '@/components/overlay/Dim'
import { DIM_ALPHA, DIM_IN, reverseBezier, TOP_SHEET } from '@/components/overlay/motion'
import { useReportOutletClosed } from '@/components/overlay/outletVisit'
import { OverlayPortal } from '@/components/overlay/OverlayPortal'
import { useExitedCallback } from '@/components/overlay/useExitedCallback'

/*
 * 위에서 내려오는 시트(친구 추가 · 새로운 채팅).
 *
 * 잰 모양(friend-add-qr.jpg, video1 t104):
 *   - 흰 바탕, 상태바 자리까지 흰색(y 0 부터). 높이는 내용대로(친구 추가 325, 새로운 채팅 545).
 *   - 아래 모서리 각짐, 그림자·구분선 없음(y 324 → 325 에서 바로 어둠막 색).
 *   - 어둠막 0.70. 하단 탭·제스처 바 자리까지 덮는다.
 * 잰 움직임(docs/spec/ui.md 3.2):
 *   - 열림: 어둠막 0.2초 직선 + 동시에 "화면 높이만 한 층"이 −100% → 0 으로 0.35초.
 *     시트 아래에 붙은 것(친구 추가의 QR 카드, 새로운 채팅의 안내 말풍선)도 같은 층에 있어 함께 내려온다.
 *   - 닫힘: 같은 층이 같은 곡선의 거꾸로 0.35초 동안 올라간다. 어둠막은 그동안 그대로 있다가 층이 다 올라간 뒤 한 번에 사라진다.
 */

type TopSheetProps = {
  open: boolean
  /** 어둠막을 누르거나(dismissOnDim) 뒤로 가기(dismissOnBack)로 닫아 달라는 요청 */
  onClose: () => void
  /** 닫히는 움직임이 끝난 뒤. 주소로 연 시트는 여기서 navigate(-1) 한다 */
  onExited?: () => void
  /** 흰 시트 안의 내용(SubAppBar 등). 상태바 높이만큼의 위 여백은 시트가 넣는다 */
  children: ReactNode
  /** 시트 바로 아래(어둠막 위)에 붙어 함께 움직이는 것. 위치는 내용 쪽에서 여백으로 정한다 */
  below?: ReactNode
  /** 어둠막을 누르면 닫을지. 기준 영상에 어둠막을 누른 장면이 없어 기본은 false(미확인) */
  dismissOnDim?: boolean
  /** 뒤로 가기를 닫기로 바꿀지(useBackDismiss). 주소로 여는 시트는 주소 자체가 history 항목이라 false(기본) */
  dismissOnBack?: boolean
  testId?: string
}

export function TopSheet({ open, onClose, onExited, dismissOnBack = false, ...rest }: TopSheetProps) {
  // 주소로 연 시트(OverlayOutlet 안)면 스스로 닫혔음을 먼저 알린다 — 같은 주소가 두 칸 쌓였을 때 멈추지 않게(outletVisit.ts)
  const reportClosed = useReportOutletClosed()
  const exited = useExitedCallback(open, () => {
    reportClosed()
    onExited?.()
  })
  return (
    <>
      {/* 뒤로 가기 = 닫기. 훅을 여기서 바로 부르지 않는 까닭은 BackDismiss.tsx */}
      <BackDismiss open={dismissOnBack && open} onClose={onClose} />
      <OverlayPortal>
        {/* propagate: 이 시트를 감싼 바깥 AnimatePresence(OverlayOutlet)가 빠질 때도 닫히는 움직임을 재생한다 */}
        <AnimatePresence propagate onExitComplete={exited}>
          {open && <TopSheetBody key="top-sheet" onClose={onClose} {...rest} />}
        </AnimatePresence>
      </OverlayPortal>
    </>
  )
}

type BodyProps = Omit<TopSheetProps, 'open' | 'onExited' | 'dismissOnBack'>

function TopSheetBody({ onClose, children, below, dismissOnDim = false, testId }: BodyProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const [isPresent, safeToRemove] = usePresence()

  useEffect(() => {
    const dim = scope.current.querySelector('[data-part=dim]')
    const layer = scope.current.querySelector('[data-part=layer]')
    if (!dim || !layer) return
    if (isPresent) {
      animate(dim, { opacity: [0, 1] }, DIM_IN)
      animate(layer, { y: ['-100%', '0%'] }, { duration: TOP_SHEET.duration, ease: TOP_SHEET.easeIn })
    } else {
      animate(layer, { y: '-100%' }, { duration: TOP_SHEET.duration, ease: reverseBezier(TOP_SHEET.easeIn) }).then(() =>
        safeToRemove(),
      )
    }
  }, [isPresent, animate, scope, safeToRemove])

  return (
    <div ref={scope} className="absolute inset-0" data-testid={testId}>
      <Dim alpha={DIM_ALPHA.topSheet} onClick={dismissOnDim ? onClose : undefined} testId={testId && `${testId}-dim`} />
      {/* 화면 높이만 한 층. 비어 있는 곳은 눌림을 통과시켜 어둠막이 받게 한다 */}
      <div data-part="layer" className="pointer-events-none absolute inset-0" style={{ transform: 'translateY(-100%)' }}>
        <div className="pointer-events-auto bg-surface" style={{ paddingTop: 'var(--inset-top)' }}>
          {children}
        </div>
        {below && <div className="pointer-events-auto">{below}</div>}
      </div>
    </div>
  )
}
