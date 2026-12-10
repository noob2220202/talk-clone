import { useMemo } from 'react'
import type { AvatarSpec } from '@/data/avatar'
import { useFriend, useFriends, useMe, useMessages, useRoomOrNull } from '@/data/hooks'
import { ME_ID, SYSTEM_SENDER_ID, type ChatRoom, type Friend, type Me, type Message } from '@/data/types'

/** 서랍에 보이는 사람 한 명(대화상대 줄) */
export interface MenuPerson {
  id: string
  name: string
  avatar: AvatarSpec
  /** 친구면 그 친구(편집 모드에서 친구 시트를 연다) */
  friend?: Friend
}

export interface RoomMenuData {
  /** 읽는 중 undefined · 없는 방 null */
  room: ChatRoom | null | undefined
  me: Me | undefined
  /**
   * 맨 위 프로필 = 방의 이름·그림(채팅방 상단바 제목과 같은 값).
   * #17 의 1:1 방은 상대 사진·이름인데, 1:1 방의 이름·그림은 만들 때 상대 친구의 것이고(createRoom · 예시 데이터)
   * 친구 이름·그림을 고치면 따라 바뀐다(updateFriend — 방에서 따로 바꾸지 않았을 때). 그래서 같은 모습이 되고,
   * 방 시트로 고친 이름·그림이 서랍과 상단바에 똑같이 보인다(검수 2026-12-11: 전에는 1:1 방에서 친구 값을 그려 방 시트로 고쳐도 서랍이 그대로였다).
   * 1:1 방의 이름을 따로 바꿨을 때 실제 앱의 서랍 머리 모습은 미확인. 단체 방 모습도 미확인(같은 자리에 방 것을 둔다).
   */
  profile: { name: string; avatar: AvatarSpec } | undefined
  /** 대화상대 카드의 "나" 아래 사람들(나 제외) */
  others: MenuPerson[]
  /** 사진/동영상 줄: 이 방의 그림 메시지, 최근 것부터(#17 은 맨 왼쪽이 가장 최근) */
  photos: Message[]
}

/**
 * 방 서랍이 그리는 데이터. 모두 저장소의 방·친구·메시지에서 읽는다(서랍만의 저장 값은 없다).
 * 대화상대: 방의 members 가 있으면 그것, 없으면 1:1 은 상대 친구(없으면 방 제목·그림), 여럿 방은 메시지를 보낸 사람들.
 * 대화상대 줄의 이름·그림은 사람의 것(친구면 친구 이름·그림 — 방 이름을 따로 바꿔도 그대로)이다. 친구면 friend 를 달아 둔다(편집 모드의 친구 시트).
 */
export function useRoomMenuData(roomId: string | undefined): RoomMenuData {
  const room = useRoomOrNull(roomId)
  const me = useMe()
  const friend = useFriend(room?.friendId)
  const friends = useFriends()
  const messages = useMessages(roomId)

  const others = useMemo<MenuPerson[]>(() => {
    if (!room) return []
    const byId = new Map(friends.map((f) => [f.id, f]))
    if (room.members && room.members.length > 0) {
      return room.members.map((m) => ({ id: m.id, name: m.name, avatar: m.avatar, friend: byId.get(m.id) }))
    }
    if (room.kind === 'direct') {
      return [friend ? { id: friend.id, name: friend.name, avatar: friend.avatar, friend } : { id: room.id, name: room.title, avatar: room.avatar }]
    }
    // 여럿 방(예시 데이터는 members 가 없다): 메시지를 보낸 사람을 처음 나온 차례로
    const seen = new Map<string, MenuPerson>()
    for (const m of messages) {
      if (m.senderId === ME_ID || m.senderId === SYSTEM_SENDER_ID || seen.has(m.senderId)) continue
      seen.set(m.senderId, { id: m.senderId, name: m.senderName ?? room.title, avatar: m.senderAvatar ?? room.avatar, friend: byId.get(m.senderId) })
    }
    return [...seen.values()]
  }, [room, friend, friends, messages])

  const profile = useMemo(() => (room ? { name: room.title, avatar: room.avatar } : undefined), [room])

  const photos = useMemo(() => messages.filter((m) => m.kind === 'image').reverse(), [messages])

  return { room, me, profile, others, photos }
}
