import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, useAnimate, usePresence } from 'motion/react'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { Dim } from '@/components/overlay/Dim'
import { DIALOG, DIM_ALPHA, DIM_IN } from '@/components/overlay/motion'
import { OverlayPortal } from '@/components/overlay/OverlayPortal'
import { useExitedCallback } from '@/components/overlay/useExitedCallback'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'

/*
 * 가운데 대화상자. 잰 값은 video1 @118(제목 있음)·@122(제목 없음) 프레임(영상, ±2).
 * 그 장면(오픈채팅 입장)은 범위 축소로 만들지 않지만, 이 부품은 다음 단계의 편집 모드가 확인 창으로 쓴다.
 * 우리 캡처(갤러리 dialog·dialog-plain)와 같은 자리를 견주어 맞췄다: 상자 가장자리는 덮인 정도의 합, 글자는 잉크 무게중심.
 *   - 상자: x 75..645(폭 570, 가운데 360), 반지름 약 44, 흰색. 세로 가운데 ≈ 812(상태바·제스처 바를 뺀 가운데 810).
 *     잰 가장자리: 제목 있음 75.1 / 644.8 / 644.1 / 980.0, 제목 없음 75.3 / 644.4 / 704.0 / 918.8.
 *   - 제목: fs 35, 굵기 600, 줄 가운데 = 상자 위 + 68.5, 안쪽 여백 45(잉크 무게중심 x 239.3 에 맞춤).
 *   - 본문: fs 27, 굵기 400, 줄 간격 33, 왼쪽 여백 46.5(세 줄의 무게중심 x 차이 평균이 0 이 되게).
 *     첫 줄 잉크 무게중심 = 상자 위 + 145.7(제목 있음) / + 58.2(없음).
 *     색 #404140: 원본(480) 프레임의 글자 잉크 합이 우리 캡처를 480 으로 줄인 것과 ±2% 로 같다.
 *     (확대 프레임에서 가장 어두운 화소 #2f2f2f 는 확대 때 생긴 지나침이 섞인 값이라 쓰지 않았다)
 *   - 버튼: 117 x 88 칸, 사이 14, 오른쪽 버튼 오른쪽 끝 = 상자 오른쪽 − 15, 아래 24.5.
 *     글자 fs 29, 굵기 600, 파랑 #1775ce(영상에서 진한 화소 평균). "취소"·"참여"·"확인" 잉크 가운데가 기준과 ±0.5.
 *   - 버튼 칸 위 끝: 본문 마지막 줄 아래에서 27.5(제목 있음·없음 같음).
 */

export type DialogAction = {
  label: string
  onPress: () => void
  testId?: string
}

type AlertDialogProps = {
  open: boolean
  onClose: () => void
  onExited?: () => void
  title?: string
  /** 본문. 줄바꿈은 \n 또는 ReactNode 로 */
  children: ReactNode
  /** 오른쪽부터가 아니라 화면에 보이는 순서(왼쪽 → 오른쪽). 기준 화면은 1개("확인") 또는 2개("취소", "확인") */
  actions: DialogAction[]
  dismissOnDim?: boolean
  /** 뒤로 가기로 닫기(기본 true) */
  dismissOnBack?: boolean
  testId?: string
}

export function AlertDialog({ open, onClose, onExited, dismissOnBack = true, ...rest }: AlertDialogProps) {
  const exited = useExitedCallback(open, onExited)
  return (
    <>
      {/* 뒤로 가기 = 닫기. 훅을 여기서 바로 부르지 않는 까닭은 BackDismiss.tsx */}
      <BackDismiss open={dismissOnBack && open} onClose={onClose} />
      <OverlayPortal>
        <AnimatePresence propagate onExitComplete={exited}>
          {open && <AlertDialogBody key="alert-dialog" onClose={onClose} {...rest} />}
        </AnimatePresence>
      </OverlayPortal>
    </>
  )
}

type BodyProps = Omit<AlertDialogProps, 'open' | 'onExited' | 'dismissOnBack'>

function AlertDialogBody({ onClose, title, children, actions, dismissOnDim = false, testId }: BodyProps) {
  const [scope, animate] = useAnimate<HTMLDivElement>()
  const [isPresent, safeToRemove] = usePresence()

  useEffect(() => {
    const dim = scope.current.querySelector('[data-part=dim]')
    const box = scope.current.querySelector('[data-part=box]')
    if (!dim || !box) return
    if (isPresent) {
      animate(dim, { opacity: [0, 1] }, DIM_IN)
      animate(box, { opacity: [0, 1] }, { duration: DIALOG.inDuration, ease: DIALOG.inEase })
    } else {
      // 어둠막은 직선으로 걷히다가 상자가 거의 사라질 때 남은 몫이 한 번에 없어진다
      animate(dim, { opacity: DIALOG.dimOutRemain }, { duration: DIALOG.dimOutDuration, ease: 'linear' })
      animate(box, { opacity: 0 }, { duration: DIALOG.outDuration, ease: DIALOG.outEase }).then(() => safeToRemove())
    }
  }, [isPresent, animate, scope, safeToRemove])

  return (
    <div ref={scope} className="absolute inset-0" data-testid={testId}>
      <Dim alpha={DIM_ALPHA.dialog} onClick={dismissOnDim ? onClose : undefined} testId={testId && `${testId}-dim`} />
      <div
        className="pointer-events-none absolute inset-x-0 flex items-center justify-center"
        style={{ top: 'var(--inset-top)', bottom: 'var(--inset-bottom)' }}
      >
        <div
          data-part="box"
          // 세로 가운데가 잰 값 811~812(상태바·제스처 바 사이 가운데 810 보다 2 아래) → 위 여백 4 로 2 내린다
          role="alertdialog"
          aria-modal
          aria-label={title}
          className="pointer-events-auto mt-4 w-570 r-44 bg-surface opacity-0"
        >
          {title ? (
            <>
              {/* 위 여백 44 + 줄 높이 49 → 줄 가운데 68.5 */}
              <h2 className="px-45 pt-44 fs-35 leading-49 font-semibold text-ink">{title}</h2>
              {/* 제목 줄 끝 93 → 본문 첫 줄 위 130.5(첫 줄 가운데 147) */}
              <div className="mt-37.5 pr-30 pl-46.5 fs-27 leading-33 whitespace-pre-line text-[#404140]">{children}</div>
              <DialogButtons actions={actions} gap={27.5} />
            </>
          ) : (
            <>
              {/* 첫 줄 위 41.75 → 잉크 무게중심 + 58.2. 높이 41.75 + 33 + 27.5 + 88 + 24.5 = 214.75(기준 214.8) */}
              <div className="pt-41.75 pr-30 pl-46.5 fs-27 leading-33 whitespace-pre-line text-[#404140]">{children}</div>
              <DialogButtons actions={actions} gap={27.5} />
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function DialogButtons({ actions, gap }: { actions: DialogAction[]; gap: number }) {
  return (
    <div className="flex justify-end gap-14 pr-15 pb-24.5" style={{ marginTop: u(gap) }}>
      {actions.map((a) => (
        <Pressable
          key={a.label}
          shape="rect"
          onClick={a.onPress}
          data-testid={a.testId}
          className="h-88 w-117 fs-29 font-semibold text-[#1775ce]"
        >
          {a.label}
        </Pressable>
      ))}
    </div>
  )
}
