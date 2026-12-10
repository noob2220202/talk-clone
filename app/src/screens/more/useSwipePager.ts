import { type PointerEvent, useEffect, useRef, useState } from 'react'
import { animate, useMotionValue, useMotionValueEvent } from 'motion/react'
import { getUnitPx } from '@/app/unit'

/*
 * 손가락(또는 마우스)으로 끌어 옆 쪽으로 넘기는 쪽 넘김. 서비스 그리드가 쓴다.
 *
 * position = 지금 보이는 자리(쪽 단위): 0 = 1쪽, 1 = 2쪽, 0.5 = 1쪽과 2쪽의 한가운데.
 * 화면은 이 값만큼 쪽 줄을 옆으로 민다(ServiceGrid). 쪽 표시는 가장 가까운 쪽(반올림)을 보여 주므로
 * "절반쯤 넘어간 순간 바뀐다"(docs/spec/more.md 6절)가 저절로 된다.
 *
 * 기준에서 잰 것(video1 t151→t152, t153→t154):
 *   - 왼쪽으로 밀어 다음 쪽으로 넘기기. 끄는 동안은 손을 1:1 로 따라간다.
 *   - 놓으면 남은 거리를 아래 SETTLE_REMAINING 표의 모양대로 0.333초 동안 줄이며 멈춘다.
 * 오른쪽으로 밀어 앞 쪽으로 돌아가기: 미는 장면은 기준에 없다. 다만 스크린샷3 #29(3쪽) 다음 #31(15초 뒤)이 1쪽이라
 *   앞 쪽으로 돌아가는 길이 있는 것은 확인된다(어떻게 돌아갔는지는 미확인, docs/spec/more.md 9절).
 *   그래서 다음 쪽으로 넘기기를 거울로 뒤집어 같은 곡선으로 둔다. 전에는 3쪽에 가면 돌아올 수 없었다(검수 2026-12-11).
 * 첫 쪽에서 오른쪽으로, 마지막 쪽에서 왼쪽으로 더 밀면 움직이지 않는다(기준에 그 모습이 없다, COMMON 1.1).
 */

/**
 * 놓은 뒤 남은 거리(u)를 1/30초마다 잰 값. video1 2쪽 → 3쪽, 진행 474 에서 660 까지(docs/spec/more.md 6절 표).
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
  /** 이번 끌기로 갈 수 있는 범위: 앞 쪽 .. 다음 쪽(한 번에 한 쪽까지) */
  min: number
  max: number
  /** 가로 끌기로 정해졌는가(정해지기 전에는 칸을 누르는 중일 수 있다) */
  dragging: boolean
}

export function useSwipePager(pageCount: number) {
  const position = useMotionValue(0)
  const [page, setPage] = useState(0)
  const drag = useRef<Drag | null>(null)
  const settling = useRef<ReturnType<typeof animate> | null>(null)
  const lastPage = Math.max(0, pageCount - 1)

  useMotionValueEvent(position, 'change', (value) => setPage(Math.round(value)))

  // 쪽 수가 줄면(편집 모드를 끄며 빈 쪽이 빠짐 등) 남은 마지막 쪽으로 옮긴다
  useEffect(() => {
    if (position.get() > lastPage) {
      settling.current?.stop()
      position.set(lastPage)
    }
  }, [lastPage, position])

  const settleTo = (target: number) => {
    settling.current = animate(position, target, { duration: SETTLE_DURATION, ease: settleEase })
  }

  const onPointerDown = (e: PointerEvent<HTMLElement>) => {
    if (!e.isPrimary || e.button !== 0) return
    // 멈추는 중에 다시 잡으면 그 자리에서 이어서 끈다.
    settling.current?.stop()
    const start = position.get()
    drag.current = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      start,
      // 쪽 사이에서 잡았으면(1.3) 양옆 쪽(1·2)까지, 쪽에 멈춰 있으면(1) 앞뒤 한 쪽(0·2)까지
      min: Math.max(0, Math.ceil(start) - 1),
      max: Math.min(lastPage, Math.floor(start) + 1),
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
    // 이 영역의 폭이 한 쪽의 폭이다. 왼쪽으로 민 거리(−dx)만큼 다음 쪽으로, 오른쪽으로 민 거리만큼 앞 쪽으로 간다.
    const next = d.start - dx / e.currentTarget.clientWidth
    position.set(Math.min(d.max, Math.max(d.min, next)))
  }

  const finish = (e: PointerEvent<HTMLElement>) => {
    const d = drag.current
    if (!d || d.pointerId !== e.pointerId) return
    drag.current = null
    if (!d.dragging && Number.isInteger(position.get())) return
    // 가장 가까운 쪽으로 = 절반을 넘겼으면 그 쪽, 아니면 제자리로.
    // (빠르게 튕기면 넘어가는지는 영상의 두 번 모두 절반을 넘겨서 놓아 알 수 없다.)
    settleTo(Math.round(position.get()))
  }

  return {
    position,
    page: Math.min(page, lastPage),
    bind: { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish },
  }
}
