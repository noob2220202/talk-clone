/**
 * 통합 검색(video1 t090~t099)에 쓰는 찾기. 채팅방 · 친구(이름) · 메시지(본문)를 찾는다.
 * 맞추는 규칙은 lib/hangul.ts 의 matchesQuery(부분 일치 + 초성).
 * 화면의 "프로필"(친구가 아닌 사람)·"채널"·"예약"·"쇼핑" 결과는 검색 화면의 고정 내용이다. 여기서 다루지 않는다.
 *
 * 채팅방은 제목 또는 마지막 메시지 본문으로 맞춘다. 기준(t092)의 채팅방 결과는 제목에 검색어가 없는 방 하나였다.
 * 기준 앱이 무엇으로 맞췄는지는 미확인이라, 채팅 목록 줄에 보이는 두 가지(제목·미리보기)로 맞추는 규칙을 정했다.
 */
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/data/db'
import type { ChatRoom, Friend, Message } from '@/data/types'
import { matchesQuery, sortByName } from '@/lib/hangul'

export interface SearchResults {
  /** 마지막 메시지가 최근인 순서(채팅 목록과 같은 순서) */
  rooms: ChatRoom[]
  /** 이름 순 */
  friends: Friend[]
  /** 최근 것부터. 글 메시지만 */
  messages: Message[]
  /** messages 의 방(roomId → 방). 결과 줄의 방 이름·그림에 쓴다 */
  messageRooms: Record<string, ChatRoom>
}

const NONE: SearchResults = { rooms: [], friends: [], messages: [], messageRooms: {} }

function roomMatches(room: ChatRoom, q: string): boolean {
  if (matchesQuery(room.title, q)) return true
  return room.last?.kind === 'text' && !!room.last.text && matchesQuery(room.last.text, q)
}

export async function searchAll(query: string): Promise<SearchResults> {
  const q = query.trim()
  if (!q) return NONE
  const [rooms, friends, messages] = await Promise.all([
    // lastMessageAt 색인으로 읽으므로 대화가 없는 방은 빠진다(채팅 목록과 같다).
    db.rooms.orderBy('lastMessageAt').reverse().filter((r) => roomMatches(r, q)).toArray(),
    db.friends.filter((f) => matchesQuery(f.name, q)).toArray(),
    db.messages.filter((m) => m.kind === 'text' && !!m.text && matchesQuery(m.text, q)).toArray(),
  ])
  const roomIds = [...new Set(messages.map((m) => m.roomId))]
  const messageRooms: Record<string, ChatRoom> = {}
  for (const room of await db.rooms.bulkGet(roomIds)) {
    if (room) messageRooms[room.id] = room
  }
  return {
    rooms,
    friends: sortByName(friends, (f) => f.name),
    messages: messages.sort((a, b) => b.createdAt - a.createdAt),
    messageRooms,
  }
}

/** 검색어가 바뀌거나 저장소가 바뀌면 다시 찾는다 */
export function useSearch(query: string): SearchResults {
  return useLiveQuery(() => searchAll(query), [query], NONE)
}
