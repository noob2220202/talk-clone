import { createContext, useCallback, useContext } from 'react'
import { useNavigate } from 'react-router'
import { openEditSheet } from '@/components/edit/editSheets'
import type { Field } from '@/components/edit/editTypes'
import { toast } from '@/components/overlay/toast'
import { DEFAULT_AVATAR, type AvatarSpec } from '@/data/avatar'
import { openDirectRoom } from '@/data/actions'
import { addFriend, deleteFriend, updateFriend } from '@/data/edit'
import type { Friend } from '@/data/types'
import { now } from '@/lib/clock'
import { normalizePhone } from '@/lib/phone'

/*
 * 친구 편집 시트(docs/EDITING.md 4절 friends, 쓰는 법 docs/api/friends.md 2절).
 *   openFriendSheet(friend, goChat)  편집 모드에서 친구 줄(목록·생일·업데이트 프로필)을 누르면
 *   openNewFriendSheet()             편집 모드의 "+" (친구 추가)
 * 내 프로필 시트는 편집 메뉴와 같은 것(openMyProfileSheet, components/edit/editMenuActions.ts)을 쓴다.
 * 고친 값은 @/data/edit 의 쓰기 함수로만 저장한다 → 머리줄 숫자·생일·업데이트 구역·목록 순서가 저절로 따라 바뀐다(읽기 훅이 다시 읽음).
 */

/** 시트 안의 값(글자 칸은 빈 글자 = 없음) */
export type FriendView = {
  name: string
  avatar: AvatarSpec
  statusMessage: string
  birthday: string
  phone: string
  /** 업데이트 프로필에 보이기 */
  updated: boolean
  addedAt: number
}

/** 새 친구의 처음 그림: 그림 없이 만든 사람·방과 같은 값(data 의 DEFAULT_AVATAR). 시트에서 바꾼다 */
export const NEW_FRIEND_AVATAR = DEFAULT_AVATAR

const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]

/**
 * 생일 글 → 'MM-DD'. 빈 글자면 undefined(생일 없음), 알아볼 수 없으면 null.
 * 받는 꼴: 12-25, 12/25, 12.25, 12 25, 1225, 3-1(한 자리도 됨). 2월 29일은 받는다(해마다 오는 날이 아니어도 적을 수 있게).
 */
export function normalizeBirthday(text: string): string | undefined | null {
  const t = text.trim()
  if (t === '') return undefined
  const m = /^(\d{1,2})\s*[-./\s]\s*(\d{1,2})$/.exec(t) ?? /^(\d{2})(\d{2})$/.exec(t)
  if (!m) return null
  const month = Number(m[1])
  const day = Number(m[2])
  if (month < 1 || month > 12 || day < 1 || day > DAYS_IN_MONTH[month - 1]) return null
  return `${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`
}

export function toFriendView(friend: Friend): FriendView {
  return {
    name: friend.name,
    avatar: friend.avatar,
    statusMessage: friend.statusMessage ?? '',
    birthday: friend.birthday ?? '',
    phone: friend.phone ?? '',
    updated: friend.profileUpdatedAt !== undefined,
    addedAt: friend.addedAt,
  }
}

/** 새 친구 시트의 처음 값. 친구가 된 시각은 지금(앱 시계) */
export function newFriendView(at: number): FriendView {
  return { name: '', avatar: NEW_FRIEND_AVATAR, statusMessage: '', birthday: '', phone: '', updated: false, addedAt: at }
}

/**
 * 시트 값 → 저장할 친구 칸. 틀린 값이면 Error(시트가 그 글을 알림으로 보이고 열려 있다).
 * undefined 인 칸은 updateFriend 가 지운다(docs/api/data.md). profileUpdatedAt: 켜 두면 원래 시각을 지키고, 새로 켜면 지금(at).
 */
export function toFriendFields(v: FriendView, previousUpdatedAt: number | undefined, at: number): Omit<Friend, 'id'> {
  const name = v.name.trim()
  if (name === '') throw new Error('이름을 적어 주세요')
  const birthday = normalizeBirthday(v.birthday)
  if (birthday === null) throw new Error('생일은 12-25 꼴(월-일)로 적어 주세요')
  if (!Number.isFinite(v.addedAt)) throw new Error('친구가 된 시각을 골라 주세요')
  return {
    name,
    avatar: v.avatar,
    statusMessage: v.statusMessage.trim() || undefined,
    birthday,
    phone: normalizePhone(v.phone) || undefined,
    profileUpdatedAt: v.updated ? (previousUpdatedAt ?? at) : undefined,
    addedAt: v.addedAt,
  }
}

const FRIEND_FIELDS: Field[] = [
  { kind: 'text', key: 'name', label: '이름' },
  { kind: 'avatar', key: 'avatar', label: '프로필 사진' },
  { kind: 'text', key: 'statusMessage', label: '상태 메시지', placeholder: '없음', help: '이름 아래 회색 줄. 비우면 이름만 한 줄로 보입니다.' },
  { kind: 'text', key: 'birthday', label: '생일', placeholder: '12-25', help: '월-일. 오늘(앱 시계)이면 "생일인 친구"에 나옵니다. 비우면 없음.' },
  { kind: 'text', key: 'phone', label: '전화번호', placeholder: '숫자만', help: '"연락처로 추가"에서 이 번호로 찾습니다.' },
  { kind: 'toggle', key: 'updated', label: '업데이트 프로필에 보이기', help: '켜면 위쪽 "업데이트 프로필" 줄에 빨간 점과 함께 나옵니다.' },
  { kind: 'datetime', key: 'addedAt', label: '친구가 된 시각' },
]

/** 편집 모드에서 친구 줄을 누르면. goChat = "1:1 채팅" 단추(시트가 다 닫힌 뒤 불린다) */
export function openFriendSheet(friend: Friend, goChat: (friendId: string) => void): void {
  openEditSheet<FriendView>({
    title: '친구',
    value: toFriendView(friend),
    fields: FRIEND_FIELDS,
    onSave: (v) => updateFriend(friend.id, toFriendFields(v, friend.profileUpdatedAt, now())),
    onDelete: () => deleteFriend(friend.id),
    deleteMessage: '친구 목록에서 지웁니다. 대화는 남습니다.',
    actions: [{ label: '1:1 채팅', onPress: () => goChat(friend.id) }],
    testId: 'edit-sheet-friend',
  })
}

/** 편집 모드의 "+": 새 친구 */
export function openNewFriendSheet(): void {
  openEditSheet<FriendView>({
    title: '친구 추가',
    value: newFriendView(now()),
    fields: FRIEND_FIELDS,
    onSave: async (v) => {
      await addFriend(toFriendFields(v, undefined, now()))
    },
    testId: 'edit-sheet-friend-new',
  })
}

/**
 * 친구 시트를 여는 함수를 만든다(FriendsTab 이 한 번 부른다). "1:1 채팅": 그 친구와의 1:1 방(없으면 빈 방을 만든다 — 평소 기능의
 * openDirectRoom)으로 들어간다. 친구 탭 위에 쌓으므로 방에서 ← 하면 친구 탭으로 돌아온다.
 */
export function useFriendSheetOpener(): (friend: Friend) => void {
  const navigate = useNavigate()
  return useCallback(
    (friend: Friend) =>
      openFriendSheet(friend, (friendId) => {
        openDirectRoom(friendId).then(
          (roomId) => navigate(`/chat/${roomId}`),
          () => toast('1:1 채팅을 열지 못했습니다'),
        )
      }),
    [navigate],
  )
}

/**
 * 줄들이 쓰는 "친구 시트 열기". FriendsTab 이 useFriendSheetOpener 의 함수를 넣어 준다.
 * 줄마다 useNavigate 를 부르지 않으려는 것이다: useNavigate 는 경로 정보(RouteContext)를 읽어서 주소가 바뀔 때마다
 * (보기 바꾸기·시트 열기) memo 한 줄까지 모두 다시 그리게 된다. 기본값은 "1:1 채팅" 이 아무 일도 하지 않는 시트.
 */
export const FriendSheetContext = createContext<(friend: Friend) => void>((friend) => openFriendSheet(friend, () => undefined))

export function useFriendSheet(): (friend: Friend) => void {
  return useContext(FriendSheetContext)
}
