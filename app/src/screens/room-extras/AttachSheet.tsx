import { useEffect, useRef, useState } from 'react'
import { animate, AnimatePresence, motion, useMotionValue, usePresence, useTransform } from 'motion/react'
import { getUnitPx } from '@/app/unit'
import { BackDismiss } from '@/components/overlay/BackDismiss'
import { BOTTOM_SHEET, DIM_ALPHA, DIM_IN } from '@/components/overlay/motion'
import { OverlayPortal } from '@/components/overlay/OverlayPortal'
import { u } from '@/lib/u'
import { AttachMenu } from '@/screens/room-extras/AttachMenu'
import { PhotoPicker } from '@/screens/room-extras/PhotoPicker'
import { dimRatio, HALF_VISIBLE_U, sheetHeightOf } from '@/screens/room-extras/sheetMath'
import { attachSheetStops, useSheetDrag } from '@/screens/room-extras/useSheetDrag'

/*
 * 채팅방 + 단추로 여는 첨부 시트(screenshots3 #11~#14, video2 S1~S7 — docs/spec/room-extras.md 1절).
 * 방(room 담당)이 늘 그려 두고 open 만 바꾼다(닫힌 뒤에도 사진 고르기가 이 부품 안에서 열리므로 빼지 않는다).
 *
 * 모양: 흰 시트, 위 모서리 60, 반 높이 윗변 807 / 전체 = 상태바 아래 +4(52), 손잡이 (326, +15) 68x8 #949494 는 늘 맨 위.
 * 시트 상자는 상태바 바로 아래부터이고 단계는 translateY 로만 바꾼다(sheetMath — 상자 윗변이 소수 자리면 윗변 한 줄이 섞여 그려진다).
 * 열림·닫힘(video2 @11.9~12.2·burst 19.3~20.5): 어둠막(0.5)이 0.2초 직선으로 깔리는 동안 시트는 0.165초 뒤 한 번에 반 높이로,
 *   닫힘은 0.145초 가속하며 내려가고 어둠막은 0.2초 직선으로 걷힌다(BOTTOM_SHEET·DIM_IN 그대로).
 * 끄는 동안에는 어둠막이 반 높이보다 내려간 만큼 옅어진다(#12: 윗변 1083 에서 0.33). 끌어 내려 닫을 때는 손을 뗀 때의 세기에서
 *   같은 0.2초 직선으로 걷힌다(끌어 닫는 장면은 기준 영상에 없다 — 같은 닫힘 움직임을 지금 세기에서 이어 간다).
 * 메뉴: "사진"만 동작(사진 고르기, video2 P1). 나머지 줄은 결과 화면이 기준에 없어 눌러도 아무 일 없다. 송금은 모양만(COMMON 1.3).
 */

type AttachSheetProps = { open: boolean; onClose: () => void; roomId: string }

export function AttachSheet({ open, onClose, roomId }: AttachSheetProps) {
  const [pickerOpen, setPickerOpen] = useState(false)
  /** "사진"을 눌러 닫는 중: 닫힘이 끝나면(뒤로 가기 기록도 걷힌 뒤) 사진 고르기를 연다 */
  const pickerNext = useRef(false)
  const openPicker = () => {
    pickerNext.current = true
    onClose()
  }
  const onExitComplete = () => {
    if (!pickerNext.current) return
    pickerNext.current = false
    setPickerOpen(true)
  }
  return (
    <>
      <BackDismiss open={open} onClose={onClose} />
      <OverlayPortal>
        <AnimatePresence onExitComplete={onExitComplete}>
          {open && <AttachSheetBody key="attach" roomId={roomId} onClose={onClose} onPhoto={openPicker} />}
        </AnimatePresence>
      </OverlayPortal>
      <PhotoPicker open={pickerOpen} onClose={() => setPickerOpen(false)} roomId={roomId} />
    </>
  )
}

type Phase = 'opening' | 'open' | 'closing'

/** 손잡이 줄 높이(u) */
const GRIP_STRIP = 38

function AttachSheetBody({ roomId, onClose, onPhoto }: { roomId: string; onClose: () => void; onPhoto: () => void }) {
  const sheetRef = useRef<HTMLDivElement>(null)
  const scrollRef = useRef<HTMLDivElement>(null)
  /** 시트의 세로 이동(px). 4u = 전체 높이(attachSheetStops) */
  const y = useMotionValue(100000)
  /** 어둠막이 깔린 정도(열림·닫힘의 0.2초 직선) */
  const shown = useMotionValue(0)
  const phase = useRef<Phase>('opening')
  const [isPresent, safeToRemove] = usePresence()
  const { gripHandlers, onClickCapture } = useSheetDrag({ y, sheetRef, scrollRef, onClose })
  // 스크롤 칸 = 손잡이 줄(38) 아래 ~ 화면 아래, 보이는 높이만큼만(반 높이에서 내용 끝까지 스크롤된다: #14 스크롤 1096 = 내용 1889 − 793).
  // 손잡이 줄은 흰 바탕이라 그 아래로 스크롤된 내용을 가린다(#13: y 845 = 윗변 + 38 에서 잘림, #12 도 같음)
  const visible = useTransform(() => Math.max(0, sheetHeightOf(sheetRef.current) - y.get() - GRIP_STRIP * getUnitPx()))
  // 열림·닫힘 움직임 동안에는 어둠막이 시간으로만 움직이고(영상), 그 밖에는 시트 높이를 따라간다
  const dimOpacity = useTransform(() => {
    const base = shown.get()
    const offset = y.get()
    return phase.current === 'open' ? base * dimRatio(offset, attachSheetStops(sheetRef.current), HALF_VISIBLE_U * getUnitPx()) : base
  })

  useEffect(() => {
    const s = attachSheetStops(sheetRef.current)
    if (isPresent) {
      phase.current = 'opening'
      y.set(s.closed)
      animate(shown, 1, DIM_IN)
      // 열림 움직임이 끝나거나, 끝나기 전에 손잡이·내용을 붙잡아 멈추면(끌기의 y.stop() → onStop) 그때부터 어둠막이 시트 높이를 따른다.
      // 멈춘 움직임은 then 을 부르지 않아서, onStop 이 없으면 열리는 중에 잡은 시트는 끄는 동안 어둠막이 옅어지지 않았다
      const toOpen = () => {
        if (phase.current === 'opening') phase.current = 'open'
      }
      animate(y, s.half, { delay: BOTTOM_SHEET.openDelay, duration: BOTTOM_SHEET.openDuration, ease: 'linear', onComplete: toOpen, onStop: toOpen })
    } else {
      // 닫힘은 지금 보이는 어둠막 세기에서 시작한다. 끌어 내린 채 놓아 닫으면 그때 어둠막은 shown × 시트 높이 비율이었다 —
      // 그 비율을 shown 에 옮겨 담지 않으면 놓는 순간 원래 세기(0.5)로 확 진해졌다가 걷혔다(손잡이 822→1400 에서 놓음: 0.271 → 1.000 → 0.644 …).
      // 'closing' 을 먼저 정한다: shown.set 이 바로 다시 계산하는 dimOpacity 가 비율을 두 번 곱하지 않게
      const ratio = phase.current === 'open' ? dimRatio(y.get(), s, HALF_VISIBLE_U * getUnitPx()) : 1
      phase.current = 'closing'
      if (ratio < 1) {
        shown.stop()
        shown.set(shown.get() * ratio)
      }
      animate(y, s.closed, { duration: BOTTOM_SHEET.closeDuration, ease: BOTTOM_SHEET.closeEase })
      animate(shown, 0, DIM_IN).then(() => safeToRemove())
    }
  }, [isPresent, y, shown, safeToRemove])

  return (
    <div className="absolute inset-0" data-testid="room-extras-attach" data-room-id={roomId}>
      <motion.div
        className="absolute inset-0"
        style={{ opacity: dimOpacity, backgroundColor: `rgba(0, 0, 0, ${DIM_ALPHA.bottomSheet})` }}
        data-part="dim"
        data-testid="room-extras-attach-dim"
        aria-hidden
      />
      <motion.div
        ref={sheetRef}
        className="absolute inset-x-0 bottom-0 overflow-hidden bg-white"
        style={{ y, top: 'var(--inset-top)', borderTopLeftRadius: u(60), borderTopRightRadius: u(60) }}
        onClickCapture={onClickCapture}
        data-testid="room-extras-attach-sheet"
      >
        <motion.div ref={scrollRef} className="absolute inset-x-0 top-38 overflow-y-auto overscroll-contain" style={{ height: visible }} data-testid="room-extras-attach-scroll">
          <AttachMenu onPhoto={onPhoto} />
        </motion.div>
        <div className="absolute inset-x-0 top-0 h-38 touch-none bg-white" {...gripHandlers} data-testid="room-extras-attach-handle">
          <div className="absolute top-15 left-326 h-8 w-68 r-4 bg-[#949494]" />
        </div>
      </motion.div>
    </div>
  )
}
