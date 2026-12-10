/**
 * 첫 화면을 그리기 전에 한 번 실행한다(main.tsx). docs/EDITING.md 2.5절 "처음 열 때".
 *
 * 1. 저장소가 비어 있으면: 배포 빌드(APK)는 빈 계정, 개발 서버는 예시 데이터.
 *    (개발 서버를 예시 데이터로 여는 까닭: 검사 도구와 작업자 스크립트가 주소에 아무것도 붙이지 않아도 지금처럼 열리게)
 * 2. 개발 서버에서만 주소 값이 이 기본을 이긴다(배포 빌드는 모두 무시한다):
 *    - ?seed=empty / ?seed=sample : 저장소의 지금 상태(데이터 종류·판)가 요청과 다를 때만 그 상태로 다시 만든다
 *    - ?reseed                    : 예시 데이터를 늘 다시 심는다
 *    - ?flags=seedState:video     : 예시 데이터의 변형(영상 상태, 배지 128)
 * 3. 예시 데이터('sample')는 판(SEED_VERSION)이 바뀌었으면 다시 심는다. 빈 계정('empty')·사용자 데이터('user')는 그대로 둔다
 *    — 사용자가 만든 데이터는 앱이 스스로 지우지 않는다(2 의 주소를 개발 서버에서 직접 준 경우만 예외).
 * 4. 편집 단계 전의 저장소(meta 'seed' 만 있고 데이터 종류가 없음)는 예시 데이터로 본다.
 * 그 밖에: 시계 상태를 되살리고(예시 데이터를 심기 전에 — 심을 때 시계의 '지금'을 쓴다), 화면 내용 덮어쓰기를 메모리에 읽어 두고,
 * 아무 데서도 쓰지 않는 사진을 지운다. 걸린 시간은 performance 의 'prepareData' 측정으로 남긴다.
 *
 * 개발 모드에서는 개발자 도구·캡처 도구의 --eval 로 window.__talkDb(저장소)·window.__talkEdit(편집 함수)를 쓸 수 있다.
 */
import { getFlag } from '@/app/flags'
import { writeEmptyAccount } from '@/data/account'
import { loadContentCache } from '@/data/content'
import { db } from '@/data/db'
import { exposeEditHandle } from '@/data/edit'
import { pruneUnusedImages } from '@/data/images'
import { seedKey, type SeedState } from '@/data/seed'
import { SEED_META_KEY, writeSampleData } from '@/data/seeding'
import { readDataset, restoreClock, startClockSaving, writeDataset, type Dataset } from '@/data/settings'
import { sumUnread } from '@/data/unreadTotal'
import { now, setClockState } from '@/lib/clock'

/** 처음 열 때 받은 요청(개발 서버의 주소 값). 배포 빌드에서는 늘 기본값이다 */
export interface StartRequest {
  /** 개발 서버인가(import.meta.env.DEV) */
  dev: boolean
  /** 주소의 seed=empty|sample(개발 서버만) */
  seed?: 'empty' | 'sample'
  /** 주소의 ?reseed(개발 서버만) */
  reseed: boolean
  /** 플래그 seedState(개발 서버만. 배포 빌드는 저장된 예시 데이터의 상태를 따른다) */
  state: SeedState
}

/** 저장소의 지금 상태 */
export interface StoreState {
  /** 데이터 종류. 저장소가 비어 있으면 undefined */
  dataset: Dataset | undefined
  /** 예시 데이터의 판 이름('v4:screenshot' 꼴, meta 'seed'). 예시 데이터가 아니면 없을 수 있다 */
  sampleKey?: string
}

/** 할 일: 그대로 두기 · 예시 데이터 심기(그 상태로) · 빈 계정 만들기 */
export type StartAction = { kind: 'keep' } | { kind: 'sample'; state: SeedState } | { kind: 'empty' }

/** 판 이름 'v4:video' → 'video'. 모르면 기본 상태 */
function stateOfKey(key: string | undefined): SeedState {
  return key?.endsWith(':video') ? 'video' : 'screenshot'
}

/** 할 일을 정한다(저장소를 읽지 않는 순수 함수라 테스트가 표로 확인한다) */
export function planStart(store: StoreState, request: StartRequest): StartAction {
  if (request.dev && request.reseed) return { kind: 'sample', state: request.state }
  if (request.dev && request.seed === 'sample') {
    const same = store.dataset === 'sample' && store.sampleKey === seedKey(request.state)
    return same ? { kind: 'keep' } : { kind: 'sample', state: request.state }
  }
  if (request.dev && request.seed === 'empty') return store.dataset === 'empty' ? { kind: 'keep' } : { kind: 'empty' }
  switch (store.dataset) {
    case undefined:
      return request.dev ? { kind: 'sample', state: request.state } : { kind: 'empty' }
    case 'sample': {
      // 개발 서버는 플래그의 상태로 맞춘다(예전과 같다). 배포 빌드는 저장된 상태 그대로, 판만 본다.
      const state = request.dev ? request.state : stateOfKey(store.sampleKey)
      return store.sampleKey === seedKey(state) ? { kind: 'keep' } : { kind: 'sample', state }
    }
    case 'empty':
    case 'user':
      return { kind: 'keep' }
  }
}

/** 지금 주소·빌드에서 요청을 읽는다. 배포 빌드는 주소 값을 모두 무시한다 */
export function readStartRequest(): StartRequest {
  if (!import.meta.env.DEV) return { dev: false, reseed: false, state: 'screenshot' }
  const params = new URLSearchParams(window.location.search)
  const seed = params.get('seed')
  return {
    dev: true,
    seed: seed === 'empty' || seed === 'sample' ? seed : undefined,
    reseed: params.has('reseed'),
    state: getFlag<string>('seedState', 'screenshot') === 'video' ? 'video' : 'screenshot',
  }
}

/** 저장소의 지금 상태를 읽는다. 데이터 종류가 적혀 있지 않은 저장소는 남아 있는 것으로 짐작한다(지우지 않는 쪽으로) */
async function readStoreState(): Promise<StoreState> {
  const sampleKey = (await db.meta.get(SEED_META_KEY))?.value
  const dataset = await readDataset()
  if (dataset) return { dataset, sampleKey }
  // 편집 단계 전의 저장소: 예시 데이터만 있었다.
  if (sampleKey) return { dataset: 'sample', sampleKey }
  // 표시는 없는데 내 프로필이 있다(있을 수 없는 일이지만): 모르는 데이터는 지우지 않는다.
  if ((await db.me.count()) > 0) return { dataset: 'user', sampleKey }
  return { dataset: undefined }
}

/** 처음 열 때의 규칙을 적용하고 한 일을 돌려준다(읽기·정하기·쓰기를 한 트랜잭션에서 → 탭 두 개가 동시에 열려도 안전) */
export async function applyStartRules(request: StartRequest): Promise<StartAction> {
  const action = await db.transaction('rw', db.tables, async (): Promise<StartAction> => {
    const store = await readStoreState()
    const plan = planStart(store, request)
    if (plan.kind === 'sample') await writeSampleData(plan.state, now())
    else if (plan.kind === 'empty') await writeEmptyAccount()
    // 옛 저장소를 예시 데이터로 보고 그대로 둘 때는 데이터 종류를 적어 둔다(다음부터는 짐작하지 않게).
    else if (store.dataset && !(await readDataset())) await writeDataset(store.dataset)
    return plan
  })
  // 빈 계정은 시계를 실제 시각으로 되돌린다(저장소에는 writeEmptyAccount 가 적었다).
  if (action.kind === 'empty') setClockState({ mode: 'real' })
  return action
}

/** prepareData() 가 끝날 때 읽어 둔 안 읽은 수 합계(첫 그림용) */
let unreadTotalSnapshot: number | undefined

export async function prepareData(request: StartRequest = readStartRequest()): Promise<void> {
  const start = performance.now()
  await restoreClock()
  await applyStartRules(request)
  await pruneUnusedImages()
  await loadContentCache()
  unreadTotalSnapshot = await sumUnread()
  // 되살린 뒤부터 저장한다(되살리면서 같은 값을 다시 쓰지 않게).
  startClockSaving()
  exposeEditHandle()
  performance.measure('prepareData', { start })
}

/**
 * 채팅 탭 배지의 첫 값. useUnreadTotal() 이 처음 읽히기 전(한두 프레임) 동안 쓰라고 둔다(docs/requests/chrome.md 3절).
 * prepareData() 전이면 undefined. 그 뒤의 바뀐 값은 useUnreadTotal() 로 읽는다.
 */
export function getUnreadTotalSnapshot(): number | undefined {
  return unreadTotalSnapshot
}
