import { type ReactNode, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router'
import { useRouteStageHold } from '@/app/stageHold'
import { StatusBarScrim } from '@/components/chrome/StatusBarScrim'
import { tabOfPath } from '@/components/chrome/tabNavigation'
import { type ScrollBarMetrics, TabScrollBar, type TabScrollBarHandle } from '@/components/chrome/TabScrollBar'
import { TabOverlayRootContext, TabScrollerContext, TabScrollToContext } from '@/components/chrome/tabScroller'

/*
 * 탭 화면 한 장의 틀: 머리 영역(상단바 + 선택적 아래 줄) + 스크롤되는 본문 + 상태바 밑 그라데이션
 * + 본문 위에 떠 있는 것들(오른쪽 스크롤 막대, overlay 자리).
 *
 * 스크롤에 따라 머리 영역이 숨고 나타나는 동작(근거는 docs/spec/chrome.md 4절):
 *   - 상단바와 칩 줄은 한 덩어리로 함께 움직인다(video1 t018 친구 탭: 칩 줄만 상태바 바로 아래에 보이고 상단바는 위로 밀려 있음).
 *   - 아래로 스크롤하면 스크롤 양만큼(1:1) 위로 밀려 올라가 사라진다(video1 147.5초 부근: 본문 64u 이동, 제목도 64u 이동).
 *   - 위로 스크롤하면 본문이 맨 위가 아니어도 스크롤 양만큼 다시 내려온다(video1 79.7초 부근 채팅 탭: 목록 중간에서 칩 줄이 먼저 보이고 이어서 상단바까지).
 *   - 맨 위(scrollTop 0)에서는 항상 다 보인다. 멈췄을 때 반쯤 걸친 상태를 끝까지 밀어 주는지(스냅)는 영상에 증거가 없어 하지 않는다.
 *   - 다 숨으면 본문이 상태바 밑까지 올라가고, 맨 위에는 흰 그라데이션(StatusBarScrim)만 남는다(video1 t017 친구 탭도 같음).
 * 구현: 머리 영역은 본문 위에 떠 있고(absolute), 본문 맨 위에 그 높이만큼 빈칸을 둔다.
 * 스크롤할 때마다 React 상태를 바꾸면 느려지므로, 숨은 양은 ref 에 두고 transform 을 직접 바꾼다.
 *
 * 스크롤 막대(TabScrollBar, 명세 4.1절)는 원본 목록처럼 "머리 영역 바로 아래에서 시작하는 본문 높이만큼의 목록"을 기준으로 잰다:
 *   내용 길이 = scrollHeight − 머리 영역 높이, 스크롤 양 = scrollTop − 숨은 양, 트랙 위 끝 = 머리 영역 높이 − 숨은 양.
 *
 * 스크롤 기억: 탭 틀 밖 화면(채팅방·검색·QR·연락처 등)으로 갔다가 뒤로(POP) 돌아오면 떠날 때 보이던 줄을 되살린다.
 *   근거: video1 t115(지금 탭을 내려 머리 영역이 숨은 상태) → t116 방 → t119 ← → t120 머리 영역은 다 보이고 그 바로 아래에 t115 의 줄들이
 *   그대로 보인다(SCENES 3.2 "지금 탭(스크롤 위치 유지)"). 두 프레임의 목록을 맞대 보면 t120 의 줄은 t115 보다 251 아래다
 *   = 다시 나타난 머리 영역 높이만큼 밀려 내려온 것(verify-app-nav 가 잼). 그래서 같은 scrollTop 이 아니라
 *   "scrollTop − 그때 숨어 있던 머리 영역 양"으로 되살린다 → 떠날 때 머리 영역 바로 아래(숨었으면 화면 맨 위)에 있던 줄이
 *   돌아온 뒤에도 머리 영역 바로 아래에 온다(같은 scrollTop 이면 그 줄들이 머리 영역 밑에 가려진다).
 *   방에서 나가는 움직임 동안 밑에 보이는 목록도 이미 그 위치다(RouteStage).
 *   - 위치는 history 항목(location.key)마다 적는다. 스크롤할 때마다 지금 항목에 적고, 다시 그려질 때 뒤로 온 것이면 그 항목의 값을 쓴다.
 *   - 하단 탭으로 다른 탭에 가며 이 화면이 지워지면 그 항목의 값을 지운다 → 하단 탭으로 돌아올 때(쌓기든 되돌아가기 navigate(-n)든)는
 *     지금처럼 맨 위부터다(chrome.md 6절, TabLayout 주석).
 *   - 되살린 직후 머리 영역은 다 보이고(t120) 스크롤 막대는 깨우지 않는다(사람이 스크롤한 것이 아니다).
 *   - 목록 내용은 데이터를 읽은 뒤에 그려지므로(useLiveQuery 의 첫 값은 빈 목록) 내용이 그 위치까지 길어질 때까지 프레임마다 다시 해 본다.
 *     그동안 본문(스크롤 요소)은 숨겨 둔다(머리 영역은 보임) → 맨 위 목록이 한 프레임도 보이지 않고, 처음 보일 때 이미 되살린 위치다.
 *     방 나가기는 손을 떼자마자 움직이며 이 화면을 밑에 드러내므로(RouteStage) 숨김으로 막는다. 새 화면을 숨겨 두는 전환(검색 ← 등)은
 *     되살릴 때까지 새 화면을 보이지 않고 기다린다(useRouteStageHold).
 */

/**
 * history 항목(location.key) → 그 항목에서 이 탭 화면을 마지막으로 본 자리(px) = scrollTop − 숨은 머리 영역 양(위 머리 주석).
 * 머리 영역을 다 보이게 한 채 이 scrollTop 으로 옮기면 그때 보이던 줄이 같은 자리에 온다. 앱 세션 동안만 기억한다
 */
const savedScroll = new Map<string, number>()

/** 되살리기를 해 보는 가장 긴 프레임 수(약 1초). 정한 값 — 그 안에 내용이 길어지지 않으면 되살리지 않는다 */
const RESTORE_MAX_FRAMES = 60

/**
 * 처음 내용을 기다리는 가장 긴 프레임 수. 정한 값.
 * 새로 그려진 탭 화면은 데이터를 읽은 뒤(useLiveQuery 의 첫 값은 빈 목록) 목록을 한꺼번에 그린다.
 * 새 화면을 숨겨 두는 전환(QR·연락처 ←, 검색 ←)이 그 전에 이 화면을 보이면 빈 목록이 한 번 보였다가 채워진다.
 * 그래서 본문 높이가 한 번 바뀌고(내용이 그려짐) 한 프레임 그대로일 때까지 보이는 때를 붙잡는다(useRouteStageHold).
 * 빈 계정처럼 내용이 끝내 바뀌지 않으면 이 프레임 수 뒤에 놓는다.
 */
const SETTLE_MAX_FRAMES = 6
type TabScreenProps = {
  /** 상단바(보통 MainAppBar) */
  appBar: ReactNode
  /** 상단바 아래 줄(보통 ChipTabs). 상단바와 함께 숨고 나타난다(subBarPlacement 'header') */
  subBar?: ReactNode
  /**
   * subBar 를 어디에 둘까. 'header'(기본): 머리 영역 안 — 상단바와 함께 숨고 나타난다.
   * 'body': 본문 맨 위 — 본문과 함께 스크롤되고, 머리 영역에는 상단바만 있다.
   * 쇼핑 탭이 'body' 다(video1 144.2초: 맨 위로 되돌아올 때 상단바만 먼저 내려오고 칩 줄은 본문과 함께 온다, docs/spec/shop.md).
   */
  subBarPlacement?: 'header' | 'body'
  /** 본문 */
  children?: ReactNode
  /** 화면 전체 바탕. 기본 bg-surface(흰색) */
  className?: string
  /**
   * 본문 위에 떠 있는 것(목록과 함께 스크롤되지 않음). TabScreen 바탕 상자 기준 absolute 로 놓는다(좌표 = 화면 좌표 u).
   * 본문 깊은 곳에서 그려야 하면 useTabOverlayRoot() 로 같은 자리에 포털한다(tabScroller.ts).
   */
  overlay?: ReactNode
  /** 오른쪽 스크롤 막대를 그린다. 기본 true. 기준 화면에 막대가 없다고 확인된 탭만 false */
  scrollBar?: boolean
}

export function TabScreen({
  appBar,
  subBar,
  subBarPlacement = 'header',
  children,
  className = 'bg-surface',
  overlay,
  scrollBar = true,
}: TabScreenProps) {
  const [scroller, setScroller] = useState<HTMLElement | null>(null)
  const [overlayRoot, setOverlayRoot] = useState<HTMLElement | null>(null)
  const headerRef = useRef<HTMLElement>(null)
  const headerBodyRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<TabScrollBarHandle>(null)
  // 머리 영역이 지금 숨은 양(px). 아래 스크롤 처리에서만 바꾸고, 막대가 잴 때 읽는다.
  const hiddenRef = useRef(0)
  // 머리 영역(상태바 아래 부분)의 실제 높이(px). 본문 맨 위 빈칸의 높이로 쓴다.
  const [headerPx, setHeaderPx] = useState(0)

  // 스크롤 기억(위 머리 주석). 처음 그릴 때 한 번 정한다: 뒤로 돌아왔고 적어 둔 위치가 있으면 그 위치로.
  const location = useLocation()
  const navigationType = useNavigationType()
  const entryKeyRef = useRef(location.key)
  const [restoreTo] = useState(() => (navigationType === 'POP' ? (savedScroll.get(location.key) ?? 0) : 0))
  const [restoring, setRestoring] = useState(restoreTo > 0)
  // 처음 내용이 그려지기를 기다리는 중(SETTLE_MAX_FRAMES 주석)
  const [settling, setSettling] = useState(true)
  useRouteStageHold(restoring || settling)
  // 스크롤 처리(아래 효과)에 "여기서 위치를 옮겼다"고 알리는 함수. 머리 영역을 다 보이게 하고 막대를 깨우지 않게 한다
  const programmaticScrollRef = useRef<((top: number) => void) | null>(null)
  // 머리 영역을 지금 숨은 만큼 두고 본문을 옮기는 함수(useTabScrollTo). 아래 스크롤 처리 효과가 채운다
  const keepHeaderScrollRef = useRef<((top: number) => void) | null>(null)

  useLayoutEffect(() => {
    entryKeyRef.current = location.key
  }, [location.key])

  // 하단 탭으로 다른 탭에 가며 지워질 때(지운 순간의 주소가 탭 주소)는 이 항목의 위치를 잊는다
  useEffect(
    () => () => {
      if (tabOfPath(window.location.pathname)) savedScroll.delete(entryKeyRef.current)
    },
    [],
  )

  useLayoutEffect(() => {
    const body = headerBodyRef.current
    if (!body) return
    const measure = () => setHeaderPx(body.offsetHeight)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(body)
    return () => observer.disconnect()
  }, [])

  useLayoutEffect(() => {
    const header = headerRef.current
    if (!scroller || !header) return
    let hidden = 0
    let last = Math.max(0, scroller.scrollTop)
    const apply = () => {
      header.style.transform = hidden ? `translateY(${-hidden}px)` : ''
      hiddenRef.current = hidden
    }
    const sync = () => {
      const top = Math.max(0, scroller.scrollTop)
      // 상태바 자리의 흰 덮개까지 함께 올라가야 본문이 상태바 밑으로 보인다 → 머리 영역 전체 높이까지 숨긴다.
      const max = Math.min(header.offsetHeight, top)
      hidden = Math.min(max, Math.max(0, hidden + (top - last)))
      last = top
      apply()
    }
    // 코드가 옮긴 위치(되살리기). 그 위치까지의 스크롤 이벤트는 사람이 한 것이 아니다
    let quietUntil: number | null = null
    programmaticScrollRef.current = (top) => {
      last = top
      hidden = 0
      quietUntil = top
      apply()
    }
    // 코드가 옮기되 머리 영역은 그대로(useTabScrollTo). 옮긴 자리를 "지난 위치"로 적어 두면 다음 스크롤 이벤트의 변화량이 0 이라
    // 숨은 양이 바뀌지 않는다(옮긴 자리가 숨은 양보다 위면 sync 가 그 자리만큼으로 줄인다). 막대는 깨운다(사람이 끈 것과 같게)
    keepHeaderScrollRef.current = (top) => {
      scroller.scrollTop = top
      last = Math.max(0, scroller.scrollTop)
    }
    const onScroll = () => {
      sync()
      savedScroll.set(entryKeyRef.current, Math.max(0, scroller.scrollTop - hidden))
      if (quietUntil !== null && Math.abs(scroller.scrollTop - quietUntil) < 1) {
        quietUntil = null
        return
      }
      quietUntil = null
      barRef.current?.awaken()
    }
    sync()
    scroller.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      scroller.removeEventListener('scroll', onScroll)
      programmaticScrollRef.current = null
      keepHeaderScrollRef.current = null
    }
  }, [scroller, headerPx])

  // 처음 내용 기다리기: 본문 높이가 바뀐 뒤 한 프레임 그대로면(또는 SETTLE_MAX_FRAMES 가 지나면) 끝
  useLayoutEffect(() => {
    if (!scroller || !settling) return
    let frame = 0
    let frames = 0
    let changed = false
    let height = scroller.scrollHeight
    const check = () => {
      frames++
      const now = scroller.scrollHeight
      const stable = now === height
      if (!stable) changed = true
      height = now
      if ((changed && stable) || frames >= SETTLE_MAX_FRAMES) setSettling(false)
      else frame = requestAnimationFrame(check)
    }
    frame = requestAnimationFrame(check)
    return () => cancelAnimationFrame(frame)
  }, [scroller, settling])

  // 되살리기: 내용이 그 위치까지 길어지면 옮긴다. 사람이 먼저 만지면(누름·휠) 그만둔다.
  // 그동안 본문을 숨긴다(위 머리 주석). React 상태가 아니라 style 을 바로 바꾸는 까닭: 옮긴 그 프레임에 바로 보이게(상태로 하면 한 번 더 그린 뒤에 보인다)
  useLayoutEffect(() => {
    if (!scroller || !restoring) return
    let frame = 0
    let tries = 0
    const showBody = (shown: boolean) => {
      if (shown) scroller.style.removeProperty('visibility')
      else scroller.style.setProperty('visibility', 'hidden')
    }
    showBody(false)
    const stop = () => {
      cancelAnimationFrame(frame)
      showBody(true)
      setRestoring(false)
    }
    const attempt = () => {
      if (scroller.scrollHeight - scroller.clientHeight >= restoreTo) {
        programmaticScrollRef.current?.(restoreTo)
        scroller.scrollTop = restoreTo
        stop()
        return
      }
      if (++tries > RESTORE_MAX_FRAMES) stop()
      else frame = requestAnimationFrame(attempt)
    }
    attempt()
    scroller.addEventListener('pointerdown', stop)
    scroller.addEventListener('wheel', stop, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      showBody(true)
      scroller.removeEventListener('pointerdown', stop)
      scroller.removeEventListener('wheel', stop)
    }
  }, [scroller, restoring, restoreTo])

  const scrollTabTo = useCallback(
    (target: HTMLElement, top: number) => {
      const keep = keepHeaderScrollRef.current
      if (target === scroller && keep) keep(top)
      else target.scrollTop = top
    },
    [scroller],
  )

  const measureBar = useCallback((): ScrollBarMetrics | null => {
    const header = headerRef.current
    if (!scroller || !header) return null
    const headerH = header.offsetHeight
    const hidden = hiddenRef.current
    return {
      range: scroller.scrollHeight - headerH,
      extent: scroller.clientHeight,
      offset: Math.max(0, scroller.scrollTop) - hidden,
      trackTop: headerH - hidden,
      trackLength: scroller.clientHeight,
    }
  }, [scroller])

  return (
    <TabScrollerContext value={scroller}>
      <TabOverlayRootContext value={overlayRoot}>
        <TabScrollToContext value={scrollTabTo}>
          <div className={`relative h-full overflow-hidden ${className}`}>
            <div
              ref={setScroller}
              data-scroll-root
              className="h-full overflow-y-auto overscroll-none"
              style={{ paddingTop: `calc(var(--inset-top) + ${headerPx}px)` }}
            >
              {subBarPlacement === 'body' && subBar}
              {children}
            </div>
            {/* 상태바 자리까지 흰 바탕으로 덮어, 머리 영역이 보일 때 그 위로 본문이 비치지 않게 한다. */}
            <header
              ref={headerRef}
              className="absolute inset-x-0 top-0 z-10 bg-surface will-change-transform"
              style={{ paddingTop: 'var(--inset-top)' }}
            >
              <div ref={headerBodyRef}>
                {appBar}
                {subBarPlacement === 'header' && subBar}
              </div>
            </header>
            <StatusBarScrim />
            {scrollBar && <TabScrollBar ref={barRef} measure={measureBar} />}
            {overlay}
            {/* useTabOverlayRoot() 의 포털 자리. 상자를 만들지 않아(contents) 안의 absolute 는 바탕 상자를 기준으로 놓인다. */}
            <div ref={setOverlayRoot} data-tab-overlay className="contents" />
          </div>
        </TabScrollToContext>
      </TabOverlayRootContext>
    </TabScrollerContext>
  )
}
