import { create } from 'zustand'
import type { Friend } from '@/data/types'

/* 친구 메뉴·확인 창의 상태(그리는 곳은 FriendActions.tsx 의 FriendActionHost). 영상 4 — 2026-12-15 */

export type Step = 'menu' | 'hide' | 'hideConfirm' | 'block' | 'blockConfirm' | 'delete' | 'manageHidden'

type FriendActionState = {
  friend: Friend | null
  step: Step | null
  /** 차단에서 고른 것: 프로필도 비공개로 */
  blockProfile: boolean
  open: (friend: Friend, step: Step) => void
  go: (step: Step | null) => void
  setBlockProfile: (on: boolean) => void
}

export const useFriendActionStore = create<FriendActionState>((set) => ({
  friend: null,
  step: null,
  blockProfile: false,
  open: (friend, step) => set({ friend, step, blockProfile: false }),
  go: (step) => set({ step }),
  setBlockProfile: (blockProfile) => set({ blockProfile }),
}))

/** 친구 탭에서 길게 눌렀을 때: 이름 메뉴를 연다 */
export function openFriendMenu(friend: Friend): void {
  useFriendActionStore.getState().open(friend, 'menu')
}

/** 숨긴 친구 관리의 "관리": 숨긴 친구 관리 메뉴를 연다 */
export function openHiddenFriendMenu(friend: Friend): void {
  useFriendActionStore.getState().open(friend, 'manageHidden')
}

