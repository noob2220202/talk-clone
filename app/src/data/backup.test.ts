import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { BACKUP_FORMAT, BackupError, exportBackup, importBackup } from '@/data/backup'
import { db } from '@/data/db'
import { addFriend, addMessage, clearAllData, createRoom, putImage, setContent, updateMe } from '@/data/edit'
import { seedIfNeeded } from '@/data/seeding'
import { readDataset, startClockSaving } from '@/data/settings'
import { ME_ID } from '@/data/types'
import { getClockState, setClockState, setClockTo } from '@/lib/clock'

// jsdom 의 Blob 은 가짜 IndexedDB 를 지나면 비어 버린다 → Node 의 Blob 으로(images.test.ts 와 같은 까닭·같은 방법).
beforeAll(async () => {
  vi.stubGlobal('Blob', (await new Response('').blob()).constructor as typeof Blob)
  startClockSaving() // 시계 상태를 settings 에 저장하게(앱에서는 prepareData 가 켠다)
})
afterAll(() => {
  setClockState({ mode: 'real' })
})

const NOW = Date.parse('2026-12-09T19:08:00+09:00')
const DAY = 86_400_000
const PHOTO = Uint8Array.of(255, 216, 255, 224, 0, 16, 74, 70, 73, 70, 0, 1, 250, 251, 252)

/** 저장소 전체를 비교할 수 있는 모양으로(사진은 바이트 배열로) */
async function snapshot(): Promise<Record<string, unknown[]>> {
  const out: Record<string, unknown[]> = {}
  for (const table of db.tables) {
    const rows: unknown[] = await table.toArray()
    out[table.name] =
      table.name === db.images.name
        ? await Promise.all(
            (rows as { blob: Blob }[]).map(async ({ blob, ...rest }) => ({
              ...rest,
              type: blob.type,
              bytes: [...new Uint8Array(await blob.arrayBuffer())],
            })),
          )
        : rows
  }
  return out
}

beforeEach(async () => {
  setClockState({ mode: 'real' })
  await seedIfNeeded({ now: NOW, force: true })
})

describe('백업 왕복', () => {
  it('내보내기 → 모두 지우기 → 가져오기 → 같다(사진·화면 내용·시계 포함)', async () => {
    // 사용자가 꾸민 데이터: 사진 프로필, 친구, 방, 대화, 화면 내용, 시계
    const photo = await putImage(new Blob([PHOTO], { type: 'image/jpeg' }))
    await updateMe({ name: '나', avatar: { kind: 'image', src: photo } })
    const friendId = await addFriend({ name: '하나', avatar: { kind: 'default', tone: 'blue' } })
    const roomId = await createRoom({ kind: 'direct', friendId })
    await addMessage({ roomId, senderId: ME_ID, kind: 'text', text: '안녕' })
    await addMessage({ roomId, senderId: friendId, kind: 'image', image: { width: 4, height: 3, src: photo } })
    await setContent('chrome.tabBadges', { now: 0, moreDot: false })
    setClockTo(NOW - DAY, false)
    await new Promise((r) => setTimeout(r, 0)) // 시계 저장(구독)이 끝나게
    const clock = getClockState()
    const before = await snapshot()

    const file = await exportBackup()
    const parsed = JSON.parse(await file.text())
    expect(parsed).toMatchObject({ format: BACKUP_FORMAT, version: 1, exportedAt: NOW - DAY })
    expect(parsed.tables.images[0].dataUrl).toMatch(/^data:image\/jpeg;base64,/)

    await clearAllData()
    expect(await db.friends.count()).toBe(0)
    expect(getClockState()).toEqual({ mode: 'real' })

    await importBackup(file)
    expect(await snapshot()).toEqual(before)
    expect(await readDataset()).toBe('user')
    expect(getClockState()).toEqual(clock)
  })
  it('예시 데이터 그대로 내보내도 가져오면 사용자 데이터가 된다', async () => {
    const file = await exportBackup()
    await clearAllData()
    await importBackup(file)
    expect(await db.friends.count()).toBe(1496)
    expect(await readDataset()).toBe('user')
  })
  it('형식 이름에 덧붙임이 있는 사진(;charset=…)도 다시 가져온다', async () => {
    // blob.type 은 덧붙임까지 그대로 data: 주소에 적힌다(data:image/svg+xml;charset=utf-8;base64,…).
    const type = 'image/svg+xml;charset=utf-8'
    await db.images.add({ id: 'typed', blob: new Blob(['<svg xmlns="http://www.w3.org/2000/svg"/>'], { type }), createdAt: 1 })
    const before = await snapshot()
    const file = await exportBackup()
    await clearAllData()
    await importBackup(file)
    // 설정만 다르다(데이터 종류가 'user' 가 된다)
    expect({ ...(await snapshot()), settings: [] }).toEqual({ ...before, settings: [] })
    expect((await db.images.get('typed'))?.blob.type).toBe(type)
  })
})

describe('틀린 파일은 아무것도 바꾸지 않는다', () => {
  async function validBackup(): Promise<Record<string, unknown>> {
    return JSON.parse(await (await exportBackup()).text())
  }
  function blobOf(value: unknown): Blob {
    return new Blob([typeof value === 'string' ? value : JSON.stringify(value)], { type: 'application/json' })
  }

  it.each([
    ['빈 파일', async () => blobOf('')],
    ['JSON 이 아님', async () => blobOf('{ not json')],
    ['다른 형식', async () => blobOf({ format: 'other', version: 1, tables: {} })],
    ['더 새 판', async () => blobOf({ ...(await validBackup()), version: 99 })],
    ['판 번호 없음', async () => blobOf({ ...(await validBackup()), version: 'one' })],
    ['모르는 표', async () => {
      const b = await validBackup()
      return blobOf({ ...b, tables: { ...(b.tables as object), strangers: [] } })
    }],
    ['내 프로필 없음', async () => {
      const b = await validBackup()
      return blobOf({ ...b, tables: { ...(b.tables as object), me: [] } })
    }],
    ['내 프로필의 id 가 다름', async () => {
      const b = await validBackup()
      const tables = b.tables as { me: object[] }
      return blobOf({ ...b, tables: { ...tables, me: [{ ...tables.me[0], id: 'someone' }] } })
    }],
    ['같은 키가 두 번(넣는 도중에 실패할 파일)', async () => {
      const b = await validBackup()
      const tables = b.tables as { friends: object[] }
      return blobOf({ ...b, tables: { ...tables, friends: [...tables.friends, tables.friends[0]] } })
    }],
    ['키 없는 줄', async () => {
      const b = await validBackup()
      return blobOf({ ...b, tables: { ...(b.tables as object), friends: [{ name: '키 없음' }] } })
    }],
    ['사진 모양이 틀림', async () => {
      const b = await validBackup()
      return blobOf({ ...b, tables: { ...(b.tables as object), images: [{ id: 'x', dataUrl: 'not-a-data-url', createdAt: 1 }] } })
    }],
  ])('%s', async (_name, make) => {
    await addFriend({ name: '지키기', avatar: { kind: 'default', tone: 'mint' } })
    const before = await snapshot()
    const file = await make()
    await expect(importBackup(file)).rejects.toBeInstanceOf(BackupError)
    expect(await snapshot()).toEqual(before)
  })
})
