/**
 * 쓰기 함수. 기준 화면에서 실제로 일어나는 동작만 둔다.
 * 쓰고 나면 읽기 훅(hooks.ts)이 바뀐 값을 알아서 다시 읽는다. 화면이 따로 새로 고칠 필요가 없다.
 */
import { appendMessage } from '@/data/append'
import { scheduleBotReply } from '@/data/bot'
import { db } from '@/data/db'
import { ME_ID, type Friend, type ReplyQuote } from '@/data/types'
import { now } from '@/lib/clock'
import { normalizePhone } from '@/lib/phone'

/**
 * 내가 글을 보낸다. 방의 마지막 메시지를 바꾸고 안 읽은 수를 0으로 한다(그 방을 보고 있으므로).
 * 시각은 시계(@/lib/clock)의 '지금'이다. 방에 자동 응답이 켜져 있으면 잠시 뒤 답이 온다(bot.ts). 돌려주는 값은 새 메시지의 id.
 * 편집 모드에서 다른 사람으로·다른 시각에 보내는 것은 @/data/edit 의 addMessage 다.
 */
export async function sendMessage(roomId: string, text: string, options: { replyTo?: ReplyQuote } = {}): Promise<number> {
  const id = await appendMessage(
    {
      roomId,
      senderId: ME_ID,
      kind: 'text',
      text,
      createdAt: now(),
      ...(options.replyTo ? { replyTo: options.replyTo } : {}),
    },
    'reset',
  )
  // 답을 기다리지 않는다. 실패해도 보낸 메시지에는 영향이 없다.
  scheduleBotReply(roomId).catch(() => undefined)
  return id
}

/**
 * 내가 사진을 보낸다(사진 고르기의 전송). bundle 이면 2장 이상을 한 메시지(images)로 묶고, 아니면 한 장씩 따로 보낸다
 * ("사진 묶어보내기"를 끄면 낱장으로 간다 — 웹 검색으로 확인한 카카오 동작). 묶음은 최대 30장, 넘치면 30장씩 나눈다.
 */
export async function sendPhotos(roomId: string, images: { width: number; height: number; src?: string }[], bundle: boolean): Promise<void> {
  if (images.length === 0) return
  const base = { roomId, senderId: ME_ID, kind: 'image' as const }
  if (bundle && images.length > 1) {
    for (let i = 0; i < images.length; i += BUNDLE_MAX) {
      const part = images.slice(i, i + BUNDLE_MAX)
      await appendMessage(part.length > 1 ? { ...base, images: part, createdAt: now() } : { ...base, image: part[0], createdAt: now() }, 'reset')
    }
  } else {
    for (const image of images) await appendMessage({ ...base, image, createdAt: now() }, 'reset')
  }
  scheduleBotReply(roomId).catch(() => undefined)
}

/** 사진 묶음 한 말풍선의 최대 장수(카카오 안내 30장) */
export const BUNDLE_MAX = 30

/** 방에 들어가면 안 읽은 수를 0으로(video2 t002→t004: 채팅 목록 맨 위 방에 들어갔다 나오자 배지 128 → 124) */
export async function markRoomRead(roomId: string): Promise<void> {
  await db.rooms.update(roomId, { unreadCount: 0 })
}

/**
 * 친구와의 1:1 방 id. 없으면 빈 방을 만든다("연락처로 추가" 결과의 1:1채팅 버튼 → 빈 방, video1 t066~t070).
 * 대화가 없는 방은 채팅 목록에 나오지 않는다(useRooms).
 */
export async function openDirectRoom(friendId: string): Promise<string> {
  return db.transaction('rw', db.rooms, db.friends, async () => {
    const existing = await db.rooms.where('friendId').equals(friendId).filter((r) => r.kind === 'direct').first()
    if (existing) return existing.id
    const friend = await db.friends.get(friendId)
    if (!friend) throw new Error(`없는 친구: ${friendId}`)
    const id = `direct-${friendId}`
    await db.rooms.add({ id, kind: 'direct', title: friend.name, avatar: friend.avatar, friendId, unreadCount: 0 })
    return id
  })
}

/** 전화번호로 친구 찾기. 하이픈·공백은 무시한다. 없으면 undefined ("입력하신 번호를 친구로 추가할 수 없습니다.") */
export async function findFriendByPhone(phone: string): Promise<Friend | undefined> {
  const digits = normalizePhone(phone)
  if (!digits) return undefined
  return db.friends.where('phone').equals(digits).first()
}
