import { type PointerEvent, useRef, useState } from 'react'
import { animate, useMotionValue, useMotionValueEvent } from 'motion/react'
import { getUnitPx } from '@/app/unit'

/*
 * 손가락(또는 마우스)으로 끌어 옆 쪽으로 넘기는 쪽 넘김. 서비스 그리드가 쓴다.
 *
 * position = 지금 보이는 자리(쪽 단위): 0 = 1쪽, 1 = 2쪽, 0.5 = 1쪽과 2쪽의 한가운데.
 * 화면은 이 값만큼 쪽 줄을 옆으로 민다(ServiceGrid). 쪽 표시는 가장 가까운 쪽(반올림)을 보여 주므로
 * "절반쯤 넘어간 순간 바뀐다"(docs/spec/more.md 3절)가 저절로 된다.
 *
 * 영상(video1 t151→t152, t153→t154)에 있는 것만 만들었다.
 *   - 왼쪽으로 밀어 다음 쪽으로 넘기기. 끄는 동안은 손을 1:1 로 따라간다.
 *   - 놓으면 남은 거리를 아래 SETTLE_REMAINING 표의 모양대로 0.333초 동안 줄이며 멈춘다.
 * 영상에 없는 것: 오른쪽으로 밀어 앞 쪽으로 돌아가기, 마지막 쪽에서 더 밀기 → 움직이지 않는다(COMMON 1.1).
 */

/**
 * 놓은 뒤 남은 거리(u)를 1/30초마다 잰 값. video1 2쪽 → 3쪽, 진행 474 에서 660 까지(docs/spec/more.md 3절 표).
 * 1쪽 → 2쪽(1/60초 간격 표)도 같은 모양이다. 곡선 이름을 붙이지 않고 이 점들을 직선으로 이어 쓴다.
 */
const SETTLE_REMAINING = [186, 110, 64, 37, 21, 12, 6, 3, 2, 1, 0]
/** 표의 칸 수 × 1/30초 = 0.333초 */
const SETTLE_DURATION = (SETTLE_REMAINING.length - 1) / 30

/** 0..1 의 시간을 0..1 의 진행으로 바꾼다(표의 점을 직선으로 이음). motion 의 ease 로 넘긴다 */
function settleEase(t: number): number {
  const steps = SETTLE_REMAINING.length - 1
  const i = Math.min(steps - 1, Math.floor(t * steps))
  const within = t * steps - i
  const remaining = SETTLE_REMAINING[i] + (SETTLE_REMAINING[i + 1] - SETTLE_REMAINING[i]) * within
  return 1 - remaining / SETTLE_REMAINING[0]
}

/**
 * 누르기와 끌기를 가르는 거리(u). 이만큼 가로로 움직이기 전에는 "누르는 중"으로 본다.
 * 기준 자료로 잴 수 없는 값이라 구현을 위해 정했다(미확인).
 */
const DRAG_SLOP = 10

type Drag = {
  pointerId: number
  startX: number
  startY: number
  /** 누른 순간의 position */
  start: number
  /** 이번 끌기로 갈 수 있는 범위: from(지금 쪽) .. to(다음 쪽) */
  from: number
  to: number
  /** 가로 끌기로 정해졌는가(정해지기 전에는 칸을 누르는 중일 수 있다) */
  dragging: boolean
}

export function useSwipePager(pageCount: number) {
  const position = useMotionValue(0)
  const [page, setPage] = useState(0)
  const drag = useRef<Drag | null>(null)
  const settling = useRef<ReturnType<typeof animate> | null>(null)

  useMotionValueEvent(position, 'change', (value) => setPage(Math.round(value)))

  const settleTo = (target: number) => {
    settling.current = animate(position, target, { duration: SETTLE_DURATION, ease: settleEase })
  }

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (!e.isPrimary || e.button !== 0) return
    // 멈추는 중에 다시 잡으면 그 자리에서 이어서 끈다.
    settling.current?.stop()
    const start = position.get()
    const from = Math.floor(start)
    drag.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      start,
      from,
      to: Math.min(from + 1, pageCount - 1),
      dragging: false,
    }
  }

  const onPointerMove = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.pointerId !== e.pointerId) return
    const dx = e.clientX - d.startX
    const dy = e.clientY - d.startY
    if (!d.dragging) {
      // 세로로 더 움직였으면 본문 스크롤에 맡긴다(터치에서는 브라우저가 pointercancel 을 보낸다).
      if (Math.abs(dx) < DRAG_SLOP * getUnitPx() || Math.abs(dx) < Math.abs(dy)) return
      d.dragging = true
      // 끌기가 시작되면 포인터를 이 영역이 붙잡는다. 누르고 있던 칸은 pointerleave 를 받아 눌림 표시를 끄고,
      // 손을 뗄 때 click 도 칸이 아니라 이 영역으로 가서 칸이 눌린 것으로 치지 않는다.
      e.currentTarget.setPointerCapture(e.pointerId)
    }
    // 이 영역의 폭이 한 쪽의 폭이다. 왼쪽으로 민 거리(−dx)만큼 다음 쪽으로 간다.
    const next = d.start - dx / e.currentTarget.clientWidth
    position.set(Math.min(d.to, Math.max(d.from, next)))
  }

  const finish = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.pointerId !== e.pointerId) return
    drag.current = null
    if (!d.dragging && Number.isInteger(position.get())) return
    // 절반을 넘겼으면 다음 쪽, 아니면 제자리로. (빠르게 튕기면 넘어가는지는 영상의 두 번 모두 절반을 넘겨서 놓아 알 수 없다.)
    settleTo(position.get() - d.from > 0.5 ? d.to : d.from)
  }

  return {
    position,
    page,
    bind: { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish },
  }
}
