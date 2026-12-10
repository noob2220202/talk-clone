import { afterAll, beforeEach, describe, expect, it } from 'vitest'
import { EMPTY_ME } from '@/data/account'
import { applyStartRules, planStart, prepareData, type StartRequest, type StoreState } from '@/data/bootstrap'
import { db } from '@/data/db'
import { addFriend } from '@/data/edit'
import { buildSeed, SEED_VERSION, seedKey } from '@/data/seed'
import { SEED_META_KEY } from '@/data/seeding'
import { readDataset } from '@/data/settings'
import { ME_ID } from '@/data/types'
import { getClockState, setClockState } from '@/lib/clock'

const DEV: StartRequest = { dev: true, reseed: false, state: 'screenshot' }
const PROD: StartRequest = { dev: false, reseed: false, state: 'screenshot' }
const SAMPLE_KEY = seedKey('screenshot')
const OLD_KEY = `v${SEED_VERSION - 1}:screenshot`

async function wipeStore() {
  await db.transaction('rw', db.tables, () => Promise.all(db.tables.map((t) => t.clear())))
}

beforeEach(async () => {
  setClockState({ mode: 'real' })
  await wipeStore()
})
afterAll(() => {
  setClockState({ mode: 'real' })
})

describe('planStart (표)', () => {
  const cases: [string, StoreState, StartRequest, ReturnType<typeof planStart>][] = [
    ['빈 저장소 · 배포 → 빈 계정', { dataset: undefined }, PROD, { kind: 'empty' }],
    ['빈 저장소 · 개발 → 예시', { dataset: undefined }, DEV, { kind: 'sample', state: 'screenshot' }],
    ['빈 저장소 · 개발 + 영상 상태', { dataset: undefined }, { ...DEV, state: 'video' }, { kind: 'sample', state: 'video' }],
    ['예시 같은 판 → 그대로', { dataset: 'sample', sampleKey: SAMPLE_KEY }, DEV, { kind: 'keep' }],
    ['예시 옛 판 · 개발 → 다시 심기', { dataset: 'sample', sampleKey: OLD_KEY }, DEV, { kind: 'sample', state: 'screenshot' }],
    ['예시 옛 판 · 배포 → 다시 심기(저장된 상태 그대로)', { dataset: 'sample', sampleKey: `v0:video` }, PROD, { kind: 'sample', state: 'video' }],
    ['예시 영상 상태 · 배포 → 그대로(플래그를 보지 않는다)', { dataset: 'sample', sampleKey: seedKey('video') }, PROD, { kind: 'keep' }],
    ['빈 계정 → 그대로', { dataset: 'empty' }, DEV, { kind: 'keep' }],
    ['사용자 데이터 · 배포 → 그대로', { dataset: 'user', sampleKey: OLD_KEY }, PROD, { kind: 'keep' }],
    ['사용자 데이터 · 개발(판이 옛것이어도) → 그대로', { dataset: 'user', sampleKey: OLD_KEY }, DEV, { kind: 'keep' }],
    ['개발 seed=empty · 예시 → 빈 계정', { dataset: 'sample', sampleKey: SAMPLE_KEY }, { ...DEV, seed: 'empty' }, { kind: 'empty' }],
    ['개발 seed=empty · 이미 빈 계정 → 그대로', { dataset: 'empty' }, { ...DEV, seed: 'empty' }, { kind: 'keep' }],
    ['개발 seed=empty · 사용자 데이터 → 빈 계정(주소로 명시)', { dataset: 'user' }, { ...DEV, seed: 'empty' }, { kind: 'empty' }],
    ['개발 seed=sample · 같은 예시 → 그대로', { dataset: 'sample', sampleKey: SAMPLE_KEY }, { ...DEV, seed: 'sample' }, { kind: 'keep' }],
    ['개발 seed=sample · 사용자 데이터 → 예시(주소로 명시)', { dataset: 'user', sampleKey: SAMPLE_KEY }, { ...DEV, seed: 'sample' }, { kind: 'sample', state: 'screenshot' }],
    ['개발 seed=sample · 다른 상태 → 다시 심기', { dataset: 'sample', sampleKey: SAMPLE_KEY }, { ...DEV, seed: 'sample', state: 'video' }, { kind: 'sample', state: 'video' }],
    ['개발 ?reseed → 늘 다시 심기', { dataset: 'sample', sampleKey: SAMPLE_KEY }, { ...DEV, reseed: true }, { kind: 'sample', state: 'screenshot' }],
    ['배포는 주소 값을 무시한다(seed=empty)', { dataset: 'user' }, { ...PROD, seed: 'empty', reseed: true }, { kind: 'keep' }],
  ]
  it.each(cases)('%s', (_name, store, request, expected) => {
    expect(planStart(store, request)).toEqual(expected)
  })
})

describe('applyStartRules (저장소)', () => {
  it('배포 빌드 + 빈 저장소 → 빈 계정(나 "나", 친구·방 0)', async () => {
    expect(await applyStartRules(PROD)).toEqual({ kind: 'empty' })
    expect(await readDataset()).toBe('empty')
    expect(await db.me.get(ME_ID)).toEqual(EMPTY_ME)
    expect(await db.friends.count()).toBe(0)
    expect(await db.rooms.count()).toBe(0)
    expect(await db.messages.count()).toBe(0)
  })
  it('개발 서버 + 빈 저장소 → 예시 데이터', async () => {
    expect(await applyStartRules(DEV)).toEqual({ kind: 'sample', state: 'screenshot' })
    expect(await readDataset()).toBe('sample')
    expect(await db.friends.count()).toBe(1496)
    expect((await db.meta.get(SEED_META_KEY))?.value).toBe(SAMPLE_KEY)
  })
  it('사용자 데이터는 판이 바뀌어도 지우지 않는다', async () => {
    await applyStartRules(DEV)
    const id = await addFriend({ name: '지킬 친구', avatar: { kind: 'default', tone: 'blue' } })
    await db.meta.put({ key: SEED_META_KEY, value: OLD_KEY }) // 예시 데이터의 판이 바뀐 것처럼
    expect(await applyStartRules(DEV)).toEqual({ kind: 'keep' })
    expect(await applyStartRules(PROD)).toEqual({ kind: 'keep' })
    expect(await db.friends.get(id)).toBeDefined()
    expect(await readDataset()).toBe('user')
  })
  it('예시 데이터는 판이 바뀌면 다시 심는다', async () => {
    await applyStartRules(DEV)
    await db.meta.put({ key: SEED_META_KEY, value: OLD_KEY })
    await db.friends.clear()
    expect(await applyStartRules(DEV)).toEqual({ kind: 'sample', state: 'screenshot' })
    expect(await db.friends.count()).toBe(1496)
  })
  it('seed=empty 는 지금 상태와 다를 때만 다시 만든다', async () => {
    await applyStartRules(DEV)
    expect(await applyStartRules({ ...DEV, seed: 'empty' })).toEqual({ kind: 'empty' })
    await db.me.update(ME_ID, { name: '빈 계정에서 고친 이름' }) // 표시는 그대로 empty
    expect(await applyStartRules({ ...DEV, seed: 'empty' })).toEqual({ kind: 'keep' })
    expect((await db.me.get(ME_ID))?.name).toBe('빈 계정에서 고친 이름')
  })
  it('편집 단계 전의 저장소(meta seed 만 있음)는 예시 데이터로 보고 표시를 적어 둔다', async () => {
    await applyStartRules(DEV)
    await db.settings.clear() // dataset 표시가 없던 옛 저장소
    expect(await applyStartRules(DEV)).toEqual({ kind: 'keep' })
    expect(await readDataset()).toBe('sample')
  })
  it('빈 계정은 시계를 실제 시각으로 되돌린다', async () => {
    setClockState({ mode: 'frozen', at: 1 })
    await applyStartRules(PROD)
    expect(getClockState()).toEqual({ mode: 'real' })
  })
})

describe('prepareData', () => {
  it('저장된 시계를 먼저 되살린 뒤 그 시계로 예시 데이터를 심는다', async () => {
    const at = Date.parse('2026-12-01T09:00:00+09:00')
    await db.settings.put({ key: 'clock', value: { mode: 'frozen', at } })
    await prepareData(DEV)
    expect(getClockState()).toEqual({ mode: 'frozen', at })
    const expected = buildSeed(at).friends[0]
    expect((await db.friends.get(expected.id))?.addedAt).toBe(expected.addedAt)
  })
  it('시계를 바꾸면 저장한다(다음에 열 때 되살린다)', async () => {
    await prepareData(DEV)
    setClockState({ mode: 'shift', offsetMs: -3_600_000 })
    await new Promise((r) => setTimeout(r, 20))
    expect((await db.settings.get('clock'))?.value).toEqual({ mode: 'shift', offsetMs: -3_600_000 })
  })
  it('개발 모드에서는 window.__talkEdit 를 연다', async () => {
    await prepareData(DEV)
    expect(typeof window.__talkEdit?.addFriend).toBe('function')
    expect(typeof window.__talkEdit?.clock.setClockTo).toBe('function')
  })
})
