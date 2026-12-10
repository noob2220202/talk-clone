import { findMatch } from '@/lib/hangul'

/*
 * 메시지 결과 한 줄에 보일 글(명세 1.8절). 한 줄에 다 안 들어가는 글은 끝을 "…"로 자르는데(CSS 가 한다),
 * 검색어가 글의 뒤쪽에 있으면 앞부분을 잘라 내고 "…"를 붙여 검색어가 앞쪽에 보이게 한다.
 *
 * 기준(video1 t093)의 세 줄:
 *   0번: 검색어가 넷째 글자(앞 3자) → 자르지 않음
 *   1번: "…" + 앞 낱말 둘(11자: "크리스퍼™ 이들의 만") + 검색어
 *   2번: "…" + 앞 낱말 하나(7자) + 검색어
 * 셋 다 낱말 첫 글자에서 잘렸고, 남긴 앞 글자 수는 11 을 넘지 않았다. 그래서 규칙을
 * "검색어 앞에 남기는 글이 LEAD_MAX 자를 넘지 않는 한 가장 앞의 낱말 첫 글자부터 보인다" 로 정했다.
 * 2번이 낱말 하나만 남긴 것은 그 앞 낱말까지 넣으면 11자를 넘었기 때문으로 본다(그 앞 낱말의 길이는 잘려서 못 봄).
 * 기준 앱의 실제 규칙(서버가 정하는지, 글자 수인지 폭인지)은 미확인이다.
 */

/** 검색어 앞에 남기는 최대 글자 수. 기준 1번 줄이 남긴 11자(이것보다 작으면 1번 줄이 기준과 달라진다) */
export const LEAD_MAX = 11

/** 앞을 잘라 냈을 때 붙이는 말줄임. 끝의 말줄임(글꼴의 "…")과 점 간격이 같았다(t093 1·2번 줄: 둘 다 점 간격 6, 폭 15) */
export const LEAD_ELLIPSIS = '…'

export type Snippet = {
  text: string
  /** 강조할 범위(text 안의 UTF-16 위치). 맞는 곳이 없으면 null */
  match: { start: number; end: number } | null
}

/** 한 줄로 보이게 줄바꿈을 빈칸으로 바꾼 글(메시지 줄과 채팅방 미리보기가 함께 쓴다 — 기준 t093 미리보기는 첫 줄 뒤에 둘째 줄이 이어서 보인다) */
export function oneLine(text: string): string {
  return text.replace(/\s*\n\s*/g, ' ')
}

export function messageSnippet(text: string, query: string): Snippet {
  const line = oneLine(text)
  const match = findMatch(line, query)
  if (!match || match.start <= LEAD_MAX) return { text: line, match }
  // 검색어 앞 LEAD_MAX 자 안에서 가장 앞의 낱말 첫 글자. 그런 곳이 없으면(아주 긴 낱말) 낱말 중간에서 자른다.
  let cut = match.start - LEAD_MAX
  for (let i = cut; i <= match.start; i++) {
    if (i === 0 || line[i - 1] === ' ') {
      cut = i
      break
    }
  }
  // 이모지 같은 두 칸짜리 글자(서로게이트 쌍)의 가운데에서 자르지 않는다
  if (/[\uDC00-\uDFFF]/.test(line[cut] ?? '')) cut += 1
  const shift = LEAD_ELLIPSIS.length - cut
  return {
    text: LEAD_ELLIPSIS + line.slice(cut),
    match: { start: match.start + shift, end: match.end + shift },
  }
}
