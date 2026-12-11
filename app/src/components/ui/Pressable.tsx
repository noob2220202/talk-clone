import { useEffect, useRef, useState, type ButtonHTMLAttributes, type PointerEvent, type ReactNode } from 'react'
import { AnimatePresence, motion, type Easing } from 'motion/react'
import { getUnitPx } from '@/app/unit'
import { PRESS, RECT_RIPPLE } from '@/components/overlay/motion'
import { u } from '@/lib/u'

/*
 * 누르는 동안 배경에 옅은 회색이 깔리는 버튼. 기준 영상에서 두 가지가 보인다.
 *
 * - circle: 아이콘 버튼 뒤의 회색 원(video1 @102.8~103.2 상단바 새 채팅, t106 톱니, @38.0 연락처 화면 ←).
 *   지름 76(가로 550.5..626.5), 흰 바탕 위에서 #e2e2e2 → 검정 11.5%.
 *   눌린 뒤 4프레임(65ms) 동안 원이 지름 48 → 76 으로 커지며 진해지고(윗변 80 → 66, 반지름 24 → 38), 떼면 70ms 동안 옅어진다.
 * - rect: 대화상자 버튼(video1 t118 "취소", t122 "확인"). 버튼 칸 전체(117 x 88), 모서리 각짐,
 *   흰 바탕 #fdfef9 → #f4f5f0 (검정 약 4%). 나타나고 사라지는 시간은 못 쟀다 → circle 과 같은 시간을 쓴다(미확인).
 *
 * 지름·색·시간·움직임은 props 로 바꿀 수 있다. 기본값은 위의 값이고, props 를 주지 않으면 지금까지와 똑같이 움직인다.
 * 아이콘 버튼(상단바 아이콘·머리줄 ←)은 원래 프레임을 더 자세히 잰 값이 따로 있다 — 누른 자리에서 시작해 가운데로 옮겨 가며 커지고,
 * 짧게 눌러도 다 커진 뒤에 옅어진다. 그 값은 overlay/motion.ts 의 ICON_PRESS(근거: docs/spec/chrome.md 2절 "누를 때 회색 원")이고,
 * 쓰는 쪽이 circleFrom="pointer", circleGrowDuration·circleGrowEase, pressInDuration, pressMinDuration, pressOutDuration 으로 넘긴다
 * (SubAppBar 의 ←, chrome 의 MainAppBar).
 * 누른 자리가 가운데에서 (다 커진 반지름 − 처음 반지름)보다 멀면 그 둘레까지만 어긋나게 시작한다 → 처음 원이 다 커진 원 밖으로 나가지 않는다.
 *   기준: 연락처 ←(video1 38.050~38.224)·상단바 새 채팅(102.827~102.974) 모두 처음 원이 다 커진 원에 안쪽으로 닿아, 닿은 쪽 끝이 처음부터 제자리였다.
 *   안드로이드 RippleForeground 의 clampStartingPosition 도 같은 규칙이다(AOSP 원본 확인, docs/spec/ui.md 3.6).
 * rect 도 rectFrom="pointer" 이면 칸 전체가 한꺼번에 옅게 나타나는 대신 누른 자리에서 원이 커지며 칸을 채운다(칸 밖은 잘림).
 *   원은 칸 반대각선 × 0.45 크기로 누른 자리에서 시작해, 가운데로 옮겨 가며 반대각선까지 커진다(0.18초 cubic-bezier(0.4, 0, 0.2, 1)).
 *   근거: video3 k015 친구 탭 내 프로필 줄(값과 잰 방법은 overlay/motion.ts 의 RECT_RIPPLE). 채팅 목록 줄(k025)은 퍼짐이 안 보여 기본은 그대로 둔다.
 *   진해지는 시간(pressInDuration)·색(pressColor)·옅어짐은 rect 와 같고, 커지는 시간·곡선은 circleGrowDuration·circleGrowEase 로 바꿀 수 있다.
 */

const CIRCLE_ALPHA = 0.115
const RECT_ALPHA = 0.04
/** 눌린 직후 원의 크기 비율(윗변 80 → 66: 반지름 24 → 38) */
const CIRCLE_START_SCALE = 24 / 38

type PressableProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  shape: 'circle' | 'rect'
  /** circle 의 다 커진 지름(u). 기본 76 */
  circleSize?: number
  /** 눌림 표시의 색(CSS 색 값). 기본: circle rgba(0,0,0,0.115), rect rgba(0,0,0,0.04) */
  pressColor?: string
  /** 눌림 표시가 다 진해지기까지의 시간(초, 직선). 기본 PRESS.inDuration(0.065) */
  pressInDuration?: number
  /** 손을 뗀 뒤(또는 pressMinDuration 이 지난 뒤) 눌림 표시가 사라지는 시간(초). 기본 PRESS.outDuration(0.07) */
  pressOutDuration?: number
  /** 사라질 때의 곡선(motion 의 ease: 'linear' · 'easeOut' · [x1, y1, x2, y2] 등). 기본 'linear' */
  pressOutEase?: Easing
  /**
   * 누른 때부터 눌림 표시가 적어도 이만큼(초)은 남아 있다가 옅어진다. 그보다 먼저 떼면 이 시간이 지난 뒤 옅어지기 시작한다.
   * 짧게 눌러도 원이 다 커진 뒤에 옅어지게 하려면 circleGrowDuration 이상을 준다. 기본 0(뗀 순간 옅어짐)
   */
  pressMinDuration?: number
  /** circle 이 처음 나타나는 자리. 'center' = 버튼 가운데(기본), 'pointer' = 누른 자리에서 시작해 가운데로 옮겨 가며 커짐 */
  circleFrom?: 'center' | 'pointer'
  /** 누른 순간의 circle 지름(u). 기본 circleSize × 24/38 */
  circleStartSize?: number
  /** circle 이 다 커지기까지(pointer 면 가운데로 옮겨 가기까지)의 시간(초). 기본 pressInDuration */
  circleGrowDuration?: number
  /** 커지는(옮겨 가는) 곡선. 기본 'linear'(rect 의 rectFrom="pointer" 는 RECT_RIPPLE.growEase) */
  circleGrowEase?: Easing
  /** rect 눌림이 나타나는 방식. 'fill' = 칸 전체가 옅게 나타남(기본), 'pointer' = 누른 자리에서 커지는 원이 칸을 채움(머리 주석) */
  rectFrom?: 'fill' | 'pointer'
  children: ReactNode
}

/** 지금 보이는 눌림. 누를 때마다 id 가 바뀐다. dx·dy 는 누른 자리 − 버튼 가운데(px), reach 는 rect 물결의 다 커진 반지름(u, 칸 반대각선) */
type Press = { id: number; dx: number; dy: number; reach: number }

export function Pressable({
  shape,
  circleSize = 76,
  pressColor,
  pressInDuration = PRESS.inDuration,
  pressOutDuration = PRESS.outDuration,
  pressOutEase = 'linear',
  pressMinDuration = 0,
  circleFrom = 'center',
  circleStartSize,
  circleGrowDuration,
  circleGrowEase,
  rectFrom = 'fill',
  children,
  className = '',
  onPointerDown,
  onPointerUp,
  onPointerLeave,
  onPointerCancel,
  ...rest
}: PressableProps) {
  const [press, setPress] = useState<Press | null>(null)
  // 눌림이 끝나는 조건: 손을 뗌 + 최소 시간이 지남. 둘 중 늦은 쪽에서 눌림 표시를 걷는다.
  const gate = useRef<{ seq: number; active: boolean; released: boolean; minReached: boolean; timer?: ReturnType<typeof setTimeout> }>({
    seq: 0,
    active: false,
    released: false,
    minReached: true,
  })
  useEffect(() => () => clearTimeout(gate.current.timer), [])

  const startSize = circleStartSize ?? circleSize * CIRCLE_START_SCALE
  const finish = () => {
    gate.current.active = false
    setPress(null)
  }
  const begin = (e: PointerEvent<HTMLButtonElement>) => {
    const g = gate.current
    clearTimeout(g.timer)
    let dx = 0
    let dy = 0
    let reach = 0
    const ripple = shape === 'rect' && rectFrom === 'pointer'
    if (circleFrom === 'pointer' || ripple) {
      const r = e.currentTarget.getBoundingClientRect()
      dx = e.clientX - (r.left + r.width / 2)
      dy = e.clientY - (r.top + r.height / 2)
      reach = Math.hypot(r.width, r.height) / 2 / getUnitPx()
      // 처음 원이 다 커진 원 안에 들도록 어긋남을 줄인다(머리 주석). rect 물결은 반지름 reach 의 원이 다 커진 원이다
      const room = (ripple ? reach * (1 - RECT_RIPPLE.startScale) : Math.max(0, (circleSize - startSize) / 2)) * getUnitPx()
      const dist = Math.hypot(dx, dy)
      if (dist > room) {
        dx *= room / dist
        dy *= room / dist
      }
    }
    g.active = true
    g.released = false
    g.minReached = pressMinDuration <= 0
    if (!g.minReached) {
      g.timer = setTimeout(() => {
        g.minReached = true
        if (g.released) finish()
      }, pressMinDuration * 1000)
    }
    setPress({ id: ++g.seq, dx, dy, reach })
  }
  const end = () => {
    const g = gate.current
    if (!g.active) return
    g.released = true
    if (g.minReached) finish()
  }

  // 눌림 표시의 기준 상자가 되도록 위치 지정이 필요하다. 이미 absolute 등을 받았으면 relative 를 덧붙이지 않는다(둘이 겹치면 CSS 순서로 relative 가 이긴다)
  const position = /\b(absolute|fixed|sticky)\b/.test(className) ? '' : 'relative '
  const exit = { opacity: 0, transition: { duration: pressOutDuration, ease: pressOutEase } }
  return (
    <button
      type="button"
      {...rest}
      className={`${position}${className}`}
      onPointerDown={(e) => {
        begin(e)
        onPointerDown?.(e)
      }}
      onPointerUp={(e) => {
        end()
        onPointerUp?.(e)
      }}
      onPointerLeave={(e) => {
        end()
        onPointerLeave?.(e)
      }}
      onPointerCancel={(e) => {
        end()
        onPointerCancel?.(e)
      }}
    >
      <AnimatePresence>
        {press &&
          (shape === 'circle' ? (
            <motion.span
              // 가운데에서 시작하는 기본 동작은 다시 눌러도 같은 원을 이어 쓴다(지금까지와 같음). 누른 자리에서 시작하면 누를 때마다 새 원
              key={circleFrom === 'pointer' ? `press-${press.id}` : 'press'}
              aria-hidden
              className="pointer-events-none absolute top-1/2 left-1/2 rounded-full"
              style={{
                width: u(circleSize),
                height: u(circleSize),
                marginLeft: u(-circleSize / 2),
                marginTop: u(-circleSize / 2),
                backgroundColor: pressColor ?? `rgba(0,0,0,${CIRCLE_ALPHA})`,
              }}
              initial={{ opacity: 0, scale: startSize / circleSize, x: press.dx, y: press.dy }}
              animate={{
                opacity: 1,
                scale: 1,
                x: 0,
                y: 0,
                transition: {
                  duration: circleGrowDuration ?? pressInDuration,
                  ease: circleGrowEase ?? 'linear',
                  opacity: { duration: pressInDuration, ease: 'linear' },
                },
              }}
              exit={exit}
            />
          ) : rectFrom === 'pointer' ? (
            // 칸 모양으로 자르는 겉층이 진해지고 옅어지며, 안의 원이 누른 자리에서 가운데로 옮겨 가며 커진다. 누를 때마다 새 원
            <motion.span
              key={`press-${press.id}`}
              aria-hidden
              className="pointer-events-none absolute inset-0 overflow-hidden"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: pressInDuration, ease: 'linear' } }}
              exit={exit}
            >
              <motion.span
                className="absolute top-1/2 left-1/2 rounded-full"
                style={{
                  width: u(press.reach * 2),
                  height: u(press.reach * 2),
                  marginLeft: u(-press.reach),
                  marginTop: u(-press.reach),
                  backgroundColor: pressColor ?? `rgba(0,0,0,${RECT_ALPHA})`,
                }}
                initial={{ scale: RECT_RIPPLE.startScale, x: press.dx, y: press.dy }}
                animate={{
                  scale: 1,
                  x: 0,
                  y: 0,
                  transition: { duration: circleGrowDuration ?? RECT_RIPPLE.growDuration, ease: circleGrowEase ?? RECT_RIPPLE.growEase },
                }}
              />
            </motion.span>
          ) : (
            <motion.span
              key="press"
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{ backgroundColor: pressColor ?? `rgba(0,0,0,${RECT_ALPHA})` }}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { duration: pressInDuration, ease: 'linear' } }}
              exit={exit}
            />
          ))}
      </AnimatePresence>
      <span className="relative">{children}</span>
    </button>
  )
}
