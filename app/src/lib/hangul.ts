/**
 * 한글 처리: 초성 뽑기, 친구 목록 색인 글자, 이름 정렬, 초성 검색.
 */

const SYLLABLE_FIRST = 0xac00 // '가'
const SYLLABLE_LAST = 0xd7a3 // '힣'
/** 한 초성 안의 음절 수(중성 21 x 종성 28) */
const PER_INITIAL = 21 * 28

/** 음절의 초성 19개(유니코드 순서) */
const INITIALS = ['ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ']

/** 된소리는 색인 막대에 따로 없으므로 예사소리 칸으로 묶는다 */
const PLAIN: Record<string, string> = { ㄲ: 'ㄱ', ㄸ: 'ㄷ', ㅃ: 'ㅂ', ㅆ: 'ㅅ', ㅉ: 'ㅈ' }

/**
 * 친구 목록 오른쪽 색인 막대의 글자와 순서.
 * 근거: video1 t012 프레임 x 680 부근을 확대해 읽음 — ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅅ ㅇ ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ A F O Z #
 * 영문은 A F O Z 네 글자만 보인다. 그 사이 글자(B~E 등)를 누르면 어느 칸으로 가는지는 미확인.
 */
export const INDEX_BAR_LABELS = ['ㄱ', 'ㄴ', 'ㄷ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅅ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ', 'A', 'F', 'O', 'Z', '#'] as const

function isSyllable(code: number): boolean {
  return code >= SYLLABLE_FIRST && code <= SYLLABLE_LAST
}

/** 한 글자의 초성. 완성 음절이면 그 초성, 자음 낱자(ㄱ 등)면 그대로, 그 밖은 null */
export function initialOf(ch: string): string | null {
  const code = ch.charCodeAt(0)
  if (isSyllable(code)) return INITIALS[Math.floor((code - SYLLABLE_FIRST) / PER_INITIAL)]
  return INITIALS.includes(ch) ? ch : null
}

/** 글자마다 초성으로 바꾼다. 한글이 아닌 글자는 그대로 둔다. 예) "홍길동 A" → "ㅎㄱㄷ A" */
export function getChosung(text: string): string {
  let out = ''
  for (const ch of text) out += initialOf(ch) ?? ch
  return out
}

/** 이름이 들어갈 색인 칸: 'ㄱ'~'ㅎ'(14개), 'A'~'Z', 그 밖(숫자·기호·이모지)은 '#' */
export function indexKeyOf(name: string): string {
  const first = name.trim().charAt(0)
  if (!first) return '#'
  const initial = initialOf(first)
  if (initial) return PLAIN[initial] ?? initial
  if (/[A-Za-z]/.test(first)) return first.toUpperCase()
  return '#'
}

/** 색인 칸의 묶음 순서: 한글(0) → 영문(1) → 그 밖(2). 색인 막대의 순서를 따른다. */
function groupOf(name: string): number {
  const key = indexKeyOf(name)
  if (key === '#') return 2
  return /[A-Z]/.test(key) ? 1 : 0
}

const collator = new Intl.Collator('ko')

/**
 * 이름 정렬(가나다순).
 * - 묶음 순서(한글 → 영문 → 기호)는 색인 막대(INDEX_BAR_LABELS)의 순서에서 가져왔다. 목록 끝(영문·기호 줄)은 영상에서 보지 못했다.
 * - 같은 묶음 안에서는 한국어 정렬 규칙(Intl.Collator 'ko')을 쓴다. 영상(video1 t012~t016)의 ㄱ·ㅇ 칸에서 본 순서가
 *   이 규칙으로 그대로 나온다: 자음 낱자가 같은 초성 음절들 앞·사이에 오고, 둘째 글자의 낱자도 초성 자리에서 비교된다.
 *   더미 예) ㄱ → ㄱ나들이 → ㄱ사과농장 → ㄱㅈ → 가람 → 가빈,  ㅇ → ㅇㄱ → ㅇㅎ → 아델리
 */
export function compareNames(a: string, b: string): number {
  return groupOf(a) - groupOf(b) || collator.compare(a, b)
}

/** 이름 순으로 정렬한 새 배열 */
export function sortByName<T>(items: readonly T[], nameOf: (item: T) => string): T[] {
  return [...items].sort((x, y) => compareNames(nameOf(x), nameOf(y)))
}

function charMatches(target: string, query: string): boolean {
  if (target === query) return true
  // 검색어 글자가 자음 낱자이면 대상 글자의 초성과 비교한다(초성 검색).
  if (INITIALS.includes(query)) return initialOf(target) === query
  return target.toLowerCase() === query.toLowerCase()
}

/**
 * 검색어가 대상 문자열의 어디에 맞는지. 맞는 곳이 없으면 null.
 * 글자 단위로 비교하며, 검색어의 자음 낱자는 초성으로 맞춘다. 예) findMatch("박남희", "ㄴㅎ") → { start: 1, end: 3 }
 * 검색 결과에서 맞은 부분을 강조할 때 start~end 를 쓴다(video1 t092 검색 결과의 파란 글자).
 */
export function findMatch(target: string, query: string): { start: number; end: number } | null {
  const q = [...query.trim()]
  const t = [...target]
  if (q.length === 0 || q.length > t.length) return null
  for (let i = 0; i + q.length <= t.length; i++) {
    if (q.every((ch, j) => charMatches(t[i + j], ch))) {
      // 위치는 UTF-16 길이로 돌려준다(String.slice 에 바로 쓰도록).
      const start = t.slice(0, i).join('').length
      return { start, end: start + t.slice(i, i + q.length).join('').length }
    }
  }
  return null
}

/** 초성 검색 포함 부분 일치 */
export function matchesQuery(target: string, query: string): boolean {
  return findMatch(target, query) !== null
}
