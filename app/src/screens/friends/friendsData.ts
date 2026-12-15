import { useMemo } from 'react'
import { useListedFriendCount, useListedFriends, useUpdatedFriends } from '@/data/hooks'
import type { Friend } from '@/data/types'
import { useNowPick } from '@/lib/clock'
import { monthDayKey } from '@/lib/time'

/**
 * 생일 구역의 한 줄: 친구 + 생일이 오늘인지 어제인지.
 * screenshots3 #01(= video3 k000): "생일인 친구 5" 아래 첫 줄 "오늘"(케이크 표시), 나머지 넷 "어제"(케이크 없음).
 * 오늘이 먼저, 그 안에서 각각 이름 순(#01 의 어제 넷이 이름 순). 그제 이전 생일이 나오는지는 미확인 → 어제까지만.
 */
export type BirthdayEntry = { friend: Friend; day: 'today' | 'yesterday' }

/** 친구 보기 본문이 그리는 사람 데이터(모두 데이터 층에서 읽는다) */
export type FriendsPanelData = {
  /** 업데이트 프로필(최근 순) */
  updated: Friend[]
  /** 생일이 오늘·어제인 친구(오늘 먼저, 각각 이름 순) */
  birthdays: BirthdayEntry[]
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
  const friends = useListedFriends()
  const today = useNowPick(monthDayKey)
  const yesterday = useNowPick(yesterdayKey)
  // 오늘·어제 생일을 모두 이미 읽어 둔 친구 전체(이름 순)에서 고른다. 1496명을 한 번 더 읽지 않고, 두 줄 목록이 늘 같은 때의 데이터다 —
  // 오늘 생일을 따로 읽는 훅(useBirthdayFriends)과 섞었을 때는 생일을 어제로 바꾸는 순간 한쪽만 먼저 바뀌어 같은 친구가 두 줄(같은 key)로 그려졌다
  const birthdays = useMemo(
    () => [
      ...friends.filter((f) => f.birthday === today).map((friend): BirthdayEntry => ({ friend, day: 'today' })),
      ...friends.filter((f) => f.birthday === yesterday).map((friend): BirthdayEntry => ({ friend, day: 'yesterday' })),
    ],
    [friends, today, yesterday],
  )
  return {
    updated: useUpdatedFriends(),
    birthdays,
    friends,
    count: useListedFriendCount(),
  }
}

/** 어제의 'MM-DD'(앱 시계 기준. 날짜 계산은 seed/when.ts 의 monthDayOf 와 같은 방법) */
function yesterdayKey(now: number): string {
  const d = new Date(now)
  d.setDate(d.getDate() - 1)
  return monthDayKey(d.getTime())
}
