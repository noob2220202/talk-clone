import { openEditSheet } from '@/components/edit/editSheets'
import { EDIT_COUNT_MAX } from '@/components/edit/editTheme'
import type { Field } from '@/components/edit/editTypes'
import { resetContentAction } from '@/components/edit/resetContentAction'
import type { AvatarSpec } from '@/data/avatar'
import { setContent } from '@/data/edit'
import { newId } from '@/data/newId'
import { now } from '@/lib/clock'
import { OPEN_ROOMS_KEY, type OpenMessage, type OpenRoom } from '@/screens/room-open/content'

/*
 * 오픈채팅방의 편집 시트(docs/EDITING.md 1절 — 데이터 층에 오픈채팅이 없어 content 표 'now.openRooms' 에 방 전체를 둔다).
 *   openOpenRoomSheet(room, rooms)        상단바 연필: 방 이름·인원 수·"공유하기" 줄·색·들어갈 때 뜨는 창·↳ 단추·운영정책 상자, 삭제
 *   openOpenMessageSheet(room, m, rooms)  편집 모드에서 말풍선·안내 줄을 누르면: 글 하나 고치기·삭제
 *   openNewOpenMessageSheet(room, rooms)  편집 모드의 "+": 새 글(시각은 지금, 보낸 사람은 마지막 글의 사람)
 *   newOpenRoom(title, memberCount)       지금 탭 줄 시트의 "새 오픈채팅방 만들어 잇기"가 쓰는 빈 방
 * 저장은 늘 방 목록 전체를 한 번에 쓴다(읽을 때 sanitizeOpenRooms 가 틀린 칸을 고친다).
 */

type RoomView = Omit<OpenRoom, 'id' | 'messages'>

const ROOM_FIELDS: Field[] = [
  { kind: 'text', key: 'title', label: '방 이름', help: '넘치면 "…".' },
  { kind: 'number', key: 'memberCount', label: '인원 수', min: 0, max: EDIT_COUNT_MAX, help: '0 이면 이름 뒤 숫자가 없습니다.' },
  { kind: 'toggle', key: 'share', label: '이름 아래 "공유하기" 줄', help: '켜면 이름이 위로 올라가 두 줄이 됩니다.' },
  {
    kind: 'select',
    key: 'theme',
    label: '방 색',
    options: [
      { value: 'green', label: '초록' },
      { value: 'purple', label: '보라' },
    ],
  },
  {
    kind: 'select',
    key: 'state',
    label: '들어가면 뜨는 창',
    options: [
      { value: 'kicked', label: '채팅방 참여 허용(내보내진 방)' },
      { value: 'deleted', label: '채팅방이 없습니다(없어진 방)' },
    ],
  },
  { kind: 'toggle', key: 'commentsButton', label: '오른쪽 위 ↳ 단추' },
  { kind: 'toggle', key: 'notice', label: '맨 위 운영정책 안내 상자', help: '첫 날짜 줄 아래에 보입니다(글이 없으면 보이지 않음).' },
]

function save(rooms: readonly OpenRoom[]): Promise<void> {
  return setContent(OPEN_ROOMS_KEY, rooms)
}

export function openOpenRoomSheet(room: OpenRoom, rooms: readonly OpenRoom[]): void {
  const { id: _id, messages: _messages, ...view } = room
  openEditSheet<RoomView>({
    title: '오픈채팅방',
    value: view,
    fields: ROOM_FIELDS,
    onSave: (v) => save(rooms.map((r) => (r.id === room.id ? { ...r, ...v } : r))),
    onDelete: () => save(rooms.filter((r) => r.id !== room.id)),
    deleteMessage: '방과 그 안의 글이 모두 지워집니다. 이 방에 이어 둔 지금 탭 줄은 눌러도 아무 일이 없게 됩니다.',
    actions: [resetContentAction(OPEN_ROOMS_KEY, '오픈채팅방 모두 기본값으로')],
    testId: 'edit-sheet-room-open',
  })
}

type MessageView = Omit<OpenMessage, 'id'>

const MESSAGE_FIELDS: Field[] = [
  {
    kind: 'select',
    key: 'kind',
    label: '종류',
    options: [
      { value: 'text', label: '말풍선' },
      { value: 'system', label: '가운데 안내 줄' },
    ],
  },
  { kind: 'text', key: 'sender', label: '보낸 사람 이름', help: '비우면 나(오른쪽 노란 말풍선). 가운데 안내 줄에는 쓰지 않습니다.' },
  { kind: 'avatar', key: 'avatar', label: '보낸 사람 그림' },
  { kind: 'toggle', key: 'host', label: '방장 표시(그림 오른쪽 아래 파란 왕관)' },
  { kind: 'text', key: 'text', label: '글', multiline: true },
  {
    kind: 'datetime',
    key: 'at',
    label: '보낸 시각',
    help: '방 안은 이 시각 순서입니다. 같은 사람이 같은 분에 연달아 보낸 글은 한 묶음(그림·이름은 첫 글, 시각은 마지막 글에만).',
  },
  { kind: 'text', key: 'commentTo', label: '댓글: 원래 글을 쓴 사람', help: '비우면 댓글이 아닙니다. 머리줄은 "[이름]에게 댓글" — 내 글에 단 댓글이면 "나".' },
  { kind: 'text', key: 'quote', label: '댓글: 원래 글(한 줄, 넘치면 "…")' },
  { kind: 'number', key: 'comments', label: '말풍선 아래 "댓글 N" 숫자', min: 0, max: EDIT_COUNT_MAX, help: '0 이면 없습니다.' },
]

function withMessages(rooms: readonly OpenRoom[], roomId: string, change: (messages: OpenMessage[]) => OpenMessage[]): OpenRoom[] {
  return rooms.map((r) => (r.id === roomId ? { ...r, messages: change(r.messages) } : r))
}

export function openOpenMessageSheet(room: OpenRoom, message: OpenMessage, rooms: readonly OpenRoom[]): void {
  const { id: _id, ...view } = message
  openEditSheet<MessageView>({
    title: message.kind === 'system' ? '안내 줄' : '오픈채팅 글',
    value: view,
    fields: MESSAGE_FIELDS,
    onSave: (v) => save(withMessages(rooms, room.id, (list) => list.map((m) => (m.id === message.id ? { ...v, id: message.id } : m)))),
    onDelete: () => save(withMessages(rooms, room.id, (list) => list.filter((m) => m.id !== message.id))),
    testId: 'edit-sheet-room-open-message',
  })
}

const NEW_AVATAR: AvatarSpec = { kind: 'default', tone: 'blue' }

export function openNewOpenMessageSheet(room: OpenRoom, rooms: readonly OpenRoom[]): void {
  // 이어 쓰기 편하게 마지막 말풍선의 사람으로 시작한다(없으면 나)
  const last = room.messages.filter((m) => m.kind === 'text').at(-1)
  openEditSheet<MessageView>({
    title: '새 오픈채팅 글',
    value: {
      kind: 'text',
      sender: last?.sender ?? '',
      avatar: last?.avatar ?? NEW_AVATAR,
      host: last?.host ?? false,
      text: '',
      at: now(),
      commentTo: '',
      quote: '',
      comments: 0,
    },
    fields: MESSAGE_FIELDS,
    onSave: (v) => save(withMessages(rooms, room.id, (list) => [...list, { ...v, id: newId('open-msg') }])),
    testId: 'edit-sheet-room-open-new-message',
  })
}

/** 지금 탭 줄에서 새로 만드는 방: 글 없음, 초록·내보내진 방(기준의 첫 방과 같은 꼴), 이름·인원 수는 줄의 것 */
export function newOpenRoom(title: string, memberCount: number): OpenRoom {
  return {
    id: newId('open'),
    title,
    memberCount,
    share: false,
    theme: 'green',
    state: 'kicked',
    commentsButton: false,
    notice: false,
    messages: [],
  }
}
