/**
 * 읽음 숫자(말풍선 옆 노란 숫자) 규칙. docs/EDITING.md 1절 "읽음 숫자".
 *
 * - 메시지에 unreadOverride 가 있으면 그 값(사용자가 직접 정한 숫자).
 * - 1:1 방: 내 메시지는 상대가 그 뒤에 한 마디라도 하면 0, 아니면 1. 상대 메시지는 내가 보고 있으니 0.
 * - 단톡방(group·team): 그 메시지 뒤에 아무 말도 하지 않은 참여자 수. 나와 보낸 사람은 세지 않는다(둘 다 이미 읽었다).
 *   참여자는 room.members(나 제외)가 있으면 그것, 없으면 제목 옆 인원 memberCount(나 포함)에서 센다.
 *   둘 다 없으면 그 방에서 말한 적 있는 사람들로 센다.
 * - 채널과 안내 메시지(system): 0.
 *
 * 화면에 이 숫자를 그릴지는 채팅방 화면이 정한다(기준 자료에는 모두 읽힌 상태라 보이지 않는다 — room 명세).
 * 예시 데이터의 메시지에는 unreadOverride 0 이 들어 있어 어느 쪽이든 지금 화면과 같다(seed/index.ts).
 */
import { ME_ID, SYSTEM_SENDER_ID, type ChatRoom, type Message } from '@/data/types'

const SYSTEM_SENDER = SYSTEM_SENDER_ID

/** 읽음 숫자를 셀 때 필요한 방의 값만 */
export type ReadCountRoom = Pick<ChatRoom, 'kind' | 'memberCount' | 'members'>

/** 메시지가 보이는 순서(시각, 같으면 번호 순 — useMessages 와 같다) */
function byDisplayOrder(a: Message, b: Message): number {
  return a.createdAt - b.createdAt || (a.id ?? 0) - (b.id ?? 0)
}

/** 말을 한 사람으로 세는 메시지인가(안내 문구는 사람이 한 말이 아니다) */
function isSpeech(m: Message): boolean {
  return m.kind !== 'system' && m.senderId !== SYSTEM_SENDER
}

/**
 * 방의 모든 메시지의 읽음 숫자를 한 번에 센다(뒤에서부터 한 번 훑으므로 메시지가 많아도 빠르다).
 * 돌려주는 Map 의 키는 roomMessages 의 원소 자체다(번호가 없는 메시지도 찾을 수 있게).
 */
export function unreadCountsOf(roomMessages: readonly Message[], room: ReadCountRoom): Map<Message, number> {
  const ordered = [...roomMessages].sort(byDisplayOrder)
  const counts = new Map<Message, number>()
  const members = room.members?.filter((m) => m.id !== ME_ID)
  const memberIds = members ? new Set(members.map((m) => m.id)) : undefined
  // 참여자를 모를 때(members·memberCount 가 없음)는 이 방에서 말한 적 있는 사람들이 참여자다.
  const everSpoke = new Set(ordered.filter(isSpeech).map((m) => m.senderId).filter((id) => id !== ME_ID))
  // 뒤에서부터 오며 "이 메시지 뒤에 말한 사람(나 제외)"을 모은다.
  const spokeAfter = new Set<string>()
  for (let i = ordered.length - 1; i >= 0; i--) {
    const m = ordered[i]
    counts.set(m, m.unreadOverride ?? autoCount(m, room, spokeAfter, memberIds, everSpoke))
    if (isSpeech(m) && m.senderId !== ME_ID) spokeAfter.add(m.senderId)
  }
  return counts
}

function autoCount(
  m: Message,
  room: ReadCountRoom,
  spokeAfter: ReadonlySet<string>,
  memberIds: ReadonlySet<string> | undefined,
  everSpoke: ReadonlySet<string>,
): number {
  if (!isSpeech(m) || room.kind === 'channel') return 0
  if (room.kind === 'direct') return m.senderId === ME_ID && spokeAfter.size === 0 ? 1 : 0
  // 단톡방: 아직 읽지 않은 사람 = 참여자 − 보낸 사람 − 그 뒤에 말한 사람
  if (memberIds) {
    let n = 0
    for (const id of memberIds) if (id !== m.senderId && !spokeAfter.has(id)) n++
    return n
  }
  if (room.memberCount !== undefined) {
    // memberCount 는 나를 포함한 인원(제목 옆 숫자). 누가 참여자인지 모르므로 수로만 뺀다.
    const others = room.memberCount - 1 - (m.senderId === ME_ID ? 0 : 1)
    let readers = spokeAfter.size
    if (m.senderId !== ME_ID && spokeAfter.has(m.senderId)) readers-- // 보낸 사람은 이미 뺐다
    return Math.max(0, others - readers)
  }
  let n = 0
  for (const id of everSpoke) if (id !== m.senderId && !spokeAfter.has(id)) n++
  return n
}

/**
 * 메시지 하나의 읽음 숫자. roomMessages 는 그 방의 메시지 전부(순서는 상관없다).
 * 말풍선마다 부르면 방 전체를 매번 훑으므로, 목록 전체를 그릴 때는 unreadCountsOf 를 한 번 부르는 편이 낫다.
 */
export function unreadCountOf(message: Message, roomMessages: readonly Message[], room: ReadCountRoom): number {
  if (message.unreadOverride !== undefined) return message.unreadOverride
  // 같은 메시지를 번호로 찾는다(저장소에서 다시 읽은 사본이어도 같은 메시지로 본다).
  const same = roomMessages.find((m) => m === message || (message.id !== undefined && m.id === message.id))
  const list = same ? roomMessages : [...roomMessages, message]
  return unreadCountsOf(list, room).get(same ?? message) ?? 0
}
