/**
 * 예시 데이터(지금의 더미, 홍길동)를 저장소에 심는다.
 * 저장소에 적힌 판(meta 'seed')이 지금 판(seedKey)과 같거나 사용자 데이터·빈 계정이면 아무것도 하지 않는다.
 * 예시 데이터의 판이 다르거나(또는 아무것도 없거나) force 면 모두 지우고 다시 심는다.
 * 읽고·지우고·심는 일을 한 트랜잭션에서 하므로, 탭 두 개가 동시에 열려도 두 번 심기거나 반쯤 심긴 채로 남지 않는다.
 * 처음 열 때 언제 심을지는 bootstrap.ts 가 정한다(사용자 데이터 'user' 는 심지 않는다 — docs/EDITING.md 2.5절).
 */
import { db } from '@/data/db'
import { buildSeed, seedKey, type SeedState } from '@/data/seed'
import { readDataset, writeDataset } from '@/data/settings'
import { now as clockNow } from '@/lib/clock'

/** meta 표에서 예시 데이터의 판 이름(seedKey)을 적어 두는 키 */
export const SEED_META_KEY = 'seed'

/**
 * 사람이 만든 내용이 든 표. 예시 데이터나 빈 계정으로 바꿀 때 비운다(사진·화면 내용 덮어쓰기도 함께).
 * 설정(settings: 시계 등)과 기록(meta)은 여기 없다.
 */
export function contentTables() {
  return [db.me, db.friends, db.rooms, db.messages, db.posts, db.recentSearches, db.content, db.images]
}

/**
 * 내용 표를 비우고 예시 데이터를 넣은 뒤 판 이름과 데이터 종류('sample')를 적는다.
 * 트랜잭션 안에서 부른다(그 트랜잭션에 contentTables()·db.meta·db.settings 가 있어야 한다).
 * at: 예시 데이터의 '지금'. 더미의 시각은 이 시각 기준 "며칠 전 몇 시"로 정해진다.
 */
export async function writeSampleData(state: SeedState, at: number): Promise<void> {
  const data = buildSeed(at, state)
  await Promise.all(contentTables().map((table) => table.clear()))
  await db.me.add(data.me)
  await db.friends.bulkAdd(data.friends)
  await db.rooms.bulkAdd(data.rooms)
  await db.messages.bulkAdd(data.messages)
  await db.posts.bulkAdd(data.posts)
  await db.recentSearches.bulkAdd(data.recentSearches)
  await db.meta.put({ key: SEED_META_KEY, value: seedKey(state) })
  await writeDataset('sample')
}

/**
 * 심었으면 true, 그냥 두었으면 false.
 * force 가 아니면 이미 같은 판이 있을 때, 그리고 사용자 데이터('user')·빈 계정('empty')일 때 그냥 둔다
 * (앱이 스스로 사용자 데이터를 지우지 않는다 — docs/EDITING.md 1절 "데이터 보호". 판이 옛것이어도 마찬가지다).
 * force 는 사용자가 확인한 "예시 데이터 불러오기"(loadSampleData)만 쓴다. 개발 중 다시 심기는 주소 뒤 ?reseed.
 */
export async function seedIfNeeded(options: { state?: SeedState; force?: boolean; now?: number } = {}): Promise<boolean> {
  const { state = 'screenshot', force = false, now = clockNow() } = options
  return db.transaction('rw', [db.meta, db.settings, ...contentTables()], async () => {
    if (!force) {
      const current = await db.meta.get(SEED_META_KEY)
      if (current?.value === seedKey(state)) return false
      const dataset = await readDataset()
      if (dataset === 'user' || dataset === 'empty') return false
    }
    await writeSampleData(state, now)
    return true
  })
}
