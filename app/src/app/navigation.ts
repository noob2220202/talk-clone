import { useCallback } from 'react'
import { createPath, resolvePath, useNavigate, type NavigateOptions, type To } from 'react-router'

/*
 * 화면 사이를 오가는 공용 훅 두 개(쓰는 법: docs/api/app.md).
 *
 *   useGoBack(fallback)  화면 안 ← : 앱 안에 앞 항목이 있으면 한 칸 뒤로, 없으면 fallback 주소로 바꿔 연다.
 *   useNavigateOnce()     같은 곳으로 가는 이동이 겹쳐도 기록이 한 칸만 쌓이는 navigate.
 *
 * 둘 다 주소를 구독하지 않는다(useLocation 을 쓰지 않음). 주소로 여는 시트(OverlayOutlet 안의 화면)는 주소가 바뀔 때
 * 다시 그려지면 닫힘 움직임이 사라지므로(OverlayOutlet.tsx 머리 주석) 그 안에서 써도 되게 하려는 것이다.
 * 그래서 "지금 주소"는 누르는 그 순간의 window.location·window.history.state 에서 읽는다.
 */

/**
 * 지금 history 항목 앞에 이 앱의 항목이 있는가.
 *
 * React Router 가 history.state 에 적어 두는 순번 idx 로 안다.
 * 근거: app/node_modules/react-router/dist/development/lib/router/history.js 의 getUrlBasedHistory —
 *   앱을 처음 연 항목이 idx 0(없으면 replaceState 로 0 을 적음), push 하면 +1, replace 는 그대로.
 * location.key === 'default' 로 가르면 안 되는 까닭: 첫 항목을 replace 한 화면(시트 → QR 스캔 등)은 key 가 새로 생겨
 *   'default' 가 아니지만 앞 항목은 여전히 없다. 그때 navigate(-1) 은 앱 밖(빈 페이지)으로 나간다.
 */
export function hasPreviousEntry(): boolean {
  const state: unknown = window.history.state
  const idx = typeof state === 'object' && state !== null && 'idx' in state ? Number(state.idx) : 0
  return idx > 0
}

/*
 * 겹친 뒤로 막기: 한 번 뒤로를 시작한 뒤 이 시간 안의 두 번째 요청은 버린다(정한 값).
 * ← 를 빠르게 두 번 누르면 두 번째 누름이 아직 사라지지 않은 앞 화면에 닿아 두 칸 뒤로 간다.
 * 뒤로 가는 화면 전환(routeTransitions.ts — 방 나가기 0.17초, 아래로 밀기 0.12초 + 자리 잡기 0.13초, 송금에서 뒤로 0.18초, 서랍 닫기 0.3초)
 * + 다시 그리기 몇 프레임을 덮는 값이다.
 * 이 시간 안에 사람이 돌아간 화면의 ← 를 일부러 또 누를 일은 드물다(돌아간 곳에 ← 가 있어도 — 프로필 편집 → 내 프로필, 서랍 → 방 — 0.4초 뒤에는 눌린다).
 */
const BACK_GUARD_MS = 400
let lastBackAt = Number.NEGATIVE_INFINITY

/**
 * 화면 안 ← 버튼이 할 일. 앱 안에서 온 곳으로 돌아가고(navigate(-1) = 시스템 뒤로 가기와 같음),
 * 주소로 바로 들어와 앞 항목이 없으면 fallback 주소로 바꿔 연다(replace — 뒤로 기록에 남지 않게).
 *
 *   const goBack = useGoBack('/friends')
 *   <SubAppBar onBack={goBack} … />
 */
export function useGoBack(fallback: To): () => void {
  const navigate = useNavigate()
  return useCallback(() => {
    // 시각은 실제로 흐른 시간이어야 한다(앱 시계 now() 는 멈춰 둘 수 있다) → performance.now()
    const at = performance.now()
    if (at - lastBackAt < BACK_GUARD_MS) return
    lastBackAt = at
    if (hasPreviousEntry()) void navigate(-1)
    else void navigate(fallback, { replace: true })
  }, [navigate, fallback])
}

/*
 * 겹친 이동 막기. 이동을 시작한 곳(목표 주소)을 기억해 두었다가, 끝나기 전에 같은 곳으로 또 오면 버린다.
 * 이동이 "끝났다"는 것은 navigate 가 돌려준 Promise 로 안다(데이터 라우터의 navigate 는 Promise 를 준다 —
 * node_modules/react-router/dist/development/lib/hooks.d.ts NavigateFunction). Promise 가 오지 않는 경우를 위해 시간으로도 푼다.
 */
const PENDING_LIMIT_MS = 1500
let pending: { target: string; at: number } | null = null

/**
 * 주소 글자를 비교할 수 있는 한 가지 꼴로 바꾼다.
 * 왜: 브라우저 주소(window.location)는 한글·빈칸을 %로 바꿔 둔 꼴('/chat/%ED%95%9C')인데, 화면이 넘기는 to 는 보통 바꾸지 않은 꼴
 * ('/chat/한')이다. 그대로 비교하면 같은 곳인데 다르다고 보아 기록이 두 칸 쌓인다.
 * 그래서 양쪽을 URL 로 한 번 풀어(바꾸지 않은 글자를 %꼴로) 다시 decodeURI 로 되돌린다(%ed·%ED 처럼 대소문자만 다른 것도 같아진다).
 * decodeURI 는 주소를 가르는 글자(%2F 의 / , %3F 의 ? 등)는 그대로 두므로 뜻이 바뀌지 않는다. 잘못된 %꼴이면 URL 이 고친 꼴 그대로 쓴다.
 */
function comparable(href: string): string {
  const url = new URL(href, window.location.origin)
  const path = url.pathname + url.search + url.hash
  try {
    return decodeURI(path)
  } catch {
    return path
  }
}

/** 지금 브라우저 주소(경로 + ?값 + #값)의 비교용 꼴. React 가 다시 그리기 전에도 바로 바뀌어 있는 값이다 */
function currentHref(): string {
  return comparable(window.location.pathname + window.location.search + window.location.hash)
}

/** to 를 지금 주소 기준으로 풀어 비교용 꼴로(예 { search: '?view=feed' } → '/friends?view=feed') */
function hrefOf(to: To): string {
  return comparable(createPath(resolvePath(to, window.location.pathname)))
}

/**
 * 같은 곳으로 가는 이동이 겹쳐도 history 에 한 칸만 쌓이는 navigate.
 * 막는 두 경우(docs/audit/before-edit.json byPkg.chats·friends 의 "빠른 두 번 누름"):
 *   1) 주소는 이미 바뀌었는데 화면이 아직 다시 그려지지 않아 같은 단추가 한 번 더 눌림 → 지금 주소와 같으면 버린다.
 *   2) 처음 여는 화면의 파일을 불러오는 동안(lazy) 주소가 아직 안 바뀐 채 또 눌림 → 이동 중인 목표와 같으면 버린다.
 * 다른 곳으로 가는 이동은 막지 않는다(뒤에 온 것이 앞의 것을 이긴다 — React Router 의 기본).
 *
 *   const go = useNavigateOnce()
 *   onClick={() => go('/chats/new')}
 *   onChange={(key) => go({ search: key === 'unread' ? '?filter=unread' : '' })}   // 같은 경로에서 ?값만 바꾸기
 */
export function useNavigateOnce(): (to: To, options?: NavigateOptions) => void {
  const navigate = useNavigate()
  return useCallback(
    (to: To, options?: NavigateOptions) => {
      const target = hrefOf(to)
      if (target === currentHref()) return
      const at = performance.now()
      if (pending && pending.target === target && at - pending.at < PENDING_LIMIT_MS) return
      const mine = { target, at }
      pending = mine
      const done = () => {
        if (pending === mine) pending = null
      }
      void Promise.resolve(navigate(to, options)).then(done, done)
    },
    [navigate],
  )
}
