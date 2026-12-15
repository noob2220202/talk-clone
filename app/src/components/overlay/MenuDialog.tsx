import { useEffect, type ReactNode } from 'react'
import { AnimatePresence, useAnimate, usePresence } from 'motion/react'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { Dim } from '@/components/overlay/Dim'
import { DIALOG, DIM_ALPHA, DIM_IN } from '@/components/overlay/motion'
import { OverlayPortal } from '@/components/overlay/OverlayPortal'
import { useExitedCallback } from '@/components/overlay/useExitedCallback'
import { Pressable } from '@/components/ui/Pressable'

/*
 * 가운데 목록 대화상자: 제목 + 누르는 줄 여럿(영상 4 — 2026-12-15 화면 녹화 11:47~11:48, 480x1066 → 1.5 배).
 * 쓰는 곳: 친구 길게 누름 메뉴(이름 / 즐겨찾기에 추가 · 정보 변경 · 숨기기 · 차단 · 삭제),
 *          숨기기(게시물 숨기기 · 친구 숨기기), 친구 차단(메시지 차단 · 메시지 차단, 프로필 비공개),
 *          숨긴 친구 관리(게시물 숨김으로 변경 · 친구 숨김 해제 · 차단 · 삭제).
 * 잰 값(영상 프레임 46.5·48·53.5·72.5초, ±2):
 *   - 상자: x 75..645(폭 570, AlertDialog 와 같음), 흰색, 세로 가운데(상자 다섯 줄: y 540..1081.5, 두 줄: 663..960).
 *   - 제목: 줄 가운데 = 상자 위 + 64.5, 굵게. 크기는 AlertDialog 제목과 같은 35 로 보인다.
 *   - 줄: 높이 82(줄 가운데 간격 54.5px × 1.5), 첫 줄 가운데 = 상자 위 + 151.5, 마지막 줄 가운데 = 상자 아래 − 64.5.
 *     글자 27 보통 굵기 #191919, 글 시작 x 120(상자 안쪽 45 — 제목과 같은 줄).
 *   - 누르면 상자가 닫히고 다음 일(다음 대화상자·토스트)이 이어진다. 누름 표시는 영상에 안 보인다(미확인) → 공용 Pressable 의 눌림.
 *   - 어둠막은 AlertDialog 와 같은 값(영상의 어두워진 정도가 같다). 바깥을 누르면 닫힌다(영상 4: 바깥 누름으로 닫는 장면은 없음 — 미확인).
 */

export type MenuDialogItem = {
  label: string
  onPress: () => void
  testId?: string
}

type MenuDialogProps = {
  open: boolean
  onClose: () => void
  onExited?: () => void
  title: string
  items: MenuDialogItem[]
  testId?: string
}

export function MenuDialog({ open, onClose, onExited, ...rest }: MenuDialogProps) {
  const exited = useExitedCallback(open, onExited)
  return (
    <>
      <BackDismiss open={open} onClose={onClose} />
      <OverlayPortal>
        <AnimatePresence propagate onExitComplete={exited}>
          {open && (
            <DialogFrame key="menu-dialog" onDim={onClose} title={rest.title} testId={rest.testId}>
              {/* 제목 줄 가운데 64.5(위 40 + 줄 49 의 절반) → 첫 줄 가운데 151.5(제목 끝 89 + 21.5 + 41) */}
              <h2 className="truncate px-45 pt-40 fs-35 leading-49 font-semibold text-ink">{rest.title}</h2>
              <div className="pt-21.5 pb-23.5">
                {rest.items.map((item) => (
                  <Pressable
                    key={item.label}
                    shape="rect"
                    onClick={item.onPress}
                    data-testid={item.testId}
                    className="flex h-82 w-full items-center px-45 text-left fs-27 text-ink"
                  >
                    {item.label}
                  </Pressable>
                ))}
              </div>
            </DialogFrame>
          )}
        </AnimatePresence>
      </OverlayPortal>
    </>
  )
}

/*
 * 고르기 대화상자: 제목 + 동그라미 고르기 줄 + 취소·확인(영상 4 33초 "차단 관리": 알림톡 차단 ◉ / 알림톡 차단 해제 ○ / 취소 확인).
 *   - 상자 y 612..1008(높이 396), 제목 줄 가운데 = 위 + 63, 고르기 줄 가운데 = 위 + 150 · 234(줄 높이 82), 버튼 줄 가운데 = 위 + 327,
 *     아래 여백 25. 글 25 #404140, 동그라미는 오른쪽 끝(x 약 600)에 지름 약 21: 고른 것은 노란 원 + 가운데 검은 점, 아닌 것은 회색 테.
 *   - 버튼은 AlertDialog 와 같은 파랑 글자 "취소" "확인".
 * 기준에는 알림톡 채널(만들지 않는 것)의 장면뿐이라, 친구 차단의 관리에 같은 꼴을 쓴다(기준에 없는 쓰임 — 미확인).
 */

export type ChoiceOption = { value: string; label: string }

type ChoiceDialogProps = {
  open: boolean
  onClose: () => void
  onExited?: () => void
  title: string
  options: ChoiceOption[]
  value: string
  onChange: (value: string) => void
  onConfirm: () => void
  testId?: string
}

export function ChoiceDialog({ open, onClose, onExited, ...rest }: ChoiceDialogProps) {
  const exited = useExitedCallback(open, onExited)
  return (
    <>
      <BackDismiss open={open} onClose={onClose} />
      <OverlayPortal>
        <AnimatePresence propagate onExitComplete={exited}>
          {open && (
            <DialogFrame key="choice-dialog" onDim={onClose} title={rest.title} testId={rest.testId}>
              <h2 className="truncate px-45 pt-40 fs-35 leading-49 font-semibold text-ink">{rest.title}</h2>
              <div className="pt-20">
                {rest.options.map((o) => (
                  <button
                    key={o.value}
                    type="button"
                    role="radio"
                    aria-checked={o.value === rest.value}
                    onClick={() => rest.onChange(o.value)}
                    data-testid={rest.testId && `${rest.testId}-${o.value}`}
                    className="flex h-82 w-full items-center justify-between pr-36 pl-45 text-left fs-25 text-[#404140]"
                  >
                    <span className="truncate">{o.label}</span>
                    <Radio on={o.value === rest.value} />
                  </button>
                ))}
              </div>
              <div className="mt-10 flex justify-end gap-14 pr-15 pb-24.5">
                <Pressable shape="rect" onClick={onClose} className="h-88 w-117 fs-29 font-semibold text-[#1775ce]">
                  취소
                </Pressable>
                <Pressable
                  shape="rect"
                  onClick={rest.onConfirm}
                  data-testid={rest.testId && `${rest.testId}-ok`}
                  className="h-88 w-117 fs-29 font-semibold text-[#1775ce]"
                >
                  확인
                </Pressable>
              </div>
            </DialogFrame>
          )}
        </AnimatePresence>
      </OverlayPortal>
    </>
  )
}

function Radio({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="size-24 shrink-0" aria-hidden="true">
      {on ? (
        <>
          <circle cx="12" cy="12" r="11" fill="#fee500" />
          <circle cx="12" cy="12" r="5" fill="#191919" />
        </>
      ) : (
        <circle cx="12" cy="12" r="10.5" fill="none" stroke="#c4c4c4" strokeWidth="2" />
      )}
    </svg>
  )
}

/** 어둠막 + 가운데 흰 상자(AlertDialog 와 같은 나타나기·사라지기) */
function DialogFrame({ onDim, title, testId, children }: { onDim: () => void; title: string; testId?: string; children: ReactNode }) {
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
      animate(dim, { opacity: DIALOG.dimOutRemain }, { duration: DIALOG.dimOutDuration, ease: 'linear' })
      animate(box, { opacity: 0 }, { duration: DIALOG.outDuration, ease: DIALOG.outEase }).then(() => safeToRemove())
    }
  }, [isPresent, animate, scope, safeToRemove])
  return (
    <div ref={scope} className="absolute inset-0" data-testid={testId}>
      <Dim alpha={DIM_ALPHA.dialog} onClick={onDim} testId={testId && `${testId}-dim`} />
      <div
        className="pointer-events-none absolute inset-x-0 flex items-center justify-center"
        style={{ top: 'var(--inset-top)', bottom: 'var(--inset-bottom)' }}
      >
        <div data-part="box" role="dialog" aria-modal aria-label={title} className="pointer-events-auto w-570 r-44 bg-surface opacity-0">
          {children}
        </div>
      </div>
    </div>
  )
}
