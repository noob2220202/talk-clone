/**
 * 브라우저 저장소(IndexedDB). 서버 대신 여기에 데이터를 두고 읽고 쓴다.
 * 사용법 근거: app/node_modules/dexie/README.md 의 "Database declaration" 예(EntityTable), dexie.d.ts.
 */
import { Dexie, type EntityTable } from 'dexie'
import type { ChatRoom, Friend, Me, Message, Post, RecentSearch } from '@/data/types'

/** 저장소 안의 기록(예시 데이터를 어느 판으로 심었는지 등) */
export interface MetaRow {
  key: string
  value: string
}

/**
 * 설정 한 줄(키 → 값). 지금 쓰는 키는 data/settings.ts 의 SETTING_KEYS(데이터 종류 dataset, 시계 상태 clock).
 * 값의 모양은 키마다 다르므로 unknown 으로 두고, 읽는 쪽(settings.ts)이 모양을 확인한다.
 */
export interface SettingRow {
  key: string
  value: unknown
}

/**
 * 화면 내용 덮어쓰기 한 줄. key 는 `<묶음>.<항목>`(예 'chats.adCards', 'chrome.tabBadges'),
 * value 는 그 묶음 content.ts 의 기본값과 같은 모양이다(data/content.ts 의 useContent).
 */
export interface ContentRow {
  key: string
  value: unknown
}

/** 사용자가 고른 사진 한 장(긴 변 1280px 로 줄인 것). 데이터에는 'img:<id>' 참조만 적는다(data/images.ts) */
export interface ImageRow {
  id: string
  blob: Blob
  /** 줄인 뒤의 크기(px). 그림을 읽지 못하는 곳(테스트 등)에서 넣었으면 없다 */
  width?: number
  height?: number
  createdAt: number
}

export const DB_NAME = 'talk-clone'

export const db = new Dexie(DB_NAME) as Dexie & {
  meta: EntityTable<MetaRow, 'key'>
  me: EntityTable<Me, 'id'>
  friends: EntityTable<Friend, 'id'>
  rooms: EntityTable<ChatRoom, 'id'>
  messages: EntityTable<Message, 'id'>
  posts: EntityTable<Post, 'id'>
  recentSearches: EntityTable<RecentSearch, 'id'>
  settings: EntityTable<SettingRow, 'key'>
  content: EntityTable<ContentRow, 'key'>
  images: EntityTable<ImageRow, 'id'>
}

// 표와 색인. 첫 칸이 기본 키, "++" 는 자동 증가.
// 색인을 바꾸면 version 숫자를 올린다(예시 데이터만 바뀐 경우는 seed/index.ts 의 SEED_VERSION).
db.version(1).stores({
  meta: 'key',
  me: 'id',
  friends: 'id, phone, addedAt, profileUpdatedAt',
  // lastMessageAt 이 없는 방(대화가 없는 방)은 이 색인에 들어가지 않는다 → 목록 정렬에서 자연히 빠진다.
  rooms: 'id, kind, friendId, lastMessageAt',
  // 같은 시각의 메시지는 색인 안에서 기본 키(id) 순서로 놓이므로 보낸 순서가 유지된다.
  messages: '++id, roomId, [roomId+createdAt]',
})
// 2판: 소식 게시물과 최근 검색어 표를 더했다. 앞 판의 표는 그대로다(Dexie 는 바뀐 표만 적으면 된다).
db.version(2).stores({
  posts: 'id, authorId, createdAt',
  recentSearches: 'id, searchedAt',
})
// 3판(편집 단계): 설정·화면 내용 덮어쓰기·사진 표를 더했다. 앞 판의 표와 색인은 그대로다.
// 사진(Blob)은 색인하지 않는다(색인에는 키로 쓸 수 있는 값만 들어간다).
db.version(3).stores({
  settings: 'key',
  content: 'key',
  images: 'id',
})

declare global {
  interface Window {
    /**
     * 개발 모드(import.meta.env.DEV)에서만 있는 저장소 손잡이. 검증할 때 개발자 도구나 캡처 도구의 --eval 로 읽고 쓴다.
     * 예) await __talkDb.rooms.get('general') / await __talkDb.friends.where('phone').equals('01000000001').first()
     * 내용을 바꿀 때는 방의 파생 값(last 등)을 함께 고쳐 주는 window.__talkEdit(data/edit) 를 쓰는 편이 낫다.
     */
    __talkDb?: typeof db
  }
}

// 배포판에는 넣지 않는다(빌드할 때 import.meta.env.DEV 가 false 로 바뀌어 이 줄이 빠진다).
if (import.meta.env.DEV) window.__talkDb = db
