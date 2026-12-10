import { useEffect, useRef, type MouseEvent, type PointerEvent, type RefObject } from 'react'
import { animate, type MotionValue } from 'motion/react'
import { getUnitPx } from '@/app/unit'
import { BOTTOM_SHEET } from '@/components/overlay/motion'
import { clampOffset, FLING_U_PER_MS, FULL_GAP_U, HALF_VISIBLE_U, settleStop, sheetHeightOf, sheetStops, type SheetStops } from '@/screens/room-extras/sheetMath'

/*
 * 첨부 시트 끌기(손잡이 줄 + 내용 스크롤과 이어지는 끌기).
 *
 * 근거(docs/spec/room-extras.md 1.3절):
 *   - 손잡이는 내용이 스크롤되어도 시트 위에 늘 있다(#12·#14·video2 @17.4). 손잡이 줄을 끌면 내용 스크롤은 그대로 두고
 *     시트만 움직인다(#12: 스크롤 ≈650 인 채로 윗변 1083 까지 내려옴).
 *   - 반 높이에서 내용은 시트 안에서 따로 스크롤된다(#13 543, #14 끝 1096). 내용 끝에서 더 올리면 시트가 펼쳐지고
 *     (video2 S3→S4: 윗변 725·644·…·53), 맨 위에서 더 내리면 시트가 내려온다.
 *   - 손을 떼면 단계로 간다: 빠르게 놓으면 가던 쪽 다음 단계, 아니면 가까운 단계(sheetMath.settleStop).
 *     자리 찾기 움직임 0.28초(BOTTOM_SHEET.settle). video2 전체→반 원본 프레임(약 16.5ms 간격) 시트 윗변:
 *     182·246·370·471·548·614·663·703·734·756·773·785·793·799·803·805·806·807(@18.41~18.69, 명세 1.3절).
 * 내용 위 끌기는 터치만 받는다: 스크롤이 이미 시작된 터치는 브라우저가 가로채기를 막으므로(touchmove 를 막을 수 없음)
 * 첫 움직임에서 "시트를 움직일지"를 정한다. 마우스는 휠로 스크롤하고 손잡이로 시트를 끈다.
 */

type Sample = { t: number; y: number }
type Drag = { id: number; startY: number; startOffset: number; samples: Sample[] }

/** 첨부 시트 상자(상태바 아래 ~ 화면 아래)의 지금 높이로 잰 단계별 translateY(px) */
export function attachSheetStops(sheet: HTMLElement | null): SheetStops {
  const px = getUnitPx()
  return sheetStops(sheetHeightOf(sheet), HALF_VISIBLE_U * px, FULL_GAP_U * px)
}

/** 손잡이 줄(시트 위 38u)·내용 끌기를 붙인다. 시트가 닫힘 단계로 가면 onClose */
export function useSheetDrag({
  y,
  sheetRef,
  scrollRef,
  onClose,
}: {
  y: MotionValue<number>
  sheetRef: RefObject<HTMLDivElement | null>
  scrollRef: RefObject<HTMLDivElement | null>
  onClose: () => void
}) {
  const drag = useRef<Drag | null>(null)
  const swallowClick = useRef(false)
  const latestClose = useRef(onClose)
  useEffect(() => {
    latestClose.current = onClose
  })

  const stopsNow = (): SheetStops => attachSheetStops(sheetRef.current)

  const begin = (id: number, clientY: number) => {
    y.stop()
    drag.current = { id, startY: clientY, startOffset: y.get(), samples: [{ t: performance.now(), y: clientY }] }
  }
  const follow = (clientY: number) => {
    const d = drag.current
    if (!d) return
    y.set(clampOffset(d.startOffset + clientY - d.startY, stopsNow()))
    d.samples.push({ t: performance.now(), y: clientY })
    if (d.samples.length > 8) d.samples.shift()
  }
  const release = () => {
    const d = drag.current
    drag.current = null
    if (!d) return
    // 마지막 약 0.1초의 빠르기(px/ms)
    const now = performance.now()
    const recent = d.samples.filter((s) => now - s.t < 100)
    const first = recent[0] ?? d.samples[0]
    const last = d.samples[d.samples.length - 1]
    const dt = last.t - first.t
    const velocity = dt > 0 ? (last.y - first.y) / dt : 0
    const stops = stopsNow()
    const target = settleStop(y.get(), velocity, stops, FLING_U_PER_MS * getUnitPx())
    if (Math.abs(y.get() - d.startOffset) > 4) swallowClick.current = true
    if (target === 'closed') latestClose.current()
    else animate(y, stops[target], { duration: BOTTOM_SHEET.settleDuration, ease: BOTTOM_SHEET.settleEase })
  }

  // 터치 처리(아래 효과)는 한 번만 붙이므로, 렌더마다 바뀌는 함수는 ref 로 읽는다
  const api = useRef({ begin, follow, release, stopsNow })
  useEffect(() => {
    api.current = { begin, follow, release, stopsNow }
  })

  // 내용 위 터치: 첫 움직임에서 시트를 움직일지 정한다(touchmove 를 막아야 하므로 passive: false 로 직접 붙인다)
  useEffect(() => {
    const el = scrollRef.current
    if (!el) return
    let mode: 'idle' | 'decide' | 'sheet' | 'scroll' = 'idle'
    let lastY = 0
    const onStart = (e: TouchEvent) => {
      if (e.touches.length !== 1) return
      mode = 'decide'
      lastY = e.touches[0].clientY
      swallowClick.current = false
    }
    const onMove = (e: TouchEvent) => {
      const t = e.touches[0]
      if (!t) return
      if (mode === 'decide') {
        const dy = t.clientY - lastY
        if (Math.abs(dy) < 1) return
        const stops = api.current.stopsNow()
        const atTop = el.scrollTop <= 0
        const atEnd = el.scrollTop >= el.scrollHeight - el.clientHeight - 1
        const sheetUp = dy < 0 && atEnd && y.get() > stops.full + 0.5
        if ((dy > 0 && atTop) || sheetUp) {
          mode = 'sheet'
          api.current.begin(t.identifier, lastY)
        } else mode = 'scroll'
      }
      if (mode === 'sheet' && e.cancelable) {
        e.preventDefault()
        api.current.follow(t.clientY)
      }
    }
    const onEnd = () => {
      if (mode === 'sheet') api.current.release()
      mode = 'idle'
    }
    el.addEventListener('touchstart', onStart, { passive: true })
    el.addEventListener('touchmove', onMove, { passive: false })
    el.addEventListener('touchend', onEnd)
    el.addEventListener('touchcancel', onEnd)
    return () => {
      el.removeEventListener('touchstart', onStart)
      el.removeEventListener('touchmove', onMove)
      el.removeEventListener('touchend', onEnd)
      el.removeEventListener('touchcancel', onEnd)
    }
  }, [scrollRef, y])

  /** 손잡이 줄에 붙일 포인터 처리(마우스·터치 모두) */
  const gripHandlers = {
    onPointerDown: (e: PointerEvent<HTMLDivElement>) => {
      swallowClick.current = false
      e.currentTarget.setPointerCapture(e.pointerId)
      begin(e.pointerId, e.clientY)
    },
    onPointerMove: (e: PointerEvent<HTMLDivElement>) => {
      if (drag.current?.id === e.pointerId) follow(e.clientY)
    },
    onPointerUp: (e: PointerEvent<HTMLDivElement>) => {
      if (drag.current?.id === e.pointerId) release()
    },
    onPointerCancel: (e: PointerEvent<HTMLDivElement>) => {
      if (drag.current?.id === e.pointerId) release()
    },
  }

  /** 시트를 끈 터치 뒤에 따라오는 click 을 먹는다(끈 것은 메뉴를 누른 것이 아니다) */
  const onClickCapture = (e: MouseEvent<HTMLDivElement>) => {
    if (!swallowClick.current || e.detail === 0) return
    swallowClick.current = false
    e.stopPropagation()
    e.preventDefault()
  }

  return { gripHandlers, onClickCapture, stopsNow }
}
