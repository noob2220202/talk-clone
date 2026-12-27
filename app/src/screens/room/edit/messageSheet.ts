import { openEditSheet } from '@/components/edit/editSheets'
import type { Field, PersonRef } from '@/components/edit/editTypes'
import { openAfterLoad } from '@/components/edit/openAfterLoad'
import { SYSTEM_SENDER } from '@/components/edit/people'
import type { AvatarSpec } from '@/data/avatar'
import { db } from '@/data/db'
import { addMessage, deleteMessage, getImageSize, updateMessage } from '@/data/edit'
import { ME_ID, type Friend, type Me, type Message, type MessageKind } from '@/data/types'
import { openRoomArtSheet } from '@/screens/room/art'
import { EMOTICON_LABEL, EMOTICONS } from '@/screens/room/emoticons'
import { personOfMessage, senderFieldsOf } from '@/screens/room/edit/roomPeople'

/*
 * 채팅방 편집 시트들(docs/EDITING.md 4절 room). 모양은 공용 편집 시트(openEditSheet)이고 여기서는 필드 목록과 값 바꾸기만 정한다.
 *
 *   openMessageSheet(message, fallback)   말풍선을 누르면: 종류·글·보낸 사람·시각·이모티콘·사진·공감·답장·읽음 숫자·삭제
 *   openNewSystemSheet(roomId, text)      "안내" 칩: 가운데 작은 글(안내 문구)을 지금 시각에 더한다
 *   openEmoticonSendSheet(roomId, who)    편집 모드의 이모티콘 단추: 고른 사람이 이모티콘을 보낸다
 *
 * - 시트는 저장된 꼴(Message)이 아니라 고치기 쉬운 꼴(MessageView)로 바꿔 넘기고, 저장할 때 되돌린다(docs/api/edit.md 5절).
 * - 날짜 구분선·시각 묶음·목록 미리보기는 저장된 메시지에서 다시 계산되므로 여기서 다루지 않는다(rows.ts, data/roomSummary.ts).
 * - 쓰기는 @/data/edit 의 함수로만 한다. 메시지를 읽는 것은 시트를 여는 순간 한 번이다(시트는 그 복사본을 고친다).
 */

/** 말풍선 시트의 "종류". 안내 문구(system)는 따로 연다(보낸 사람이 없는 다른 꼴이라 오가게 하지 않는다) */
const KIND_OPTIONS: { value: MessageKind; label: string }[] = [
  { value: 'text', label: '글' },
  { value: 'emoticon', label: '이모티콘' },
  { value: 'image', label: '사진' },
]

/** 이모티콘 고르기의 선택지: 채팅방이 그리는 그림(작은 그림) + 이름(docs/EDITING.md 4절 room) */
export const EMOTICON_OPTIONS: { value: string; label: string; image?: string }[] = Object.entries(EMOTICONS).map(([key, art]) => ({
  value: key,
  label: EMOTICON_LABEL[key] ?? key,
  // 선명한 그림이 없는 이모티콘(자리표시)은 작은 그림 없이 이름만
  ...(art.src ? { image: art.src } : {}),
}))

/** 처음 고른 이모티콘(종류를 이모티콘으로 바꿀 때도 이 값부터) */
const DEFAULT_EMOTICON = EMOTICON_OPTIONS[0]?.value ?? ''

/** 공감 모양. 데이터의 Reaction.kind 그대로(data/types.ts: 'heart' 빨간 하트, 'laugh' 웃는 얼굴) */
const REACTION_OPTIONS = [
  { value: 'heart', label: '하트' },
  { value: 'laugh', label: '웃는 얼굴' },
]

/** 공감 수·읽음 숫자 칸의 위 끝(정한 값 — 기준에서 본 공감 수는 한 자리, 공감 줄은 넘치면 말줄임) */
const COUNT_MAX = 999

/** 말풍선 시트의 값(고치기 쉬운 꼴) */
export type MessageView = {
  /** MessageKind 가운데 text·emoticon·image */
  kind: string
  text: string
  sender: PersonRef
  createdAt: number
  emoticon: string
  /** 사진 참조('img:<id>'). 없으면 회색 자리만 */
  photo: string | undefined
  reactions: { kind: string; count: number }[]
  /** 답장 인용의 이름·글. 글이 비면 답장이 아니다 */
  replyName: string
  replyText: string
  /** 읽음 숫자 자동(unreadOverride 없음) */
  readAuto: boolean
  /** 직접 정한 읽음 숫자(readAuto 가 꺼졌을 때) */
  unread: number
}

type SpeechKind = 'text' | 'emoticon' | 'image'

function isSpeechKind(value: string): value is SpeechKind {
  return value === 'text' || value === 'emoticon' || value === 'image'
}

/** 메시지 → 시트 값. sender = 보낸 사람(personOfMessage) */
export function toMessageView(m: Message, sender: PersonRef): MessageView {
  return {
    kind: m.kind,
    text: m.text ?? '',
    sender,
    createdAt: m.createdAt,
    emoticon: m.emoticon ?? DEFAULT_EMOTICON,
    photo: m.image?.src,
    reactions: (m.reactions ?? []).map((r) => ({
      kind: r.kind,
      count: r.count,
    })),
    replyName: m.replyTo?.senderName ?? '',
    replyText: m.replyTo?.text ?? '',
    readAuto: m.unreadOverride === undefined,
    unread: m.unreadOverride ?? 0,
  }
}

/**
 * 사진 칸 → Message.image. 사진을 새로 골랐으면 그 크기(size, getImageSize)로, 그대로면 원래 값을 둔다.
 * 사진을 지우면 크기만 남겨 같은 비율의 회색 자리를 그린다(예시 데이터의 사진과 같은 꼴). 크기를 모르면 0 → 기본 비율(PhotoView).
 */
function imageOf(photo: string | undefined, original: Message['image'], size: { width: number; height: number } | undefined): Message['image'] {
  if (photo === undefined) return original ? { width: original.width, height: original.height } : undefined
  if (original && photo === original.src) return original
  const s = size ?? original
  return { width: s?.width ?? 0, height: s?.height ?? 0, src: photo }
}

/**
 * 시트 값 → updateMessage 에 넘길 칸(undefined 인 칸은 지운다 — updateMessage 의 약속).
 * - 종류에 맞지 않는 칸(글 메시지의 이모티콘 등)은 지운다: 남겨 두면 종류를 다시 바꿨을 때 예전 값이 되살아나 헷갈린다.
 * - 보낸 사람은 바뀌었을 때만 쓴다. 그대로면 메시지의 이름·그림 칸을 건드리지 않는다
 *   (예시 데이터의 1:1 상대 메시지는 이 칸이 비어 있어 친구 이름을 따라 그린다 — 그 성질을 지킨다).
 * size = 새로 고른 사진의 크기(onSave 가 getImageSize 로 읽어 넘긴다)
 */
export function toMessagePatch(v: MessageView, original: Message, size?: { width: number; height: number }): Partial<Omit<Message, 'id'>> {
  if (!isSpeechKind(v.kind)) throw new Error('종류를 고르세요')
  const kind = v.kind
  if (kind === 'text' && v.text.trim() === '') throw new Error('글을 적으세요')
  // 이름 없이 원래 글만 적으면 말풍선 위가 "에게 답장" 으로 깨져 보인다(검증 2026-12-10) → 저장 전에 알린다
  if (v.replyText.trim() !== '' && v.replyName.trim() === '') throw new Error('답장의 원래 글쓴이를 적으세요')
  const patch: Partial<Omit<Message, 'id'>> = {
    kind,
    createdAt: v.createdAt,
    text: kind === 'text' ? v.text : undefined,
    emoticon: kind === 'emoticon' ? v.emoticon || DEFAULT_EMOTICON : undefined,
    image: kind === 'image' ? imageOf(v.photo, original.image, size) : undefined,
    // 묶음 사진은 시트에서 고치지 않는다(그대로 둠). 다른 종류로 바꾸면 지운다
    images: kind === 'image' ? original.images : undefined,
    reactions: v.reactions.length > 0 ? v.reactions.map((r) => ({ kind: r.kind, count: r.count })) : undefined,
    replyTo: v.replyText.trim() !== '' ? { senderName: v.replyName.trim(), text: v.replyText } : undefined,
    unreadOverride: v.readAuto ? undefined : v.unread,
  }
  if (v.sender.id !== original.senderId) Object.assign(patch, senderFieldsOf(v.sender))
  return patch
}

/** 말풍선 시트의 필드. roomId: 보낸 사람 고르기가 이 방 사람을 먼저 보인다 */
function messageFields(roomId: string): Field[] {
  return [
    { kind: 'select', key: 'kind', label: '종류', options: KIND_OPTIONS },
    {
      kind: 'text',
      key: 'text',
      label: '글',
      multiline: true,
      help: '종류가 "글"일 때 쓰입니다.',
    },
    {
      kind: 'person',
      key: 'sender',
      label: '보낸 사람',
      includeMe: true,
      allowNew: true,
      roomId,
    },
    {
      kind: 'datetime',
      key: 'createdAt',
      label: '시각',
      help: '시각을 바꾸면 그 자리로 옮겨 갑니다. 날짜 구분선과 시각 묶음은 저절로 다시 짜입니다.',
    },
    {
      kind: 'select',
      key: 'emoticon',
      label: '이모티콘',
      options: EMOTICON_OPTIONS,
      help: '종류가 "이모티콘"일 때 쓰입니다.',
    },
    {
      kind: 'image',
      key: 'photo',
      label: '사진',
      shape: 'rounded',
      help: '종류가 "사진"일 때 쓰입니다. 비우면 회색 자리만 보입니다.',
    },
    {
      kind: 'list',
      key: 'reactions',
      label: '공감',
      item: [
        {
          kind: 'select',
          key: 'kind',
          label: '모양',
          options: REACTION_OPTIONS,
        },
        { kind: 'number', key: 'count', label: '수', min: 1, max: COUNT_MAX },
      ],
      newItem: () => ({ kind: 'heart', count: 1 }),
      help: '말풍선 아래 공감 줄. 비우면 없습니다.',
    },
    {
      kind: 'text',
      key: 'replyName',
      label: '답장: 원래 글을 쓴 사람',
      help: '말풍선 위 인용의 "…에게 답장" 이름.',
    },
    {
      kind: 'text',
      key: 'replyText',
      label: '답장: 원래 글',
      multiline: true,
      help: '적으면 말풍선 위에 인용이 붙습니다. 비우면 답장이 아닙니다.',
    },
    { kind: 'toggle', key: 'readAuto', label: '읽음 숫자 자동' },
    {
      kind: 'number',
      key: 'unread',
      label: '읽음 숫자(자동을 끄면)',
      min: 0,
      max: COUNT_MAX,
      help: '읽음 숫자는 데이터에만 남고 화면에는 그리지 않습니다(기준 자료가 모두 읽힌 상태라 모양을 모름).',
    },
  ]
}

/** 시트를 여는 순간의 메시지·나·보낸 사람 친구를 읽는다(없는 메시지면 undefined) */
async function loadMessage(id: number): Promise<{ message: Message; me: Me | undefined; friends: Map<string, Friend> } | undefined> {
  const message = await db.messages.get(id)
  if (!message) return undefined
  const [me, friend] = await Promise.all([db.me.get(ME_ID), db.friends.get(message.senderId)])
  const friends = new Map<string, Friend>()
  if (friend) friends.set(friend.id, friend)
  return { message, me, friends }
}

/**
 * 말풍선(또는 안내 문구)을 누르면 여는 시트. fallback = 메시지에 이름·그림이 없을 때 화면이 쓰는 값(1:1 상대·방 제목).
 * 저장소에서 메시지를 읽은 뒤 열리므로 아주 잠깐 늦게 뜬다. 그 사이 지워졌으면 알림만 띄운다.
 * 읽는 동안 또 누르면(말풍선 빠르게 두 번) 버린다 — openAfterLoad.
 */
export function openMessageSheet(messageId: number | undefined, fallback: { name: string; avatar: AvatarSpec }): void {
  if (messageId === undefined) return
  const id = messageId
  void openAfterLoad(
    () => loadMessage(id),
    ({ message, me, friends }) => {
      if (message.kind === 'system' || message.senderId === SYSTEM_SENDER) {
        openSystemSheet(id, message)
        return
      }
      openEditSheet<MessageView>({
        title: '메시지',
        value: toMessageView(message, personOfMessage(message, me, friends, fallback)),
        fields: messageFields(message.roomId),
        onSave: async (v) => {
          // 사진을 새로 골랐을 때만 크기를 읽는다(비율용)
          const size = v.photo !== undefined && v.photo !== message.image?.src ? await getImageSize(v.photo) : undefined
          await updateMessage(id, toMessagePatch(v, message, size))
        },
        onDelete: () => deleteMessage(id),
        deleteMessage: '이 메시지를 지웁니다. 되돌릴 수 없습니다.',
        // 이모티콘·웃는 얼굴 공감의 회색 자리표시에 그림을 넣는 시트(art.ts). 같은 이모티콘·공감은 모든 메시지가 같은 그림을 쓴다
        actions: [{ label: '이모티콘·공감 그림', onPress: () => openRoomArtSheet() }],
        testId: 'edit-sheet-message',
      })
    },
    { missing: '없는 메시지입니다', fail: '메시지를 읽지 못했습니다' },
  )
}

type SystemView = { text: string; createdAt: number }

function systemText(v: SystemView): string {
  if (v.text.trim() === '') throw new Error('문구를 적으세요')
  return v.text
}

const SYSTEM_TEXT_FIELD: Field = {
  kind: 'text',
  key: 'text',
  label: '문구',
  multiline: true,
  help: '가운데 작은 글로 보입니다.',
}

/** 안내 문구 시트(문구·시각·삭제) */
function openSystemSheet(id: number, message: Message): void {
  openEditSheet<SystemView>({
    title: '안내 문구',
    value: { text: message.text ?? '', createdAt: message.createdAt },
    fields: [
      SYSTEM_TEXT_FIELD,
      {
        kind: 'datetime',
        key: 'createdAt',
        label: '시각',
        help: '시각을 바꾸면 그 자리로 옮겨 갑니다.',
      },
    ],
    onSave: (v) => updateMessage(id, { text: systemText(v), createdAt: v.createdAt }),
    onDelete: () => deleteMessage(id),
    deleteMessage: '이 안내 문구를 지웁니다. 되돌릴 수 없습니다.',
    testId: 'edit-sheet-system',
  })
}

/** 안내 문구 더하기("안내" 칩). 지금 시각(시계)에 들어간다. text = 처음 채워 둘 문구 */
export function openNewSystemSheet(roomId: string, text: string): void {
  openEditSheet<{ text: string }>({
    title: '안내 문구 더하기',
    value: { text },
    fields: [
      {
        ...SYSTEM_TEXT_FIELD,
        help: '가운데 작은 글로 보입니다. 지금 시각(시각 칩)에 들어갑니다.',
      },
    ],
    onSave: async (v) => {
      await addMessage({
        roomId,
        senderId: SYSTEM_SENDER,
        kind: 'system',
        text: systemText({ text: v.text, createdAt: 0 }),
      })
    },
    testId: 'edit-sheet-system-new',
  })
}

/** 이모티콘 보내기(편집 모드의 이모티콘 단추). who = 지금 보낼 사람(칩). "저장"을 누르면 지금 시각에 보낸다 */
export function openEmoticonSendSheet(roomId: string, who: PersonRef): void {
  openEditSheet<{ emoticon: string }>({
    title: '이모티콘 보내기',
    value: { emoticon: DEFAULT_EMOTICON },
    fields: [
      {
        kind: 'select',
        key: 'emoticon',
        label: '이모티콘',
        options: EMOTICON_OPTIONS,
        help: `"저장"을 누르면 보낼 사람(${who.name || '이름 없음'})이 지금 시각에 보냅니다.`,
      },
    ],
    onSave: async (v) => {
      await addMessage({
        roomId,
        ...senderFieldsOf(who),
        kind: 'emoticon',
        emoticon: v.emoticon || DEFAULT_EMOTICON,
      })
    },
    testId: 'edit-sheet-emoticon',
  })
}
