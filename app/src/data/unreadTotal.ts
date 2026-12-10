import { db } from '@/data/db'

/**
 * 채팅 배지 자동 값: 모든 방의 안 읽은 수(unreadCount)의 합.
 * 첫 그림 값(bootstrap 의 prepareData 스냅숏)과 그 뒤 실시간 값(hooks 의 useUnreadTotal)이 이 함수 하나를 함께 불러,
 * 규칙이 바뀌어도 두 값이 갈라지지 않게 한다(갈라지면 첫 화면에서 배지 숫자가 한 번 바뀐다 — chrome/tabBadges.ts 머리 주석).
 */
export async function sumUnread(): Promise<number> {
  let sum = 0
  await db.rooms.each((r) => {
    sum += r.unreadCount
  })
  return sum
}
