/**
 * 최근 검색어 편집(검색 화면의 "최근 검색" 칩). 보이는 순서는 검색한 시각(searchedAt)이 최근인 것부터다(useRecentSearches).
 * 그래서 순서를 바꾸는 일 = 시각을 다시 매기는 일이다.
 */
import { db } from '@/data/db'
import { applyPatch, assertRow, editTransaction, ROW_RULES } from '@/data/edit/shared'
import { newId } from '@/data/newId'
import type { RecentSearch } from '@/data/types'
import { now } from '@/lib/clock'

/** 지금 보이는 순서(useRecentSearches 와 같은 읽기) */
function visibleOrder(): Promise<RecentSearch[]> {
  return db.recentSearches.orderBy('searchedAt').reverse().toArray()
}

/**
 * ordered(보이는 순서)대로 시각을 다시 매긴다. 원래 시각들을 큰 것부터 차례로 나눠 주고, 같은 시각이 겹치면 1ms 씩 벌린다
 * (시각이 같으면 순서가 id 에 따라 정해져 버리므로).
 */
async function writeOrder(ordered: RecentSearch[]): Promise<void> {
  const times = ordered.map((r) => r.searchedAt).sort((a, b) => b - a)
  let previous = Infinity
  const updated = ordered.map((r, i) => {
    const searchedAt = Math.min(times[i], previous - 1)
    previous = searchedAt
    return { ...r, searchedAt }
  })
  await db.recentSearches.bulkPut(updated)
}

/** 맨 앞(가장 최근)에 검색어를 더하고 id 를 돌려준다. 시각을 주면 그 시각 자리에 들어간다 */
export async function addRecentSearch(input: { query: string; searchedAt?: number }): Promise<string> {
  return editTransaction([db.recentSearches], async () => {
    const latest = (await visibleOrder())[0]
    // 시계를 지난 시각으로 맞춰 둔 때에도 "더한 것이 맨 앞"이 되게 한다.
    const searchedAt = input.searchedAt ?? Math.max(now(), (latest?.searchedAt ?? -Infinity) + 1)
    const entry: RecentSearch = { id: newId('search'), query: input.query, searchedAt }
    assertRow(entry, ROW_RULES.recentSearch)
    await db.recentSearches.add(entry)
    return entry.id
  })
}

export async function updateRecentSearch(id: string, patch: Partial<Omit<RecentSearch, 'id'>>): Promise<void> {
  await editTransaction([db.recentSearches], async () => {
    const entry = await db.recentSearches.get(id)
    if (!entry) throw new Error(`없는 최근 검색어: ${id}`)
    const next = applyPatch(entry, patch, ['id'])
    assertRow(next, ROW_RULES.recentSearch)
    await db.recentSearches.put(next)
  })
}

export async function deleteRecentSearch(id: string): Promise<void> {
  await editTransaction([db.recentSearches], async () => {
    await db.recentSearches.delete(id)
  })
}

/** 검색어 하나를 보이는 순서의 toIndex 자리(0 = 맨 앞)로 옮긴다. 범위를 넘으면 맨 앞·맨 뒤로 */
export async function moveRecentSearch(id: string, toIndex: number): Promise<void> {
  await editTransaction([db.recentSearches], async () => {
    const list = await visibleOrder()
    const from = list.findIndex((r) => r.id === id)
    if (from < 0) throw new Error(`없는 최근 검색어: ${id}`)
    const [moved] = list.splice(from, 1)
    list.splice(Math.max(0, Math.min(list.length, toIndex)), 0, moved)
    await writeOrder(list)
  })
}

/**
 * 최근 검색어 전체를 이 목록(보이는 순서, 맨 앞 = 가장 최근)으로 바꾼다. 편집 시트의 목록 필드(kind 'list')를 저장할 때 쓴다.
 * 같은 글자의 검색어가 이미 있으면 그 id 를 이어 쓴다. 시각은 지금(시계)부터 1분씩 거슬러 매긴다.
 */
export async function setRecentSearches(queries: string[]): Promise<void> {
  await editTransaction([db.recentSearches], async () => {
    const existing = await visibleOrder()
    const unused = new Map<string, RecentSearch[]>()
    for (const r of existing) unused.set(r.query, [...(unused.get(r.query) ?? []), r])
    const base = now()
    const next = queries.map((query, i): RecentSearch => {
      const reuse = unused.get(query)?.shift()
      return { id: reuse?.id ?? newId('search'), query, searchedAt: base - i * 60_000 }
    })
    await db.recentSearches.clear()
    await db.recentSearches.bulkAdd(next)
  })
}
