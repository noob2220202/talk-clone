import type { Field } from '@/components/edit/editTypes'

/*
 * 편집 시트의 값 다루기(순수 함수). 시트는 값 하나(객체)를 들고 있고, 필드마다 key 로 그 안의 한 칸을 읽고 쓴다.
 * 부품과 떼어 두어 테스트로 확인한다(formValue.test.ts).
 *
 * key 규칙
 *   - 'name'      → value.name
 *   - 'bot.enabled' → value.bot.enabled (점으로 안쪽 칸. 없는 칸은 쓸 때 빈 객체로 만든다)
 *   - ''          → 값 전체(list 의 항목이 글자 하나일 때: { kind: 'text', key: '', … })
 * 쓰기는 늘 새 객체를 돌려준다(원래 값은 그대로). React 상태로 들고 있으므로 고친 칸까지의 길만 새로 만든다.
 */

type Dict = Record<string, unknown>

function isDict(v: unknown): v is Dict {
  return typeof v === 'object' && v !== null && !Array.isArray(v)
}

function splitKey(key: string): string[] {
  return key === '' ? [] : key.split('.')
}

/** value 안의 key 칸을 읽는다. 길 중간이 비어 있으면 undefined */
export function getAt(value: unknown, key: string): unknown {
  let cur = value
  for (const part of splitKey(key)) {
    if (isDict(cur)) cur = cur[part]
    else if (Array.isArray(cur) && /^\d+$/.test(part)) cur = cur[Number(part)]
    else return undefined
  }
  return cur
}

/** value 의 key 칸을 next 로 바꾼 새 값 */
export function setAt(value: unknown, key: string, next: unknown): unknown {
  const parts = splitKey(key)
  if (parts.length === 0) return next
  const [head, ...rest] = parts
  const restKey = rest.join('.')
  if (Array.isArray(value) && /^\d+$/.test(head)) {
    const copy = [...value]
    copy[Number(head)] = setAt(copy[Number(head)], restKey, next)
    return copy
  }
  const base = isDict(value) ? value : {}
  return { ...base, [head]: setAt(base[head], restKey, next) }
}

/** 숫자를 min..max 안으로. 범위가 없으면 그대로. 숫자가 아니면(NaN) min 또는 0 */
export function clampNumber(n: number, min?: number, max?: number): number {
  if (Number.isNaN(n)) return min ?? 0
  let out = n
  if (min !== undefined && out < min) out = min
  if (max !== undefined && out > max) out = max
  return out
}

/** 입력칸 글자 → 숫자. 쉼표·빈칸은 무시한다. 숫자로 읽을 수 없으면(빈칸, "-" 만 등) null */
export function parseNumberText(text: string): number | null {
  const clean = text.replace(/[,\s]/g, '')
  if (!/^-?\d+(\.\d+)?$/.test(clean)) return null
  return Number(clean)
}

/** 목록 끝에 더한다 */
export function listAdd<T>(list: readonly T[], item: T): T[] {
  return [...list, item]
}

/** index 칸을 지운다(범위 밖이면 그대로) */
export function listRemove<T>(list: readonly T[], index: number): T[] {
  if (index < 0 || index >= list.length) return [...list]
  return [...list.slice(0, index), ...list.slice(index + 1)]
}

/** from 칸을 to 자리로 옮긴다(범위 밖이면 그대로) */
export function listMove<T>(list: readonly T[], from: number, to: number): T[] {
  const copy = [...list]
  if (from < 0 || from >= copy.length || to < 0 || to >= copy.length || from === to) return copy
  const [item] = copy.splice(from, 1)
  copy.splice(to, 0, item)
  return copy
}

/** index 칸을 바꾼다 */
export function listReplace<T>(list: readonly T[], index: number, item: T): T[] {
  return list.map((v, i) => (i === index ? item : v))
}

/** 값을 배열로 읽는다(배열이 아니면 빈 배열) */
export function asList(v: unknown): unknown[] {
  return Array.isArray(v) ? v : []
}

/**
 * 저장 직전의 정리: 숫자 필드를 min..max 로 맞춘다(목록 항목 안까지).
 * 입력하는 동안에는 맞추지 않는다 — 최소 5 인 칸에 "15" 를 치려고 "1" 을 친 순간 5 로 바뀌면 칠 수가 없다.
 * 숫자 칸이 비어 있으면(undefined) 그대로 둔다(값이 없는 것도 뜻이 있을 수 있다).
 */
export function normalizeDraft(fields: readonly Field[], value: unknown): unknown {
  let out = value
  for (const f of fields) {
    const cur = getAt(out, f.key)
    if (f.kind === 'number' && typeof cur === 'number') {
      const n = clampNumber(cur, f.min, f.max)
      if (n !== cur) out = setAt(out, f.key, n)
    } else if (f.kind === 'list' && Array.isArray(cur)) {
      const items = cur.map((item) => normalizeDraft(f.item, item))
      if (items.some((item, i) => item !== cur[i])) out = setAt(out, f.key, items)
    }
  }
  return out
}

/** '#rgb'·'#rrggbb' → '#rrggbb'(소문자). 그 밖의 꼴이면 null(<input type="color"> 는 '#rrggbb' 만 받는다) */
export function toHexColor(v: unknown): string | null {
  if (typeof v !== 'string') return null
  const s = v.trim().toLowerCase()
  if (/^#[0-9a-f]{6}$/.test(s)) return s
  if (/^#[0-9a-f]{3}$/.test(s)) return `#${s[1]}${s[1]}${s[2]}${s[2]}${s[3]}${s[3]}`
  return null
}

const pad2 = (n: number) => String(n).padStart(2, '0')

/** 시각 → <input type="date"> 값 'YYYY-MM-DD'(이 기기의 시간대) */
export function toDateInput(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}

/** 시각 → <input type="time"> 값 'HH:mm' */
export function toTimeInput(ts: number): string {
  const d = new Date(ts)
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`
}

/**
 * 날짜·시각 입력칸 값 → 시각(ms). 둘 중 하나가 비었거나 꼴이 틀리면 null.
 * 초는 0 이 된다(시각 칸이 분까지라서).
 */
export function fromDateTimeInputs(date: string, time: string): number | null {
  const dm = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date)
  const tm = /^(\d{2}):(\d{2})/.exec(time)
  if (!dm || !tm) return null
  const ts = new Date(Number(dm[1]), Number(dm[2]) - 1, Number(dm[3]), Number(tm[1]), Number(tm[2])).getTime()
  return Number.isNaN(ts) ? null : ts
}

/** 백업 파일 이름. 언제 만든 백업인지 알 수 있게 날짜·시각을 넣는다: talk-backup-20261210-0130.json */
export function backupFileName(ts: number): string {
  const d = new Date(ts)
  const stamp = `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}-${pad2(d.getHours())}${pad2(d.getMinutes())}`
  return `talk-backup-${stamp}.json`
}
