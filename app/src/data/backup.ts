/**
 * 백업 내보내기·가져오기. docs/EDITING.md 1절 "백업", 2.4절.
 *
 * 파일은 JSON 하나다(사진 포함 — 사진은 data: 주소 문자열로 넣는다):
 *   { "format": "talk-clone-backup", "version": 1, "exportedAt": 시각, "tables": { "<표 이름>": [줄, …], … } }
 * 모든 표(나·친구·방·메시지·게시물·최근 검색어·설정·화면 내용·기록)를 그대로 담고, images 표만 줄 모양이
 * { id, dataUrl, width?, height?, createdAt } 로 바뀐다(Blob 은 JSON 에 넣을 수 없어서).
 *
 * 가져오기는 형식·판을 먼저 모두 확인한다. 틀리면 저장소를 하나도 바꾸지 않고 오류를 던진다.
 * 맞으면 한 트랜잭션에서 모든 표를 백업의 내용으로 바꾸고 데이터 종류를 'user' 로 한다(시계 상태도 백업의 것으로).
 */
import type { Table } from 'dexie'
import { db, type ImageRow } from '@/data/db'
import { restoreClock, writeDataset } from '@/data/settings'
import { ME_ID } from '@/data/types'
import { now } from '@/lib/clock'

export const BACKUP_FORMAT = 'talk-clone-backup'
/** 백업 파일의 판. 파일 모양을 바꾸면 올리고, 옛 판을 읽는 법을 parseBackup 에 더한다 */
export const BACKUP_VERSION = 1

/** 백업 파일 속 사진 한 장 */
interface ImageEntry {
  id: string
  dataUrl: string
  width?: number
  height?: number
  createdAt: number
}

interface BackupFile {
  format: typeof BACKUP_FORMAT
  version: number
  exportedAt: number
  tables: Record<string, unknown[]>
}

/** 백업 파일이 틀렸을 때 던지는 오류(편집 메뉴가 사용자에게 message 를 그대로 보여 줘도 되는 문장) */
export class BackupError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'BackupError'
  }
}

// ── 사진 ↔ data: 주소 ───────────────────────────────────────────────────────────────
// FileReader 대신 arrayBuffer + btoa 를 쓴다: 브라우저와 테스트(Node 의 Blob) 모두에서 같은 코드로 돈다.

/** btoa 에 한 번에 넘기는 바이트 수(인자 개수 한도를 넘지 않게 나눈다) */
const BASE64_CHUNK = 0x8000

async function blobToDataUrl(blob: Blob): Promise<string> {
  const bytes = new Uint8Array(await blob.arrayBuffer())
  let binary = ''
  for (let i = 0; i < bytes.length; i += BASE64_CHUNK) {
    binary += String.fromCharCode(...bytes.subarray(i, i + BASE64_CHUNK))
  }
  return `data:${blob.type || 'application/octet-stream'};base64,${btoa(binary)}`
}

function dataUrlToBlob(dataUrl: string): Blob {
  // 형식 이름 뒤의 덧붙임(';charset=utf-8' 등)도 받는다: blobToDataUrl 은 blob.type 을 그대로 적으므로,
  // 'image/svg+xml;charset=utf-8' 같은 형식의 사진은 이것을 받아야 내보낸 백업을 다시 가져올 수 있다.
  const match = /^data:([^,]*?);base64,(.*)$/s.exec(dataUrl)
  if (!match) throw new BackupError('백업 속 사진의 모양이 틀립니다')
  let binary: string
  try {
    binary = atob(match[2])
  } catch {
    throw new BackupError('백업 속 사진을 읽을 수 없습니다')
  }
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return new Blob([bytes], { type: match[1] })
}

// ── 내보내기 ──────────────────────────────────────────────────────────────────────

/** 저장소 전체를 백업 파일(JSON Blob) 하나로 만든다. 저장소는 바꾸지 않는다 */
export async function exportBackup(): Promise<Blob> {
  // 표를 한 트랜잭션에서 읽어 서로 맞는 한 순간의 모습을 얻는다. 사진 바꾸기(비동기)는 트랜잭션이 끝난 뒤에 한다.
  const tables = await db.transaction('r', db.tables, async () => {
    const out: Record<string, unknown[]> = {}
    for (const table of db.tables) out[table.name] = await table.toArray()
    return out
  })
  const images = (tables[db.images.name] ?? []) as ImageRow[]
  tables[db.images.name] = await Promise.all(
    images.map(async ({ blob, ...rest }): Promise<ImageEntry> => ({ ...rest, dataUrl: await blobToDataUrl(blob) })),
  )
  const file: BackupFile = { format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt: now(), tables }
  return new Blob([JSON.stringify(file)], { type: 'application/json' })
}

// ── 가져오기 ──────────────────────────────────────────────────────────────────────

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

/** 표의 기본 키 이름('id', 'key' …)과 자동 증가인지(Dexie 가 아는 표 모양에서 읽는다) */
function primaryKeyOf(table: Table): { keyPath: string; auto: boolean } {
  const { keyPath, auto } = table.schema.primKey
  return { keyPath: typeof keyPath === 'string' ? keyPath : '', auto: auto === true }
}

/** 백업 파일 내용이 이 앱의 백업인지 확인하고 표 이름별 줄을 돌려준다. 틀리면 BackupError */
function parseBackup(value: unknown): Map<string, Record<string, unknown>[]> {
  if (!isRecord(value) || value.format !== BACKUP_FORMAT) throw new BackupError('이 앱의 백업 파일이 아닙니다')
  if (typeof value.version !== 'number' || !Number.isInteger(value.version) || value.version < 1) {
    throw new BackupError('백업 파일의 판 번호가 틀립니다')
  }
  if (value.version > BACKUP_VERSION) throw new BackupError('더 새 판의 앱에서 만든 백업이라 읽을 수 없습니다')
  if (!isRecord(value.tables)) throw new BackupError('백업 파일에 표가 없습니다')
  const known = new Map(db.tables.map((t) => [t.name, t]))
  const rows = new Map<string, Record<string, unknown>[]>()
  for (const [name, list] of Object.entries(value.tables)) {
    const table = known.get(name)
    if (!table) throw new BackupError(`백업 파일에 모르는 표가 있습니다: ${name}`)
    if (!Array.isArray(list) || !list.every(isRecord)) throw new BackupError(`백업 파일의 ${name} 표 모양이 틀립니다`)
    const { keyPath, auto } = primaryKeyOf(table)
    const seen = new Set<unknown>()
    for (const row of list) {
      const key = row[keyPath]
      const keyOk = typeof key === 'string' || typeof key === 'number' || (auto && key === undefined)
      if (!keyOk) throw new BackupError(`백업 파일의 ${name} 표에 키(${keyPath})가 없는 줄이 있습니다`)
      // 같은 키가 두 번 있으면 넣는 도중(지운 뒤)에 실패한다. 그때도 트랜잭션이 되돌리지만, 여기서 먼저 알아야 알 수 있는 말로 알린다.
      if (key !== undefined && seen.has(key)) throw new BackupError(`백업 파일의 ${name} 표에 같은 키(${String(key)})가 두 번 있습니다`)
      seen.add(key)
    }
    rows.set(name, list)
  }
  const me = rows.get(db.me.name) ?? []
  // 앱은 내 프로필을 ME_ID 로만 찾는다(useMe). 다른 id 면 가져온 뒤 내 이름·사진이 사라진 것처럼 보인다.
  if (me.length !== 1 || me[0].id !== ME_ID) throw new BackupError('백업 파일에 내 프로필이 없습니다')
  // 사진 줄은 { dataUrl } 을 Blob 으로 바꿔 둔다(틀린 사진이 있으면 여기서 실패 → 저장소는 그대로).
  const images = rows.get(db.images.name) ?? []
  rows.set(
    db.images.name,
    images.map(({ dataUrl, ...rest }) => {
      if (typeof dataUrl !== 'string') throw new BackupError('백업 속 사진의 모양이 틀립니다')
      return { ...rest, blob: dataUrlToBlob(dataUrl) }
    }),
  )
  return rows
}

/**
 * 백업 파일로 저장소 전체를 바꾼다(지금 내용은 사라진다). 데이터 종류는 'user', 시계는 백업에 적힌 상태로.
 * 파일이 틀리면 아무것도 바꾸지 않고 BackupError 를 던진다.
 */
export async function importBackup(file: Blob): Promise<void> {
  let parsed: unknown
  try {
    parsed = JSON.parse(await file.text())
  } catch {
    throw new BackupError('백업 파일을 읽을 수 없습니다(JSON 이 아닙니다)')
  }
  const rows = parseBackup(parsed)
  await db.transaction('rw', db.tables, async () => {
    await Promise.all(db.tables.map((table) => table.clear()))
    for (const [name, list] of rows) await db.table(name).bulkAdd(list)
    await writeDataset('user')
  })
  await restoreClock()
}
