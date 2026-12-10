import { useNavigate } from 'react-router'
import { useNavigateOnce } from '@/app/navigation'

/*
 * 하단 탭을 눌렀을 때 주소 기록(history)을 어떻게 바꾸나(docs/ARCHITECTURE.md 9절 "하단 탭 이동 기록").
 *
 * 근거: 안드로이드 카카오톡에서 탭 화면의 시스템 뒤로가 어떻게 되는지는 기준 자료에도 웹에도 찾지 못했다(2026-12-10 검색).
 * 그래서 안드로이드 공식 탐색 원칙을 따른다.
 *   - "고정된 시작 화면": 앱을 열면 처음 보는 화면이고, 뒤로를 눌러 앱을 나가기 직전에 보는 마지막 화면이다
 *     (https://developer.android.com/guide/navigation/principles "Fixed start destination").
 *   - 하단 탭(NavigationUI.onNavDestinationSelected): 탭을 고르면 기록을 시작 화면까지 걷어 낸 뒤 그 탭으로 간다
 *     ("the back stack will be popped back to the navigation graph's start destination",
 *      https://developer.android.com/reference/androidx/navigation/ui/NavigationUI).
 * 이 앱의 시작 화면은 친구 탭이다(시작 화면이 끝나면 /friends?view=feed 로 바꿔 간다, COMMON 1.7). 그래서
 *   - 친구 탭에서 채팅 탭을 누르면 한 칸 쌓는다(push) → 채팅 탭에서 뒤로 = 친구 탭.
 *   - 채팅 탭에서 친구 탭을 누르면 쌓지 않고 떠나왔던 친구 탭 항목으로 되돌아간다(navigate(-n)) → 친구 탭에서 뒤로 = 앱 밖.
 *   - 채팅 탭에서 채팅 탭(필터가 다른 주소)을 누르면 채팅 탭의 첫 항목으로 되돌아간다.
 *   - 탭 안의 칩(친구·소식, 전체·안읽음)이 기록을 쌓는 것은 그대로다(ARCHITECTURE 7절). 시트·채팅방·검색도 그대로.
 * 되돌아갈 항목을 모르면(주소로 바로 연 채팅 탭, 새로 고침 뒤) 지금 항목을 그 탭으로 바꾼다(replace) — 기록이 늘지 않는 쪽.
 *
 * 브라우저 기록은 지난 항목의 주소를 알려 주지 않으므로, 탭 화면이 보일 때마다 TabLayout 이 "몇 번째 항목에서 어느 탭을 보았는지"를
 * 적어 둔다(recordTabEntry). 순번은 React Router 가 history.state 에 적는 idx 다(처음 연 항목 0, push 마다 +1, replace 는 그대로 —
 * app/node_modules/react-router/dist/development/lib/router/history.js 의 getHistoryState).
 */

export type TabKey = 'friends' | 'chats' | 'now' | 'shop' | 'more'

/** 탭 주소의 첫 마디 = 탭 이름(/friends, /chats, /now, /shop, /more) */
const TAB_KEYS: readonly TabKey[] = ['friends', 'chats', 'now', 'shop', 'more']

/** 시작 탭(안드로이드 탐색 원칙의 start destination) */
export const START_TAB: TabKey = 'friends'

/** 주소 → 탭. 탭 화면이 아니면 undefined */
export function tabOfPath(pathname: string): TabKey | undefined {
  return TAB_KEYS.find((tab) => pathname === `/${tab}` || pathname.startsWith(`/${tab}/`))
}

/** 기록 한 칸에서 본 탭과 주소(pathname + search) */
export type TabEntry = { tab: TabKey; path: string }

export type TabMove =
  | { kind: 'none' }
  | { kind: 'back'; delta: number }
  | { kind: 'push'; to: string }
  | { kind: 'replace'; to: string }

/**
 * 하단 탭을 누를 때 할 일(순수 함수, tabNavigation.test.ts).
 * @param from 지금 항목(순번 idx, 탭, 주소)
 * @param to   누른 탭과 그 탭의 주소(친구 탭은 마지막에 본 보기)
 * @param entryAt 순번 → 그 항목에서 본 탭(적어 둔 것). 모르면 undefined
 */
export function planTabMove(
  from: TabEntry & { idx: number },
  to: TabEntry,
  entryAt: (idx: number) => TabEntry | undefined,
): TabMove {
  if (from.path === to.path) return { kind: 'none' }
  // 지금 탭이 이어지는 구간(칩·시트로 쌓인 같은 탭 항목들)의 맨 아래 항목
  let root = from.idx
  while (root > 0 && entryAt(root - 1)?.tab === from.tab) root--
  if (to.tab === from.tab) {
    // 같은 탭의 다른 주소(채팅 "안읽음" → 채팅 탭): 그 탭의 첫 항목이 그 주소면 거기로 되돌아간다
    return root < from.idx && entryAt(root)?.path === to.path ? { kind: 'back', delta: root - from.idx } : { kind: 'replace', to: to.path }
  }
  if (to.tab === START_TAB) {
    // 시작 탭으로: 떠나왔던 시작 탭 항목(구간 바로 아래)으로 되돌아간다
    const below = root - 1
    return below >= 0 && entryAt(below)?.tab === START_TAB ? { kind: 'back', delta: below - from.idx } : { kind: 'replace', to: to.path }
  }
  return { kind: 'push', to: to.path }
}

/** 순번 → 그 항목에서 본 탭·주소. 앱 세션 동안만 기억한다(새로 고침하면 비고, 그때는 replace 쪽으로 간다) */
const entries = new Map<number, TabEntry>()
/** 마지막으로 적은 순번. 그 사이에 건너뛴 순번은 탭 틀 밖 화면(채팅방·검색 등)이 차지한 것이다 */
let lastIdx: number | undefined

/** history.state 의 순번과 key(React Router 가 적는다). 없으면 0 과 '' */
function historyPlace(): { idx: number; key: string } {
  const state: unknown = window.history.state
  if (typeof state !== 'object' || state === null) return { idx: 0, key: '' }
  const idx = 'idx' in state ? Number(state.idx) : 0
  const key = 'key' in state ? String(state.key) : ''
  return { idx: Number.isFinite(idx) ? idx : 0, key }
}

function currentPath(): string {
  return window.location.pathname + window.location.search
}

/**
 * 지금 항목이 탭 화면이면 적어 둔다. TabLayout 이 주소가 바뀔 때마다 부른다.
 * 탭 틀 밖 화면은 적지 못하므로, 순번을 건너뛰었으면(그 사이 칸은 탭 틀 밖 화면) 그 칸의 옛 기록을 지운다
 * — 예전에 그 순번에서 본 탭 기록이 남아 있으면 엉뚱한 칸(채팅방)으로 되돌아갈 수 있다.
 */
export function recordTabEntry(): void {
  const { idx } = historyPlace()
  if (lastIdx !== undefined) for (let i = lastIdx + 1; i < idx; i++) entries.delete(i)
  lastIdx = idx
  const tab = tabOfPath(window.location.pathname)
  if (tab) entries.set(idx, { tab, path: currentPath() })
  else entries.delete(idx)
}

/**
 * 빠르게 두 번 누르기 막기: 탭 이동을 시작한 기록 칸(history key)에서 아직 벗어나지 않았으면 다음 누름은 무시한다.
 * 처음 여는 탭은 화면 파일을 불러오는 동안 주소가 안 바뀌어, 그 사이 두 번째 누름이 한 칸을 더 쌓거나(push)
 * 두 칸 뒤로 가 앱 밖으로 나갈 수 있다(navigate(-1) 두 번). 쌓기·바꾸기는 공용 useNavigateOnce(@/app/navigation)도 막지만
 * 그것은 같은 목표 주소만 보고 되돌아가기(숫자)는 받지 않으므로, 하단 탭은 이 규칙으로 함께 막는다.
 * 이동이 이뤄지지 않는 경우(갈 곳이 없음)에 탭이 멈춰 버리지 않게 1초가 지나면 다시 받는다.
 */
const PENDING_MS = 1000
let pending: { key: string; at: number } | undefined

/** 하단 탭 누름 처리. 누른 탭, 그 탭의 주소, 누른 시각(이벤트 timeStamp, ms) */
export function useBottomTabPress(): (tab: TabKey, to: string, at: number) => void {
  const navigate = useNavigate()
  const go = useNavigateOnce()
  return (tab, to, at) => {
    const place = historyPlace()
    if (pending && pending.key === place.key && at - pending.at < PENDING_MS) return
    const fromTab = tabOfPath(window.location.pathname)
    if (!fromTab) return
    const move = planTabMove({ idx: place.idx, tab: fromTab, path: currentPath() }, { tab, path: to }, (i) => entries.get(i))
    if (move.kind === 'none') return
    pending = { key: place.key, at }
    if (move.kind === 'back') void navigate(move.delta)
    else go(move.to, { replace: move.kind === 'replace' })
  }
}
