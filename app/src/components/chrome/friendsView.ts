import { create } from 'zustand'

/**
 * 친구 탭의 보기(친구 목록 / 소식)를 기억한다. 하단 탭 "친구" 가 어느 보기로 열지 여기서 정한다.
 * - 앱을 연 뒤 처음에는 소식 보기: video1 t004~t006 에서 하단 탭 "친구" 를 처음 누르자 소식이 열렸다.
 * - 그 뒤로는 마지막에 본 보기: 친구 탭(FriendsTab)이 주소의 보기를 바꿀 때마다 setView 를 부른다.
 * 근거와 확실한 정도는 docs/ARCHITECTURE.md 9절. 앱을 다시 열면(새로 고침) 처음 값으로 돌아간다.
 */
export type FriendsView = 'friends' | 'feed'

export const useFriendsView = create<{ view: FriendsView; setView: (view: FriendsView) => void }>((set) => ({
  view: 'feed',
  setView: (view) => set({ view }),
}))
