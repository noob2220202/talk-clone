import { type ReactNode, useLayoutEffect, useState } from 'react'
import { motion, type Transition } from 'motion/react'
import { useTabScroller } from '@/components/chrome/tabScroller'

/*
 * 한 스크롤 안에서 "보기"(친구 ↔ 소식)를 바꿀 때 본문을 가로로 밀어 바꾼다.
 *
 * 기준(video1 19.93초 친구 → 소식, 25.39초 소식 → 친구, docs/spec/feed.md 3절):
 *   - 두 본문이 화면 폭(720) 간격으로 붙어 함께 움직인다. 오른쪽 보기로 가면 왼쪽으로 밀린다.
 *   - 나가는 본문은 스크롤된 자리 그대로 밀려 나가고, 들어오는 본문은 맨 위부터 보인다(25.4초: 소식을 내려 본 상태에서 친구로).
 *   - 머리 영역(상단바·칩)은 그 순간 다시 다 보인다 → TabScreen 이 스크롤 0 에서 머리 영역을 보여 주므로 따로 할 일이 없다.
 *
 * 어떻게: 두 본문은 같은 스크롤 요소(TabScreen 본문) 안에 있다.
 *   1) 보기가 바뀐 것을 그리는 중에 알아채면, 그때(화면이 아직 바뀌기 전)의 스크롤 위치 S 를 적어 둔다.
 *   2) 나가는 본문은 absolute 로 띄워 −S 만큼 올려 그린다 → 화면에서는 제자리에 그대로 있는 것처럼 보인다.
 *   3) 그리기 직전(useLayoutEffect)에 스크롤을 0 으로 → 들어오는 본문은 맨 위부터 보인다.
 *   4) 두 본문의 x 를 함께 움직인다. 다 나간 본문은 지우거나(보통), 숨겨 둔다(keepMounted).
 * 바깥 상자는 overflow-x: clip 이라 옆으로 나간 부분은 그려지지 않는다(clip 은 hidden 과 달리 스크롤 요소를 새로 만들지 않는다).
 *
 * keepMounted: 안 보일 때도 숨긴 채 그려 두는 보기. 친구 본문은 처음 그리고 배치하는 데 시간이 걸려서
 * (개발 서버에서 잰 값: 누른 뒤 약 0.1초 동안 그대로 있다가, 움직이는 중에도 0.1초 넘게 멈춤 — 대부분 처음 하는 배치·글자 모양 계산)
 * 다시 들어올 때마다 새로 그리면 밀려 들어오는 움직임이 끊겨 보인다.
 * 숨기는 법: display: none 으로 숨기면 다시 보일 때 배치를 처음부터 다시 하므로, 높이 0 · 넘침 잘라 냄 · visibility hidden 인
 * 상자에 넣어 배치는 해 둔 채 보이지만 않게 한다(스크롤 길이에도 들어가지 않는다). inert 로 눌리거나 초점을 받지 않게 한다.
 * 그려 둔 본문은 왼쪽(또는 오른쪽) 밖 자리에서 기다리다 그대로 밀려 들어온다.
 */

/** 보기 한 장의 지금 상태: 보임 · 밀려 나가는 중 · 숨김(keepMounted 로 그려 둔 채 안 보임) */
export type ViewPhase = 'shown' | 'leaving' | 'hidden'

/**
 * 상태별 바깥 상자: 보임은 보통 흐름, 나가는 중은 띄움, 숨김은 배치만 해 두고 안 보이게(위 주석).
 * 보임에 flow-root 를 주는 까닭: 본문 맨 위 요소의 위 여백(배너 mt-11)이 상자 밖으로 겹쳐 나가면(margin collapsing)
 * 띄운 상자(나가는 중·숨김, 여백이 안에 남는다)와 보통 흐름 상자의 높이가 11 어긋난다 → 셋 다 여백을 안에 가두게 한다.
 */
const LAYER_CLASS: Record<ViewPhase, string> = {
  shown: 'flow-root',
  leaving: 'absolute inset-x-0 top-0',
  hidden: 'invisible absolute inset-x-0 top-0 h-0 overflow-hidden',
}

type Leaving<V> = {
  view: V
  /** 나가는 본문이 떠날 때의 스크롤 위치(px) */
  offset: number
}

type ViewSliderProps<V extends string> = {
  /** 지금 보여 줄 보기 */
  view: V
  /** 보기의 가로 순서(왼쪽부터). 오른쪽에 있는 보기로 가면 본문이 왼쪽으로 밀린다 */
  order: readonly V[]
  /** 보기 하나의 본문 */
  render: (view: V, phase: ViewPhase) => ReactNode
  /** from → to 로 갈 때의 움직임 */
  transitionFor: (from: V, to: V) => Transition
  /** 안 보일 때도 숨긴 채 그려 둘 보기 */
  keepMounted?: readonly V[]
}

export function ViewSlider<V extends string>({ view, order, render, transitionFor, keepMounted = [] }: ViewSliderProps<V>) {
  const scroller = useTabScroller()
  const [shown, setShown] = useState(view)
  const [leaving, setLeaving] = useState<Leaving<V> | null>(null)

  // 보기가 바뀌었다: 그리는 중에 바로 상태를 고친다(React 의 "이전 props 를 상태에 두는" 방식).
  // 스크롤 위치는 지금 읽어야 한다. 화면(DOM)이 바뀐 뒤에는 내용 높이가 달라져 브라우저가 위치를 줄여 버릴 수 있다.
  if (view !== shown) {
    setShown(view)
    setLeaving({ view: shown, offset: scroller?.scrollTop ?? 0 })
  }

  // 들어오는 본문은 맨 위부터(그리기 전에)
  useLayoutEffect(() => {
    if (leaving && scroller) scrollToTop(scroller)
  }, [leaving, scroller])

  const transition = leaving ? transitionFor(leaving.view, shown) : undefined
  const phaseOf = (v: V): ViewPhase => (v === shown ? 'shown' : v === leaving?.view ? 'leaving' : 'hidden')
  /** 보이는 보기보다 왼쪽에 있는 보기는 왼쪽 밖(−100%), 오른쪽에 있는 보기는 오른쪽 밖(100%)에 있다 */
  const outsideOf = (v: V) => (order.indexOf(v) < order.indexOf(shown) ? '-100%' : '100%')
  const layers = order.filter((v) => v === shown || v === leaving?.view || keepMounted.includes(v))

  return (
    <div className="relative overflow-x-clip">
      {layers.map((v) => {
        const phase = phaseOf(v)
        return (
          // 세로 위치(스크롤 붙잡기)·숨김은 보통 div 로, 가로 움직임은 motion 으로 나눈다.
          // key 가 보기 이름이라 같은 본문이 "들어온 본문 → 나가는 본문 → 숨김" 으로 역할만 바뀌고 새로 그려지지 않는다.
          <div
            key={v}
            className={LAYER_CLASS[phase]}
            style={phase === 'leaving' && leaving ? { transform: `translateY(${-leaving.offset}px)` } : undefined}
            inert={phase === 'hidden'}
          >
            <motion.div
              // 처음 그릴 때만 쓰인다: 막 들어오는 본문은 나가는 본문의 반대쪽 밖에서 시작하고, 그 밖에는 움직임 없이 제자리.
              // 숨겨 두었던 본문은 이미 그려져 있으므로 initial 없이 지금 자리(밖)에서 0 으로 움직인다.
              initial={phase === 'shown' && leaving ? { x: outsideOfFrom(order, v, leaving.view) } : false}
              animate={{ x: phase === 'shown' ? 0 : outsideOf(v) }}
              transition={transition}
              onAnimationComplete={phase === 'leaving' ? () => setLeaving(null) : undefined}
            >
              {render(v, phase)}
            </motion.div>
          </div>
        )
      })}
    </div>
  )
}

/** 들어오는 보기(to)가 나가는 보기(from)보다 오른쪽에 있으면 오른쪽 밖에서, 아니면 왼쪽 밖에서 들어온다 */
function outsideOfFrom<V>(order: readonly V[], to: V, from: V) {
  return order.indexOf(to) > order.indexOf(from) ? '100%' : '-100%'
}

function scrollToTop(element: HTMLElement) {
  element.scrollTop = 0
}
