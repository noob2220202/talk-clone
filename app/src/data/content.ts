/**
 * 화면 내용(광고·배너·탭 배지 등) 덮어쓰기. docs/EDITING.md 1절 "화면 내용", 2.2절.
 *
 * 기본값은 각 화면 폴더의 content.ts 에 있고, 사용자가 바꾼 값만 저장소 표 content 에 `<묶음>.<항목>` 키로 둔다.
 *   const cards = useContent('chats.adCards', CHAT_AD_CARDS)   // 바꾼 값이 없으면 CHAT_AD_CARDS 그대로
 *
 * 왜 메모리 사본(cache)을 두나: 저장소 읽기는 비동기라, 훅이 매번 저장소를 읽으면 첫 그림에서 기본값이 잠깐 보였다가 바뀐다
 * (예: 지금 배지를 0 으로 숨겨도 앱을 열 때 25 가 깜빡인다). content 표는 작으므로 첫 화면 전에(prepareData) 통째로 읽어 두고,
 * 표가 바뀌면(이 탭의 쓰기·백업 가져오기·다른 탭) Dexie liveQuery 가 알려 줄 때 사본을 새로 만든다.
 */
import { liveQuery } from 'dexie'
import { useSyncExternalStore } from 'react'
import { db, type ContentRow } from '@/data/db'
import { markUserData } from '@/data/settings'

let cache: ReadonlyMap<string, unknown> = new Map()
const listeners = new Set<() => void>()
let syncing = false

function publish(rows: ContentRow[]): void {
  cache = new Map(rows.map((row) => [row.key, row.value]))
  for (const listener of [...listeners]) listener()
}

/** 표가 바뀔 때마다 사본을 새로 만든다(한 번만 시작한다) */
function startSync(): void {
  if (syncing) return
  syncing = true
  liveQuery(() => db.content.toArray()).subscribe({ next: publish, error: () => undefined })
}

function subscribe(listener: () => void): () => void {
  startSync()
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

/** 첫 화면 전에 content 표를 읽어 둔다(prepareData 가 부른다). 그 뒤로는 바뀔 때마다 저절로 따라간다 */
export async function loadContentCache(): Promise<void> {
  publish(await db.content.toArray())
  startSync()
}

/**
 * 저장된 값이 기본값과 같은 모양인지 대강 본다(모양이 틀린 값으로 화면이 깨지지 않게).
 * 배열인지·자료형(문자열·숫자·객체…)이 같은지만 본다.
 * null 은 어느 쪽이든 받는다: 기본값의 형이 `X | null` 인 내용(검색 광고 SEARCH_AD, 홍보 말풍선 PROMO_TOOLTIP 등)은
 * null 로 "숨김"을 나타낸다. 그래서 형에 null 이 없는 키에는 null 을 저장하지 않는다(docs/api/data.md E3).
 */
function fitsDefaults(value: unknown, defaults: unknown): boolean {
  if (value === null || defaults === null) return true
  if (Array.isArray(value) !== Array.isArray(defaults)) return false
  return typeof value === typeof defaults
}

/** 지금 값(훅 밖에서, 예: 편집 시트를 열 때). 바꾼 값이 없으면 defaults */
export function readContent<T>(key: string, defaults: T): T {
  const stored = cache.get(key)
  return stored !== undefined && fitsDefaults(stored, defaults) ? (stored as T) : defaults
}

/**
 * 화면 내용을 읽는 훅. 바꾼 값이 없으면 defaults(그 묶음 content.ts 의 값)를 그대로 돌려준다.
 * 바꾸거나 되돌리면 다시 그린다. defaults 는 매번 같은 객체(모듈 상수)를 넘기면 된다.
 */
export function useContent<T>(key: string, defaults: T): T {
  const stored = useSyncExternalStore(subscribe, () => cache.get(key))
  return stored !== undefined && fitsDefaults(stored, defaults) ? (stored as T) : defaults
}

/** 화면 내용을 바꾼다. value 는 그 묶음 content.ts 의 기본값과 같은 모양이어야 한다(사진은 'img:<id>' 참조로) */
export async function setContent(key: string, value: unknown): Promise<void> {
  if (value === undefined) throw new Error('setContent: 값이 없습니다(기본값으로 되돌리려면 resetContent)')
  await db.transaction('rw', db.content, db.settings, async () => {
    await db.content.put({ key, value })
    await markUserData()
  })
}

/** 기본값으로 되돌린다(바꾼 값을 지운다) */
export async function resetContent(key: string): Promise<void> {
  await db.transaction('rw', db.content, db.settings, async () => {
    await db.content.delete(key)
    await markUserData()
  })
}
