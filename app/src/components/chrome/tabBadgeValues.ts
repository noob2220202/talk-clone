import { TAB_BADGE_CONTENT } from '@/components/chrome/content'
import { autoUnreadTotal, useTabBadges } from '@/components/chrome/tabBadges'
import { TAB_BADGES_DEFAULT, TAB_BADGES_KEY, type TabBadgeContent } from '@/components/edit/editMenuActions'
import { useContent } from '@/data/content'

/*
 * 하단 탭 배지(채팅 숫자·지금 숫자·더보기 빨간 점)와 채팅 탭 "안읽음" 칩 숫자 — 화면이 그리는 값.
 *
 * 값이 오는 곳(docs/EDITING.md 1절 "배지"):
 *   - 편집 메뉴 "탭 배지" 시트가 화면 내용 표에 저장한 값(키 chrome.tabBadges = { now, moreDot, chats: number | null }).
 *     저장한 값이 없으면 기본값 = components/chrome/content.ts 의 TAB_BADGE_CONTENT(기준 화면의 지금 24·더보기 점) + chats 자동.
 *   - 채팅 숫자: chats 가 숫자면 그 숫자(직접 정함), null·없음이면 안 읽은 수 합계(자동, tabBadges.ts).
 * 키·기본값·형은 편집 메뉴(edit-core)가 정해 내보낸 것을 그대로 쓴다(docs/api/edit.md 8절) — 같은 값이 두 곳에 생기지 않게.
 *
 * 채팅 탭 "안읽음" 칩도 하단 채팅 배지와 같은 숫자다(chats.jpg: 하단 124 · 칩 124). 진짜 앱에서 둘은 늘 같은 수라서,
 * 직접 정한 숫자도 둘에 함께 보여야 진짜처럼 보인다 → 칩은 useChatsBadgeCount() 를 쓴다(docs/api/chrome.md).
 */

export type TabBadgeValues = {
  /** 채팅 탭 숫자 배지(= "안읽음" 칩 숫자). 0 이면 숨긴다 */
  chats: number
  /** 지금 탭 숫자 배지. 0 이면 숨긴다 */
  now: number
  /** 더보기 탭의 빨간 점 */
  moreDot: boolean
}

/** 0 이상의 정수인 숫자면 그 값, 아니면 undefined(깨진 저장 값 — 화면이 죽지 않게 칸마다 본다) */
function countOrUndefined(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? Math.floor(value) : undefined
}

/**
 * 저장된 탭 배지 값 + 안 읽은 수 합계 → 화면에 그릴 값(순수 함수, tabBadgeValues.test.ts).
 * useContent 는 "객체인가"까지만 보므로 칸마다 다시 본다: 틀린 칸은 기본값(채팅은 자동)으로.
 */
export function resolveTabBadges(stored: Partial<TabBadgeContent>, unreadTotal: number): TabBadgeValues {
  return {
    chats: countOrUndefined(stored.chats) ?? unreadTotal,
    now: countOrUndefined(stored.now) ?? TAB_BADGE_CONTENT.now,
    moreDot: typeof stored.moreDot === 'boolean' ? stored.moreDot : TAB_BADGE_CONTENT.moreDot,
  }
}

/** 하단 탭이 그리는 세 값. 첫 그림부터 맞는 숫자다(자동 값은 tabBadges.ts 의 autoUnreadTotal) */
export function useTabBadgeValues(): TabBadgeValues {
  const stored = useContent<Partial<TabBadgeContent>>(TAB_BADGES_KEY, TAB_BADGES_DEFAULT)
  const unreadTotal = useTabBadges(autoUnreadTotal)
  return resolveTabBadges(stored, unreadTotal)
}

/**
 * 채팅 숫자 하나(하단 채팅 배지 = 채팅 탭 "안읽음" 칩). 0 이면 그리지 않는다.
 * 칩에서: `const unread = useChatsBadgeCount()` → `badge: unread > 0 && <CountBadge count={unread} />`
 */
export function useChatsBadgeCount(): number {
  return useTabBadgeValues().chats
}
