import type { NowAd, OpenChatRow } from '@/screens/now/content'

/** 목록의 한 칸: 오픈채팅 줄 또는 광고 줄(index = 광고 묶음 안의 순번, 편집·검수용) */
export type NowItem = { kind: 'row'; row: OpenChatRow } | { kind: 'ad'; ad: NowAd; index: number }

/**
 * 오픈채팅 줄을 마지막 메시지 시각의 늦은 순으로 놓고(#22·video1 의 표기 순서: 어제 → 11월 21일 → … → 2025.02.05),
 * 광고 줄을 "몇 번째 줄 다음"(afterRows) 자리에 끼운다. 같은 자리면 광고 묶음의 순서대로.
 * 줄이 afterRows 개보다 적으면 그 광고는 넣지 않는다 — 줄이 모자랄 때 광고가 어디에 나오는지 기준에 없다(채팅 탭 목록 광고와 같은 규칙).
 * 시각이 같은 줄은 원래 순서를 지킨다(Array.prototype.sort 는 안정 정렬).
 */
export function buildItems(rows: readonly OpenChatRow[], ads: readonly NowAd[]): NowItem[] {
  const sorted = [...rows].sort((a, b) => b.at - a.at)
  const placed = ads
    .map((ad, index) => ({ ad, index }))
    .filter(({ ad }) => ad.afterRows <= sorted.length)
    .sort((a, b) => a.ad.afterRows - b.ad.afterRows || a.index - b.index)
  const items: NowItem[] = []
  let next = 0
  for (let i = 0; i <= sorted.length; i++) {
    while (next < placed.length && placed[next].ad.afterRows === i) {
      items.push({ kind: 'ad', ...placed[next] })
      next++
    }
    if (i < sorted.length) items.push({ kind: 'row', row: sorted[i] })
  }
  return items
}
