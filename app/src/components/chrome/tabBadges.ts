import { create } from 'zustand'
import { getUnreadTotalSnapshot } from '@/data/bootstrap'

/**
 * 채팅 배지의 "자동" 값(안 읽은 수 합계)을 이 앱 세션 동안 들고 있는 곳. 화면은 tabBadgeValues.ts 의 훅으로 읽는다
 * (하단 채팅 배지와 채팅 탭 "안읽음" 칩 모두 useChatsBadgeCount·useTabBadgeValues — 편집 메뉴에서 직접 정한 숫자도 거기서 고른다).
 *
 * - auto: 안 읽은 수 합계. TabLayout 이 저장소 값(@/data/hooks 의 useUnreadTotal)을 읽을 때마다 적는다.
 *   채팅방·검색 화면에 갔다 오면 탭 틀이 새로 그려지는데, 저장소를 다시 읽기 전 첫 그림에서 배지가 사라졌다 나타나지 않게
 *   마지막으로 읽은 값을 그 사이에 쓴다. 아직 한 번도 읽지 않았으면(앱을 막 켬, known = false)
 *   prepareData() 가 첫 화면 전에 읽어 둔 값(getUnreadTotalSnapshot)을 쓴다(아래 autoUnreadTotal).
 *   예전에는 여기에 기준 화면의 숫자(124)를 박아 두어, 빈 계정에서도 첫 프레임들에 124 가 보였다
 *   (docs/audit/before-edit.json chrome: 빈 계정 563ms 에 "124", 599ms 에 사라짐).
 * (예전에 있던 chats·setShownChats — "지금 보이는 숫자"를 TabLayout 이 effect 로 적어 두던 복사본 — 는 읽는 곳이 없어져 지웠다.
 *  그 값은 첫 그림에서 0 이었다. 2026-12-10 cleanup)
 */
type TabBadgeStore = {
  /** 마지막으로 읽은 안 읽은 수 합계. known 이 false 면 뜻이 없다(0). 읽을 때는 autoUnreadTotal 로 */
  auto: number
  /** 이 세션에서 저장소를 한 번이라도 읽었는가 */
  known: boolean
  /** 저장소에서 읽은 안 읽은 수 합계를 적는다(TabLayout) */
  setUnreadTotal: (n: number) => void
}

export const useTabBadges = create<TabBadgeStore>((set) => ({
  auto: 0,
  known: false,
  setUnreadTotal: (auto) => set({ auto, known: true }),
}))

/**
 * 자동 값(안 읽은 수 합계): 읽은 적이 있으면 마지막 값, 아직이면 prepareData() 가 읽어 둔 값(빈 계정이면 0 → 배지 없음).
 * 스토어 선택 함수로도 쓴다: `useTabBadges(autoUnreadTotal)`.
 */
export function autoUnreadTotal(state: Pick<TabBadgeStore, 'auto' | 'known'>): number {
  return state.known ? state.auto : (getUnreadTotalSnapshot() ?? 0)
}

/** 훅 밖(편집 메뉴 "탭 배지" 시트의 처음 값 등)에서 지금 자동 값 */
export function readUnreadTotal(): number {
  return autoUnreadTotal(useTabBadges.getState())
}
