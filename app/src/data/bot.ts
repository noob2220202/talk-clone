/**
 * 자동 응답(기준 화면에 없는 편의 기능). 내가 메시지를 보내면 잠시 뒤 상대가 짧게 답한다.
 * 방의 bot.enabled 가 true 인 방에서만 동작한다. 더미의 모든 방은 꺼져 있다(영상 속 방들의 모습을 바꾸지 않으려고).
 * 켜는 법: setRoomBot('general', { enabled: true }) 또는 seed/rooms.ts 의 방에 bot: { enabled: true } 를 적는다.
 */
import { appendMessage } from '@/data/append'
import { db } from '@/data/db'
import type { BotSettings, ChatRoom } from '@/data/types'
import { now } from '@/lib/clock'

const DEFAULT_DELAY_MS = 1500
const DEFAULT_REPLIES = ['좋아요!', '잠깐만요, 확인해 볼게요.', 'ㅎㅎ 알겠어요', '그럼 그때 봬요.']

/** 답하는 쪽의 이름·그림: 1:1 은 그 친구, 나머지는 방 이름·그림 */
async function replierOf(room: ChatRoom) {
  const friend = room.friendId ? await db.friends.get(room.friendId) : undefined
  return friend
    ? { senderId: friend.id, senderName: friend.name, senderAvatar: friend.avatar }
    : { senderId: `bot:${room.id}`, senderName: room.title, senderAvatar: room.avatar }
}

/**
 * 방의 설정을 보고 답을 예약한다. 답이 저장되면 끝나는 Promise 를 돌려준다(꺼져 있으면 바로 끝난다).
 * 화면은 이 Promise 를 기다릴 필요가 없다. 저장되면 useMessages / useRooms 가 알아서 다시 그린다.
 */
export async function scheduleBotReply(roomId: string): Promise<void> {
  const room = await db.rooms.get(roomId)
  if (!room?.bot?.enabled) return
  const settings = room.bot
  await new Promise((resolve) => setTimeout(resolve, settings.delayMs ?? DEFAULT_DELAY_MS))
  const replies = settings.replies?.length ? settings.replies : DEFAULT_REPLIES
  // 같은 답이 연달아 나오지 않게 방의 메시지 수로 돌아가며 고른다(난수를 쓰지 않아 결과가 늘 같다).
  const count = await db.messages.where('roomId').equals(roomId).count()
  await appendMessage(
    { roomId, ...(await replierOf(room)), kind: 'text', text: replies[count % replies.length], createdAt: now() },
    'increment',
  )
}

/** 방의 자동 응답을 켜고 끈다(개발용) */
export async function setRoomBot(roomId: string, settings: BotSettings): Promise<void> {
  await db.rooms.update(roomId, { bot: settings })
}
