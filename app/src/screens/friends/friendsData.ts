import { useBirthdayFriends, useFriendCount, useFriends, useUpdatedFriends } from '@/data/hooks'
import type { Friend } from '@/data/types'

/** 친구 보기 본문이 그리는 사람 데이터(모두 데이터 층에서 읽는다) */
export type FriendsPanelData = {
  /** 업데이트 프로필(최근 순) */
  updated: Friend[]
  /** 오늘 생일인 친구(이름 순) */
  birthdays: Friend[]
  /** 친구 전체(가나다순) */
  friends: Friend[]
  /** 친구 수. 처음 읽기 전에는 undefined */
  count: number | undefined
}

/**
 * 친구 보기 본문의 데이터를 친구 탭(FriendsTab)에서 한 번에 읽어 둔다. 본문(FriendsPanel)은 받은 데이터를 그리기만 한다.
 * 왜: 보기(친구·소식)와 상관없이 탭이 열려 있는 동안 계속 읽어 두면, 소식 → 친구로 바꿀 때 본문이 처음부터 다 갖춘 채 들어온다.
 *   처음에 본문이 직접 읽게 했을 때는 보기를 바꿀 때마다 저장소를 다시 읽어, 읽기가 끝나는 순서대로 구역이 나타났다
 *   (생일 구역은 친구 1496명을 다 훑어서 늦다) → 밀려 들어오는 본문에서 아래 구역이 한두 프레임 뒤에 밀려 내려가는 것이 보였다.
 * 저장소가 바뀌면 훅이 다시 읽으므로 내용을 고치면 그대로 따라온다.
 */
export function useFriendsPanelData(): FriendsPanelData {
  return {
    updated: useUpdatedFriends(),
    birthdays: useBirthdayFriends(),
    friends: useFriends(),
    count: useFriendCount(),
  }
}
