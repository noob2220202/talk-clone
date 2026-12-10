import { type CSSProperties, type ReactNode, useCallback, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType, useOutlet } from 'react-router'
import { RouteStageHoldContext } from '@/app/stageHold'
import { type LayerMotion, motionOf, type RouteMotion, type Track, trackDuration } from '@/app/routeTransitions'
import { getUnitPx } from '@/app/unit'

/*
 * AppFrame 의 <Outlet /> 대신 쓰는 화면 자리. 주소가 바뀌면 앞 화면을 잠깐 붙잡아 두고, 앞·새 화면을 움직인 뒤 앞 화면을 지운다.
 * 어떤 길에 어떤 움직임인지와 그 값(근거 포함)은 routeTransitions.ts. 표에 없는 주소 바뀜은 바로 바뀐다.
 * 시스템 뒤로(popstate)·replace 도 주소가 바뀌는 것이므로 같은 길로 움직인다.
 *
 * 층: 새 화면 · [검은 막] · 앞 화면 · 누름 막이. 쌓이는 차례는 움직임이 정한다(enteringOnTop — 올라오기·옅어지기·서랍 열기는 새 화면이 위).
 *   - 화면 한 장은 늘 `absolute inset-0` 상자 하나에 든다. 움직이지 않을 때는 transform·z-index 가 없어 겹침 맥락을 만들지 않으므로,
 *     안쪽 화면의 겹침 순서(하단 탭 z-30 등)와 화소는 상자가 없을 때와 같다. 움직이는 동안에만 z-index 와 transform·opacity 가 붙는다.
 *     움직이는 동안 두 화면 상자에 z-index 를 주는 까닭: 안쪽의 z-30 하단 탭이 상자 밖 겹침 맥락으로 새어 나와 위에 놓인 화면 위로 그려지지 않게.
 *   - 앞 화면은 같은 key 의 상자를 그대로 둔 채 마지막으로 그려진 내용(커밋된 outlet)을 계속 그린다 → 새로 그려지지 않아
 *     스크롤 위치·읽어 온 데이터가 그대로다. 새 화면은 새 key 의 상자에 새로 그려진다(전에도 다른 경로로 가면 새로 그려졌다).
 *     새 상자는 앞에 끼워 넣고 앞 상자는 옮기지 않는다(옮기면 DOM 이 떨어졌다 붙어 스크롤 위치가 0 이 된다). 위아래는 z-index 로 정한다.
 *   - 앞 화면은 inert(눌리지 않고 초점을 받지 않음), 맨 위의 빈 막이는 움직이는 동안 누름을 받아 버린다(정한 것):
 *     빠르게 ← 를 두 번 누르면 두 번째가 들어오는 화면의 같은 자리(채팅 탭 제목 등)에 닿지 않게.
 *   - 아래로 밀기 동안 새 화면은 visibility: hidden(그려 두되 안 보임) → 밀려서 드러난 윗부분은 .app-frame 의 흰 바탕이다(기준과 같음).
 *     다 밀린 뒤 새 화면이 보이는 그 커밋에서 "자리 잡기"(settle — 11 위에서 내려옴)를 시작한다.
 * 움직임: 주소가 바뀐 커밋에서(그리기 전) 곧바로 Web Animations(element.animate)로 시작한다. 그래서 손을 뗀 뒤 첫 그림부터 움직인다.
 *   왜 rAF 로 style 을 바꾸지 않나: 들어오는 탭 화면은 새로 그려지며 데이터를 읽고 목록을 한꺼번에 그리느라 주 스레드가 0.1초 남짓 멈춘다
 *   (배포 빌드 2026-12-10 잰 값). rAF 로 움직이면 그동안 움직임이 멈췄다가 건너뛴다. transform·opacity 의 Web Animations 는
 *   브라우저의 합성 단계에서 돌아 주 스레드가 멈춰도 이어진다. 전에는 이 멈춤을 피하려고 들어오는 화면이 준비될 때까지 시작을 미뤘는데
 *   (stageHold.ts), 그 탓에 손을 뗀 뒤 0.1~0.2초 동안 아무것도 움직이지 않았다(기준은 약 0.03~0.04초 — app.md 요청 1).
 *   움직이는 값은 JSX 의 style 에 두지 않는다(React 가 다시 그려도 건드리지 않게). 값은 routeTransitions.ts 의 시간표를 키프레임으로 그대로 옮긴다
 *   (프레임 사이는 직선 — 표가 60Hz 프레임마다 잰 값이라 곡선을 따로 두지 않는다).
 * 들어오는 화면이 붙잡으면(stageHold.ts useRouteStageHold): 새 화면을 숨겨 두는 움직임(아래로 밀기)은 움직임이 끝난 자리에서
 *   놓을 때까지(길어야 MAX_HOLD_MS) 기다렸다가 새 화면을 보인다 → 처음 보일 때 이미 데이터와 되살린 스크롤 위치가 있다.
 *   밑 화면이 처음부터 보이는 움직임(방 나가기 등)은 기다리지 않는다. 그 화면이 되살리는 동안 본문을 숨겨 두는 것은 TabScreen 이 한다.
 * 앞 화면이 아무것도 그리지 않았으면(없는 방·보던 중 지워진 방 — RoomPage 가 null 을 그리고 떠난다) 움직이지 않고 바로 바꾼다.
 *   빈 껍데기가 밀려 나가면 검은 막과 밀린 밑 화면만 보이기 때문이다.
 * 움직이는 중에 주소가 또 바뀌면: 움직임이 없는 바뀜이면 지금 화면만 바뀌고 움직임은 이어진다(연락처 → /chats(replace) → /chat/:id),
 *   움직임이 있는 바뀜이면 앞의 앞 화면을 바로 지우고(그 움직임은 걷음) 새 움직임을 시작한다.
 */

type Leaving = { key: number; element: ReactNode; motion: RouteMotion }
type Stage = {
  liveKey: number
  path: string
  element: ReactNode
  leaving: Leaving | null
}

/** 숨겨 둔 새 화면이 준비될 때까지 기다리는 가장 긴 시간(ms, 주소가 바뀐 때부터). 정한 값 — 넘으면 준비와 상관없이 보인다 */
const MAX_HOLD_MS = 300

/** 시간표 하나를 Web Animations 로 그린다(키프레임 = 표의 점, 사이 직선, 끝 값에 머묾) */
function play(el: Element, track: Track, toFrame: (v: number) => Keyframe, fill: FillMode = 'forwards'): Animation {
  const duration = trackDuration(track)
  const keyframes = track.map(([ms, v]) => ({ ...toFrame(v), offset: duration > 0 ? ms / duration : 1 }))
  return el.animate(keyframes, { duration: Math.max(duration, 1), easing: 'linear', fill })
}

/** 한 층의 x·y·불투명도 시간표를 그린다 */
function playLayer(el: Element | null, layer: LayerMotion | undefined, unit: number, out: Animation[]) {
  if (!el || !layer) return
  if (layer.x) out.push(play(el, layer.x, (v) => ({ transform: `translateX(${v * unit}px)` })))
  if (layer.y) out.push(play(el, layer.y, (v) => ({ transform: `translateY(${v * unit}px)` })))
  if (layer.opacity) out.push(play(el, layer.opacity, (v) => ({ opacity: v })))
}

export function RouteStage() {
  const location = useLocation()
  const action = useNavigationType()
  const outlet = useOutlet()
  const [stage, setStage] = useState<Stage>(() => ({
    liveKey: 0,
    path: location.pathname,
    element: outlet,
    leaving: null,
  }))

  // 그리는 중에 상태를 고친다(React 의 "이전 렌더의 값을 상태에 두는" 방식 — OverlayOutlet 의 useVisitKey 와 같음).
  // stage.element 는 지난번에 그린 지금 화면(outlet)이다. 경로가 바뀌면 그것을 앞 화면으로 붙잡는다.
  // (상태에 두는 까닭: 그리다 버려진 렌더의 값은 남지 않으므로 늘 "화면에 실제로 그려진 것"이 된다)
  let view = stage
  if (stage.path !== location.pathname) {
    const motion = motionOf(stage.path, location.pathname, action)
    view = motion
      ? {
          liveKey: stage.liveKey + 1,
          path: location.pathname,
          element: outlet,
          leaving: { key: stage.liveKey, element: stage.element, motion },
        }
      : { ...stage, path: location.pathname, element: outlet }
    setStage(view)
  } else if (stage.element !== outlet) {
    view = { ...stage, element: outlet }
    setStage(view)
  }

  const liveRef = useRef<HTMLDivElement>(null)
  const leavingRef = useRef<HTMLDivElement>(null)
  const dimRef = useRef<HTMLDivElement>(null)
  const holds = useRef(new Set<object>())
  /** 다 밀린 뒤 새 화면이 보일 때 시작할 자리 잡기(아래로 밀기) */
  const pendingSettle = useRef<Track | null>(null)
  /** 지금 돌고 있는 자리 잡기. 새 움직임이 시작되면 걷는다 */
  const settling = useRef<Animation | null>(null)
  const hold = useCallback(() => {
    const token = {}
    holds.current.add(token)
    return () => {
      holds.current.delete(token)
    }
  }, [])

  const leaving = view.leaving
  useLayoutEffect(() => {
    if (!leaving) {
      // 숨겨 두었던 새 화면이 지금 커밋에서 보인다 → 그리기 전에 자리 잡기를 시작해 첫 그림부터 11 위에 있게 한다
      const settle = pendingSettle.current
      pendingSettle.current = null
      if (settle && liveRef.current) {
        settling.current = play(liveRef.current, settle, (v) => ({ transform: `translateY(${v * getUnitPx()}px)` }), 'none')
      }
      return
    }
    settling.current?.cancel()
    settling.current = null
    pendingSettle.current = null
    const live = liveRef.current
    const out = leavingRef.current
    const dim = dimRef.current
    const { motion } = leaving
    const finish = () => setStage((s) => (s.leaving === leaving ? { ...s, leaving: null } : s))
    // 빈 껍데기(위 머리 주석)는 움직이지 않는다. 그리기 전이라 한 프레임도 보이지 않는다
    if (!out || out.childElementCount === 0) {
      finish()
      return
    }
    // u → px. 화면 폭을 바꾸는 일은 움직이는 0.4초 안에 없다고 본다
    const unit = getUnitPx()
    const animations: Animation[] = []
    playLayer(out, motion.leaving, unit, animations)
    playLayer(live, motion.entering, unit, animations)
    if (dim && motion.dim) animations.push(play(dim, motion.dim, (v) => ({ opacity: v })))
    const t0 = performance.now()
    let frame = requestAnimationFrame(function tick(now) {
      const moving = animations.some((a) => a.playState !== 'finished')
      const held = motion.hidesEntering && holds.current.size > 0 && now - t0 < MAX_HOLD_MS
      if (moving || held) {
        frame = requestAnimationFrame(tick)
        return
      }
      if (motion.settle) pendingSettle.current = motion.settle
      finish()
    })
    return () => {
      cancelAnimationFrame(frame)
      // 앞 화면이 지워지는 그 커밋에서(그리기 전) 움직임을 걷는다 → 지금 화면이 제자리로
      for (const a of animations) a.cancel()
    }
  }, [leaving])

  const motion = leaving?.motion
  // 움직이는 동안만 쌓는 차례를 준다(머리 주석). 아래로 밀기 동안 새 화면은 숨긴다
  const liveStyle: CSSProperties | undefined = motion
    ? { zIndex: motion.enteringOnTop ? 2 : 0, visibility: motion.hidesEntering ? 'hidden' : undefined }
    : undefined
  // key 가 같은 상자는 같은 화면이다. 한 배열에 두어야 React 가 key 로 짝을 찾는다(층을 따로 묶으면 새로 그려진다).
  const layers: ReactNode[] = [
    <div key={`screen-${view.liveKey}`} ref={liveRef} className="absolute inset-0" style={liveStyle}>
      <RouteStageHoldContext value={hold}>{outlet}</RouteStageHoldContext>
    </div>,
  ]
  if (leaving && motion) {
    if (motion.dim) {
      layers.push(<div key={`dim-${leaving.key}`} ref={dimRef} className="absolute inset-0 bg-black" style={{ zIndex: 1 }} />)
    }
    layers.push(
      <div key={`screen-${leaving.key}`} ref={leavingRef} className="absolute inset-0" style={{ zIndex: motion.enteringOnTop ? 0 : 2 }} inert>
        <RouteStageHoldContext value={null}>{leaving.element}</RouteStageHoldContext>
      </div>,
      <div key={`shield-${leaving.key}`} className="absolute inset-0" style={{ zIndex: 3 }} data-route-shield />,
    )
  }
  return layers
}
