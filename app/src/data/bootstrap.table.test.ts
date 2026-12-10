/**
 * 처음 열 때 규칙(docs/EDITING.md 2.5절)의 모든 경우를 저장소에 실제로 적용해 본다(planStart 만이 아니라 applyStartRules 로).
 * 빌드 2(배포·개발) × 저장소 6 × 주소 5 = 60 경우.
 * 가장 중요한 약속: 사용자 데이터('user')가 지워지는 것은 "개발 서버 + 주소로 명시(seed=empty·seed=sample·reseed)" 뿐이다.
 */
import { beforeEach, describe, expect, it } from 'vitest'
import { EMPTY_ME, writeEmptyAccount } from '@/data/account'
import { applyStartRules, readStartRequest, type StartAction, type StartRequest } from '@/data/bootstrap'
import { db } from '@/data/db'
import { SEED_VERSION, seedKey } from '@/data/seed'
import { SEED_META_KEY, seedIfNeeded } from '@/data/seeding'
import { readDataset, writeDataset } from '@/data/settings'
import { ME_ID } from '@/data/types'
import { setClockState } from '@/lib/clock'

const OLD_KEY = `v${SEED_VERSION - 1}:screenshot`
/** 저장소에 넣어 두는 표시 친구. 다시 만들어지면(예시·빈 계정) 사라진다 */
const MARKER = { id: 'marker', name: '지켜야 할 친구', avatar: { kind: 'default', tone: 'blue' }, addedAt: 1 } as const

type Store = '비어 있음' | '옛 저장소' | '예시 같은 판' | '예시 다른 판' | '빈 계정' | '사용자 데이터'
type Url = '없음' | 'seed=empty' | 'seed=sample' | 'seedState=video' | 'reseed'

const URLS: Record<Url, Omit<StartRequest, 'dev'>> = {
  없음: { reseed: false, state: 'screenshot' },
  'seed=empty': { seed: 'empty', reseed: false, state: 'screenshot' },
  'seed=sample': { seed: 'sample', reseed: false, state: 'screenshot' },
  'seedState=video': { reseed: false, state: 'video' },
  reseed: { reseed: true, state: 'screenshot' },
}

/** 저장소를 그 상태로 만든다. 예시 데이터는 무거우므로 판 이름·데이터 종류·표시 친구만 둔다(규칙은 이것만 본다) */
async function prepare(store: Store): Promise<void> {
  await db.transaction('rw', db.tables, async () => {
    await Promise.all(db.tables.map((t) => t.clear()))
    if (store === '비어 있음') return
    if (store === '빈 계정') {
      await writeEmptyAccount()
      await db.friends.add(MARKER) // 빈 계정에서 시작해 넣은 것처럼(표시는 그대로 empty)
      return
    }
    await db.me.add({ ...EMPTY_ME, name: '홍길동' })
    await db.friends.add(MARKER)
    const sameVersion = store === '예시 같은 판'
    await db.meta.put({ key: SEED_META_KEY, value: sameVersion ? seedKey('screenshot') : OLD_KEY })
    // 옛 저장소: 편집 단계 전(데이터 종류가 없고 meta 'seed' 만, 판은 옛것).
    // 사용자 데이터는 가장 위험한 경우로: 예시 데이터를 불러와 고쳤고, 그 뒤 예시 데이터의 판이 올라갔다.
    if (store !== '옛 저장소') await writeDataset(store === '사용자 데이터' ? 'user' : 'sample')
  })
}

// 기대: K = 그대로 · S = 예시(스크린샷 상태) · V = 예시(영상 상태) · E = 빈 계정
type Mark = 'K' | 'S' | 'V' | 'E'
const COLUMNS: Url[] = ['없음', 'seed=empty', 'seed=sample', 'seedState=video', 'reseed']
const DEV_TABLE: Record<Store, Mark[]> = {
  //                 없음  empty sample video reseed
  '비어 있음':      ['S', 'E', 'S', 'V', 'S'],
  '옛 저장소':      ['S', 'E', 'S', 'V', 'S'],
  '예시 같은 판':   ['K', 'E', 'K', 'V', 'S'],
  '예시 다른 판':   ['S', 'E', 'S', 'V', 'S'],
  '빈 계정':        ['K', 'K', 'S', 'K', 'S'],
  '사용자 데이터':  ['K', 'E', 'S', 'K', 'S'],
}
// 배포 빌드는 주소 값을 모두 무시한다 → 다섯 칸이 같다. 예시 데이터는 저장된 상태(스크린샷) 그대로 판만 본다.
const PROD_TABLE: Record<Store, Mark> = {
  '비어 있음': 'E',
  '옛 저장소': 'S',
  '예시 같은 판': 'K',
  '예시 다른 판': 'S',
  '빈 계정': 'K',
  '사용자 데이터': 'K',
}

function actionOf(mark: Mark): StartAction {
  if (mark === 'K') return { kind: 'keep' }
  if (mark === 'E') return { kind: 'empty' }
  return { kind: 'sample', state: mark === 'V' ? 'video' : 'screenshot' }
}

const cases: [string, Store, Url, boolean, Mark][] = []
for (const store of Object.keys(DEV_TABLE) as Store[]) {
  COLUMNS.forEach((url, i) => {
    cases.push([`개발 · ${store} · ${url}`, store, url, true, DEV_TABLE[store][i]])
    cases.push([`배포 · ${store} · ${url}`, store, url, false, PROD_TABLE[store]])
  })
}

beforeEach(() => {
  setClockState({ mode: 'real' })
})

describe('처음 열 때: 모든 경우', () => {
  it.each(cases)('%s', async (_name, store, url, dev, mark) => {
    await prepare(store)
    expect(await applyStartRules({ dev, ...URLS[url] })).toEqual(actionOf(mark))
    const marker = await db.friends.get(MARKER.id)
    if (mark === 'K') {
      // 그대로: 표시 친구도 데이터 종류도 남는다(표에서 그대로 두는 저장소는 이 셋뿐이다).
      const kept: Partial<Record<Store, string>> = { '예시 같은 판': 'sample', '빈 계정': 'empty', '사용자 데이터': 'user' }
      expect(marker).toEqual(MARKER)
      expect(await readDataset()).toBe(kept[store])
    } else if (mark === 'E') {
      expect(marker).toBeUndefined()
      expect(await readDataset()).toBe('empty')
      expect(await db.me.toArray()).toEqual([EMPTY_ME])
    } else {
      expect(marker).toBeUndefined()
      expect(await readDataset()).toBe('sample')
      expect((await db.meta.get(SEED_META_KEY))?.value).toBe(seedKey(mark === 'V' ? 'video' : 'screenshot'))
      expect((await db.me.get(ME_ID))?.name).toBe('홍길동')
    }
    // 사용자 데이터가 사라지는 것은 개발 서버에서 주소로 명시했을 때뿐이다.
    if (store === '사용자 데이터') {
      const explicit = dev && (url === 'seed=empty' || url === 'seed=sample' || url === 'reseed')
      expect(marker === undefined).toBe(explicit)
      if (!explicit) expect(await readDataset()).toBe('user')
    }
  })
})

describe('그대로 둘 때 데이터 종류', () => {
  it('옛 저장소를 그대로 둘 때는 예시 데이터로 적어 둔다(같은 판인 옛 저장소)', async () => {
    await prepare('옛 저장소')
    await db.meta.put({ key: SEED_META_KEY, value: seedKey('screenshot') })
    expect(await applyStartRules({ dev: true, ...URLS['없음'] })).toEqual({ kind: 'keep' })
    expect(await readDataset()).toBe('sample')
    expect(await db.friends.get(MARKER.id)).toEqual(MARKER)
  })
  it('표시도 판 이름도 없는데 내 프로필이 있으면 사용자 데이터로 보고 지우지 않는다', async () => {
    await prepare('비어 있음')
    await db.me.add({ ...EMPTY_ME, name: '누군가' })
    await db.friends.add(MARKER)
    for (const dev of [true, false]) {
      expect(await applyStartRules({ dev, ...URLS['없음'] })).toEqual({ kind: 'keep' })
      expect(await db.friends.get(MARKER.id)).toEqual(MARKER)
      expect(await readDataset()).toBe('user')
    }
  })
})

describe('seedIfNeeded(force 없이)도 사용자 데이터·빈 계정을 지우지 않는다', () => {
  it.each(['사용자 데이터', '빈 계정'] as const)('%s', async (store) => {
    await prepare(store)
    expect(await seedIfNeeded({ state: 'video' })).toBe(false)
    expect(await db.friends.get(MARKER.id)).toEqual(MARKER)
    expect(await seedIfNeeded({ state: 'video', force: true })).toBe(true)
    expect(await db.friends.get(MARKER.id)).toBeUndefined()
  })
})

describe('주소 읽기(개발 서버)', () => {
  it.each([
    ['/friends', {}],
    ['/friends?seed=empty', { seed: 'empty' }],
    ['/chats?filter=unread&seed=sample', { seed: 'sample' }],
    ['/chats?seed=other', {}],
    ['/chats?reseed', { reseed: true }],
  ] as const)('%s', (path, expected) => {
    window.history.replaceState(null, '', path)
    expect(readStartRequest()).toEqual({ dev: true, reseed: false, state: 'screenshot', seed: undefined, ...expected })
    window.history.replaceState(null, '', '/')
  })
})
