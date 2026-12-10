import { openEditSheet } from '@/components/edit/editSheets'
import { EDIT_COUNT_MAX } from '@/components/edit/editTheme'
import type { Field, PersonRef } from '@/components/edit/editTypes'
import { openAfterLoad } from '@/components/edit/openAfterLoad'
import { friendRef } from '@/components/edit/people'
import { toast } from '@/components/overlay/toast'
import type { AvatarSpec } from '@/data/avatar'
import { db } from '@/data/db'
import { createRoom, deleteRoom, updateRoom } from '@/data/edit'
import type { ChatRoom, Friend, RoomKind, RoomMember } from '@/data/types'

/*
 * 채팅방 편집 시트(docs/EDITING.md 4절 chats·room). 채팅 목록 줄의 연필(chats), 채팅방 상단바의 연필(room), 채팅 탭의 "+"(chats)가 연다.
 *
 *   openRoomSheet(roomId, { onEnter })   방 하나: 이름, 종류, 참여자, 사진, 인원, 알림 끔, 안 읽은 수, 자동 답장, 삭제, "들어가기"
 *   openNewRoomSheet({ onEnter })        새 방: 종류, 참여자, 이름 → 만들고 그 방으로 들어간다
 *                                         (1:1 은 같은 친구와의 1:1 방이 이미 있으면 새로 만들지 않고 그 방으로)
 *
 * - 시트는 저장된 꼴(ChatRoom)이 아니라 고치기 쉬운 꼴(RoomView)로 바꿔 넘기고, 저장할 때 되돌린다(docs/api/edit.md 5절).
 * - 목록의 미리보기·시각·순서는 마지막 메시지에서 계산하는 값이라 여기 없다(updateRoom 도 받지 않는다). 채팅방에서 메시지를 고친다.
 * - 방을 저장소에서 읽는 것은 시트를 여는 순간 한 번이다(시트는 그 복사본을 고친다). 쓰기는 @/data/edit 의 함수로만 한다.
 * - 새 방을 만든 뒤 바로 들어가는 까닭: 메시지가 없는 방은 채팅 목록에 나오지 않는다(docs/api/data.md E2 "createRoom").
 *   들어가서 첫 메시지를 쓰면 목록에 생긴다.
 */

/**
 * 종류 고르기. 값은 데이터의 방 종류(docs/api/data.md ChatRoom.kind) 그대로다.
 * 팀채팅은 목록에서 이름 앞에 깃발 표시가 붙고, 그 밖의 모양 차이(4칸 그림·인원 숫자)는 사진·인원 칸이 정한다.
 */
const KIND_OPTIONS: { value: RoomKind; label: string }[] = [
  { value: 'direct', label: '1:1' },
  { value: 'group', label: '단체' },
  { value: 'team', label: '팀채팅' },
  { value: 'channel', label: '채널' },
]

/** 방 시트의 값(고치기 쉬운 꼴) */
export type RoomView = {
  title: string
  /** RoomKind. select 필드가 글자로 다룬다 */
  kind: string
  /** 참여자(나 빼고). 1:1 은 첫 친구가 상대(friendId) */
  members: PersonRef[]
  avatar: AvatarSpec
  /** 이름 옆 숫자(나 포함 인원). 0 이면 없음 */
  memberCount: number
  muted: boolean
  unreadCount: number
  bot: { enabled: boolean }
}

/** 새 방 시트의 값 */
export type NewRoomView = { kind: string; members: PersonRef[]; title: string }

export type RoomSheetOptions = {
  /**
   * 방으로 들어가는 법(보통 navigate(`/chat/${roomId}`)). 시트가 다 닫힌 뒤 부른다(뒤로 가기 기록이 엉키지 않게).
   * openRoomSheet: 주면 "들어가기" 단추가 생긴다(채팅 목록). 채팅방 안에서 열 때는 주지 않는다.
   * openNewRoomSheet: 만든 방(또는 이미 있던 1:1 방)으로 들어갈 때 쓴다. 주지 않으면 만들기만 한다.
   */
  onEnter?: (roomId: string) => void
}

const TITLE_FIELD: Field = {
  kind: 'text',
  key: 'title',
  label: '이름',
  placeholder: '비워 두면 참여자 이름',
  help: '비워 두면 참여자 이름을 ", " 로 이어 씁니다.',
}
const KIND_FIELD: Field = {
  kind: 'select',
  key: 'kind',
  label: '종류',
  options: KIND_OPTIONS,
  help: '팀채팅은 목록에서 이름 앞에 깃발 표시가 붙습니다.',
}

/** 참여자 필드. roomId 를 주면 사람 고르기가 그 방 사람(1:1 상대, 참여자, 글을 쓴 사람)을 먼저 보인다 */
function membersField(roomId: string | undefined, help: string): Field {
  return {
    kind: 'person',
    key: 'members',
    label: '참여자',
    multiple: true,
    allowNew: true,
    roomId,
    help,
  }
}

const MEMBERS_HELP = '나는 빼고 고릅니다. 1:1 은 지금 상대(없으면 첫 친구)가 상대입니다. 채팅방에서 보낼 사람을 고를 때 이 사람들이 먼저 나옵니다.'
const NEW_MEMBERS_HELP = '나는 빼고 고릅니다. 1:1 은 한 사람만 — 친구면 그 친구와의 1:1 방이 이미 있는지 먼저 찾아 그 방으로 들어갑니다.'

/** 방 하나를 고치는 필드들 */
function roomFields(roomId: string): Field[] {
  return [
    TITLE_FIELD,
    KIND_FIELD,
    membersField(roomId, MEMBERS_HELP),
    {
      kind: 'avatar',
      key: 'avatar',
      label: '사진',
      help: '참여자를 바꿔도 사진은 저절로 바뀌지 않습니다.',
    },
    {
      kind: 'number',
      key: 'memberCount',
      label: '인원(이름 옆 숫자)',
      min: 0,
      max: EDIT_COUNT_MAX,
      help: '나를 포함한 수. 0 이면 보이지 않습니다(1:1 은 보통 0).',
    },
    { kind: 'toggle', key: 'muted', label: '알림 끔(이름 옆 종 표시)' },
    {
      kind: 'number',
      key: 'unreadCount',
      label: '안 읽은 수',
      min: 0,
      max: EDIT_COUNT_MAX,
      help: '채팅 목록의 빨간 숫자. 0 이면 보이지 않고 300 이 넘으면 "300+" 로 보입니다. 메시지를 더해도 저절로 바뀌지 않습니다.',
    },
    {
      kind: 'toggle',
      key: 'bot.enabled',
      label: '자동 답장',
      help: '평소 모드에서 내가 보내면 잠시 뒤 상대가 짧게 답합니다.',
    },
  ]
}

function isRoomKind(value: string): value is RoomKind {
  return KIND_OPTIONS.some((o) => o.value === value)
}

function roomKindOf(value: string): RoomKind {
  if (!isRoomKind(value)) throw new Error('종류를 고르세요')
  return value
}

/** 사람 → 방 참여자(RoomMember 에는 kind 가 없다 — docs/api/edit.md 6절) */
function toMember({ id, name, avatar }: PersonRef): RoomMember {
  return { id, name, avatar }
}

/** 참여자 목록이 없는 방(예시 데이터)의 1:1 상대. 친구가 지워졌으면 방 이름·그림으로 보인다(id 는 그대로라 저장해도 상대가 남는다) */
function partnerOf(room: ChatRoom, friends: ReadonlyMap<string, Friend>): PersonRef[] {
  if (!room.friendId) return []
  const friend = friends.get(room.friendId)
  return [
    friend
      ? friendRef(friend)
      : {
          id: room.friendId,
          name: room.title,
          avatar: room.avatar,
          kind: 'other',
        },
  ]
}

/**
 * 방 → 시트 값. friends = 참여자·1:1 상대 가운데 저장소에 있는 친구(사람 줄의 "친구 / 친구 아님" 표시).
 * 참여자 목록이 없는 방(예시 데이터)은 1:1 상대(friendId)를 참여자로 보인다.
 */
export function toRoomView(room: ChatRoom, friends: ReadonlyMap<string, Friend>): RoomView {
  const members: PersonRef[] = room.members
    ? room.members.map((m) => ({
        ...m,
        kind: friends.has(m.id) ? 'friend' : 'other',
      }))
    : partnerOf(room, friends)
  return {
    title: room.title,
    kind: room.kind,
    members,
    avatar: room.avatar,
    memberCount: room.memberCount ?? 0,
    muted: room.muted ?? false,
    unreadCount: room.unreadCount,
    bot: { enabled: room.bot?.enabled ?? false },
  }
}

/**
 * 시트 값 → updateRoom 에 넘길 칸. undefined 인 칸은 지운다(updateRoom 의 약속). 아무것도 고치지 않고 저장하면 보이는 것은 그대로다.
 * - 이름: 비우면(공백만이어도) 참여자 이름을 ", " 로 잇는다. 적은 이름은 앞뒤 공백까지 그대로 둔다.
 * - 1:1 상대(friendId): 1:1 방이면 참여자 가운데 지금 상대 또는 첫 친구. 상대를 목록에서 빼면 없앤다.
 *   다른 종류의 방에서는 건드리지 않는다(종류를 1:1 로 되돌려도 상대가 남는다).
 * - 자동 답장: 답장 문장·간격(예시 데이터에 적어 둔 것)은 그대로 두고 켜고 끄기만 바꾼다. 없던 설정을 꺼진 채 만들지 않는다.
 */
export function toRoomPatch(v: RoomView, room: Pick<ChatRoom, 'bot' | 'friendId'>): Partial<Omit<ChatRoom, 'id'>> {
  const kind = roomKindOf(v.kind)
  const members = v.members.map(toMember)
  const title = v.title.trim() === '' ? members.map((m) => m.name).join(', ') : v.title
  if (title === '') throw new Error('이름을 적거나 참여자를 고르세요')
  const patch: Partial<Omit<ChatRoom, 'id'>> = {
    title,
    kind,
    avatar: v.avatar,
    members: members.length > 0 ? members : undefined,
    memberCount: v.memberCount > 0 ? v.memberCount : undefined,
    muted: v.muted ? true : undefined,
    unreadCount: v.unreadCount,
    bot: room.bot || v.bot.enabled ? { ...room.bot, enabled: v.bot.enabled } : undefined,
  }
  if (kind === 'direct') {
    const current = v.members.find((p) => p.id === room.friendId)
    patch.friendId = (current ?? v.members.find((p) => p.kind === 'friend'))?.id
  }
  return patch
}

/** 그 친구와의 1:1 방(openDirectRoom 과 같은 찾기. 그 함수는 없으면 방을 만들어 버리므로 찾기만 따로 한다) */
function findDirectRoom(friendId: string): Promise<ChatRoom | undefined> {
  return db.rooms
    .where('friendId')
    .equals(friendId)
    .filter((r) => r.kind === 'direct')
    .first()
}

/**
 * 새 방 시트 값 → 방 id. 1:1 은 같은 친구와의 1:1 방이 있으면 그 방 id(새로 만들지 않는다 — 같은 상대의 방이 둘이면
 * 친구 시트의 "1:1 채팅" 과 목록이 서로 다른 방을 가리킨다). createRoom 은 이런 확인을 하지 않는다(docs/api/data.md E2).
 * 돌려주는 두 번째 값: 이미 있던 방인가.
 */
export async function createOrFindRoom(v: NewRoomView): Promise<{ id: string; existed: boolean }> {
  const kind = roomKindOf(v.kind)
  const members = v.members.map(toMember)
  // 비운 이름(공백만이어도)은 createRoom 이 채운다. 적은 이름은 그대로
  const title = v.title.trim() === '' ? undefined : v.title
  if (kind === 'direct') {
    const [partner, ...rest] = v.members
    if (!partner) throw new Error('1:1 상대를 고르세요')
    if (rest.length > 0) throw new Error('1:1 은 상대 한 사람만 고르세요')
    if (partner.kind === 'friend') {
      const existing = await findDirectRoom(partner.id)
      if (existing) return { id: existing.id, existed: true }
      // 이름·그림을 비우면 상대 친구의 것(친구 이름을 고치면 방 이름도 따라간다 — updateFriend)
      return {
        id: await createRoom({ kind, friendId: partner.id, members, title }),
        existed: false,
      }
    }
    // 친구가 아닌 상대: 이름은 그 사람 이름, 그림은 createRoom 이 참여자 그림(그 사람 그림)으로 채운다
    return {
      id: await createRoom({ kind, members, title: title ?? partner.name }),
      existed: false,
    }
  }
  if (title === undefined && members.length === 0) throw new Error('이름을 적거나 참여자를 고르세요')
  return {
    id: await createRoom({
      kind,
      members: members.length > 0 ? members : undefined,
      title,
    }),
    existed: false,
  }
}

/** 시트를 여는 순간의 방과 그 방에 걸린 친구들을 읽는다(없는 방이면 undefined) */
async function loadRoom(roomId: string): Promise<{ room: ChatRoom; friends: Map<string, Friend> } | undefined> {
  const room = await db.rooms.get(roomId)
  if (!room) return undefined
  const ids = [...new Set([...(room.members ?? []).map((m) => m.id), ...(room.friendId ? [room.friendId] : [])])]
  const found = await db.friends.bulkGet(ids)
  const friends = new Map<string, Friend>()
  for (const f of found) if (f) friends.set(f.id, f)
  return { room, friends }
}

/**
 * 방 시트를 연다(편집 모드의 채팅 목록 줄 연필, 채팅방 상단바 연필).
 * 저장소에서 방을 읽은 뒤 열리므로 아주 잠깐 늦게 뜬다. 없는 방이면 알림만 띄운다.
 * 읽는 동안 또 누르면(연필 빠르게 두 번) 버린다 — openAfterLoad.
 */
export function openRoomSheet(roomId: string, options: RoomSheetOptions = {}): void {
  const { onEnter } = options
  void openAfterLoad(
    () => loadRoom(roomId),
    ({ room, friends }) =>
      openEditSheet<RoomView>({
        title: '채팅방',
        value: toRoomView(room, friends),
        fields: roomFields(room.id),
        onSave: (v) => updateRoom(room.id, toRoomPatch(v, room)),
        onDelete: () => deleteRoom(room.id),
        deleteMessage: '채팅방과 그 안의 메시지를 모두 지웁니다. 되돌릴 수 없습니다.',
        actions: onEnter ? [{ label: '들어가기', onPress: () => onEnter(room.id) }] : undefined,
        testId: 'edit-sheet-room',
      }),
    { missing: '없는 채팅방입니다', fail: '채팅방을 읽지 못했습니다' },
  )
}

/** 새 방 시트를 연다(편집 모드의 채팅 탭 "+"). 저장하면 방을 만들고, 시트가 닫힌 뒤 onEnter 로 그 방에 들어간다 */
export function openNewRoomSheet(options: RoomSheetOptions = {}): void {
  let made: { id: string; existed: boolean } | undefined
  openEditSheet<NewRoomView>({
    title: '새 채팅방',
    value: { kind: 'direct', members: [], title: '' },
    fields: [KIND_FIELD, membersField(undefined, NEW_MEMBERS_HELP), TITLE_FIELD],
    onSave: async (v) => {
      made = await createOrFindRoom(v)
    },
    afterSave: () => {
      if (!made) return
      if (made.existed) toast('이미 있는 1:1 채팅방으로 들어갑니다')
      options.onEnter?.(made.id)
    },
    testId: 'edit-sheet-room-new',
  })
}
