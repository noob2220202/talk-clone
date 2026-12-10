/**
 * 설정 표(settings): 데이터 종류(dataset)와 시계 상태(clock). docs/EDITING.md 2.2절.
 *
 * dataset — 지금 저장소에 든 데이터가 무엇인지. 처음 열 때(bootstrap.ts) 무엇을 지우고 다시 만들어도 되는지가 이것으로 정해진다.
 *  - 'empty'  : 빈 계정(모두 지우기 직후. 배포 빌드를 처음 열 때)
 *  - 'sample' : 예시 데이터(지금의 더미, 홍길동). 예시 데이터의 판(SEED_VERSION)이 바뀌면 다시 심어도 된다
 *  - 'user'   : 사용자가 한 번이라도 고친 데이터. 앱이 스스로 지우거나 덮지 않는다
 * clock — 가상 시계 상태(@/lib/clock). 바뀔 때마다 저장하고, 처음 열 때 첫 화면 전에 되살린다.
 */
import { useLiveQuery } from 'dexie-react-hooks'
import { db } from '@/data/db'
import { getClockState, isClockState, setClockState, subscribeClock } from '@/lib/clock'

export type Dataset = 'empty' | 'sample' | 'user'

/** settings 표의 키 */
export const SETTING_KEYS = {
  dataset: 'dataset',
  clock: 'clock',
} as const

export function isDataset(value: unknown): value is Dataset {
  return value === 'empty' || value === 'sample' || value === 'user'
}

/** 저장된 데이터 종류. 적힌 것이 없거나 모양이 틀리면 undefined */
export async function readDataset(): Promise<Dataset | undefined> {
  const row = await db.settings.get(SETTING_KEYS.dataset)
  return isDataset(row?.value) ? row.value : undefined
}

export async function writeDataset(dataset: Dataset): Promise<void> {
  await db.settings.put({ key: SETTING_KEYS.dataset, value: dataset })
}

/**
 * 사용자 데이터로 표시한다. 편집 쓰기 함수(data/edit)가 자기 트랜잭션 안에서 부른다
 * (그래서 그 트랜잭션에 db.settings 가 들어 있어야 한다). 예시 데이터를 불러와 고쳐도 사용자 데이터가 된다.
 */
export async function markUserData(): Promise<void> {
  await writeDataset('user')
}

/** 데이터 종류를 읽는 훅(편집 메뉴 등). 처음 읽기 전에는 undefined */
export function useDataset(): Dataset | undefined {
  return useLiveQuery(readDataset, [])
}

/** 저장된 시계 상태를 메모리 시계에 되살린다. 없거나 모양이 틀리면 실제 시각 */
export async function restoreClock(): Promise<void> {
  const row = await db.settings.get(SETTING_KEYS.clock)
  setClockState(isClockState(row?.value) ? row.value : { mode: 'real' })
}

/** 지금 시계 상태를 저장한다(startClockSaving 이 시계가 바뀔 때마다 부른다) */
async function writeClock(): Promise<void> {
  await db.settings.put({ key: SETTING_KEYS.clock, value: getClockState() })
}

let stopClockSaving: (() => void) | undefined

/**
 * 시계 상태가 바뀔 때마다 저장한다. prepareData() 가 시계를 되살린 뒤 한 번 부른다(두 번 불러도 한 번만 듣는다).
 * 저장이 실패해도 시계는 메모리에서 그대로 동작한다(다음에 열 때 예전 상태로 돌아갈 뿐이다).
 */
export function startClockSaving(): void {
  if (stopClockSaving) return
  stopClockSaving = subscribeClock(() => {
    writeClock().catch(() => undefined)
  })
}
