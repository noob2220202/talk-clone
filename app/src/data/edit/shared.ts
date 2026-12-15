/**
 * 편집 쓰기 함수들이 함께 쓰는 도우미.
 */
import type { Table } from 'dexie'
import { db } from '@/data/db'
import { markUserData } from '@/data/settings'

/**
 * 편집 쓰기 한 번 = 트랜잭션 하나. work 가 고친 것과 "사용자 데이터" 표시(settings 의 dataset = 'user')가 함께 저장되거나
 * 함께 취소된다(중간에 실패하면 아무것도 바뀌지 않는다). 트랜잭션 안에서는 저장소 일만 기다린다(Dexie 규칙: 다른 비동기 일을
 * 기다리면 트랜잭션이 먼저 끝나 버린다).
 */
export function editTransaction<T>(tables: Table[], work: () => Promise<T>): Promise<T> {
  return db.transaction('rw', [...tables, db.settings], async () => {
    const result = await work()
    await markUserData()
    return result
  })
}

/**
 * base 에 patch 를 덮은 새 객체. patch 의 값이 undefined 인 키는 지운다("필드 비우기").
 * 편집 시트는 객체 전체를 넘기기도 하므로 바꾸면 안 되는 키(locked: 기본 키, 계산되는 값)는 patch 에 있어도 무시한다.
 */
export function applyPatch<T extends object>(base: T, patch: object, locked: readonly string[] = []): T {
  const next: Record<string, unknown> = { ...(base as Record<string, unknown>) }
  for (const [key, value] of Object.entries(patch)) {
    if (locked.includes(key)) continue
    if (value === undefined) delete next[key]
    else next[key] = value
  }
  return next as T
}

/** 값이 undefined 인 키를 뺀 사본(저장소에 "없음"을 undefined 가 아닌 "키 없음"으로 두려고) */
export function withoutUndefined<T extends object>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, v]) => v !== undefined)) as T
}

/** 그림 설정(AvatarSpec 등 작은 값)이 같은가 */
export function sameValue(a: unknown, b: unknown): boolean {
  return JSON.stringify(a) === JSON.stringify(b)
}

/** 한 종류의 줄에서 꼭 있어야 하는 칸, 숫자여야 하는 칸, (있으면) 글이어야 하는 칸 */
interface RowRule {
  what: string
  required: readonly string[]
  numbers: readonly string[]
  texts?: readonly string[]
}

/**
 * 저장하기 전에 줄의 모양을 본다(assertRow). 왜: patch 의 undefined 는 "칸 비우기"라서, 메시지의 시각(createdAt)을 비우거나
 * NaN 을 넣으면 그 메시지가 색인([roomId+createdAt])에서 빠져 화면에서 사라진다 — 화면에서 고칠 수도 지울 수도 없게 된다.
 * 게시물(createdAt)·최근 검색어(searchedAt)·친구추가순(addedAt)도 같다. 안 읽은 수가 숫자가 아니면 채팅 배지 합계가 NaN 이 된다.
 * 내 전화번호·이메일은 선택 칸이지만(옛 저장소의 나에는 없다) 있으면 글이어야 한다: 설정 화면이 그대로 글자로 그리고, 빈 글('')은
 * "칸 있음 = 비운 것"으로 옛 화면 내용 값보다 앞선다(screens/settings/account.ts).
 */
export const ROW_RULES = {
  me: { what: '내 프로필', required: ['name', 'talkId', 'avatar'], numbers: [], texts: ['phone', 'email'] },
  friend: { what: '친구', required: ['name', 'avatar', 'addedAt'], numbers: ['addedAt', 'profileUpdatedAt'], texts: ['status'] },
  room: { what: '채팅방', required: ['kind', 'title', 'avatar', 'unreadCount'], numbers: ['unreadCount', 'memberCount'] },
  message: { what: '메시지', required: ['roomId', 'senderId', 'kind', 'createdAt'], numbers: ['createdAt', 'unreadOverride'] },
  post: {
    what: '게시물',
    required: ['authorId', 'kind', 'createdAt', 'photos', 'likeCount', 'commentCount'],
    numbers: ['createdAt', 'likeCount', 'commentCount'],
  },
  recentSearch: { what: '최근 검색어', required: ['query', 'searchedAt'], numbers: ['searchedAt'] },
} as const satisfies Record<string, RowRule>

/** 꼭 있어야 하는 칸이 비었거나 숫자 칸이 숫자가 아니거나 글 칸이 글이 아니면 실패한다(트랜잭션 안에서 부르므로 아무것도 바뀌지 않는다) */
export function assertRow(row: object, rule: RowRule): void {
  const fields = row as Record<string, unknown>
  for (const key of rule.required) {
    if (fields[key] === undefined || fields[key] === null) throw new Error(`${rule.what}: '${key}' 칸은 비울 수 없습니다`)
  }
  for (const key of rule.numbers) {
    if (fields[key] !== undefined && !Number.isFinite(fields[key])) throw new Error(`${rule.what}: '${key}' 칸은 숫자여야 합니다`)
  }
  for (const key of rule.texts ?? []) {
    if (fields[key] !== undefined && typeof fields[key] !== 'string') throw new Error(`${rule.what}: '${key}' 칸은 글이어야 합니다`)
  }
  // 친구의 숨김·차단 상태는 정해진 값만(그 밖의 값이면 목록에서 빠지는지 아닌지가 흐려진다)
  if (rule.what === '친구' && fields.status !== undefined && !['hidden', 'postsHidden', 'blocked'].includes(fields.status as string)) {
    throw new Error(`친구: 'status' 칸은 hidden · postsHidden · blocked 중 하나여야 합니다`)
  }
}
