/**
 * 화면 상태 플래그(개발·검수용).
 *
 * 기준 화면과 겹쳐 보려면 "그 순간의 상태"를 그대로 만들어야 할 때가 있다.
 * (예: 안내 말풍선이 떠 있는 상태 / 닫힌 상태, 안 읽은 메시지 수 124 / 128)
 * 그런 상태를 캡처 도구가 밖에서 정해 줄 수 있게 하는 통로다.
 *   - 캡처 도구: tools/specs/*.json 의 "flags": { "이름": 값 }  →  window.__FLAGS__ 로 주입
 *   - 브라우저:  주소 뒤에 ?flags=이름:값,이름:값
 * 값이 없으면 기본값을 쓴다. 실제 앱 동작(기본값)은 플래그와 무관하게 항상 완전해야 한다.
 */
type FlagValue = string | number | boolean

function fromQuery(): Record<string, FlagValue> {
  const raw = new URLSearchParams(window.location.search).get('flags')
  if (!raw) return {}
  const out: Record<string, FlagValue> = {}
  for (const pair of raw.split(',')) {
    const idx = pair.indexOf(':')
    if (idx < 0) continue
    const value = pair.slice(idx + 1)
    out[pair.slice(0, idx)] = value === 'true' ? true : value === 'false' ? false : Number.isNaN(Number(value)) ? value : Number(value)
  }
  return out
}

const flags: Record<string, FlagValue> = { ...fromQuery(), ...window.__FLAGS__ }

/** 플래그 값을 읽는다. 기본값과 같은 타입일 때만 받아들인다. */
export function getFlag<T extends FlagValue>(name: string, fallback: T): T {
  const value = flags[name]
  return typeof value === typeof fallback ? (value as T) : fallback
}
