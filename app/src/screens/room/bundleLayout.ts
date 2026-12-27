/**
 * 사진 묶음의 줄 나누기: 한 줄 최대 3칸. 3장 이하는 한 줄.
 * 나머지가 1이면 앞의 두 줄을 2칸씩(4 → 2·2, 7 → 2·2·3), 나머지가 2면 첫 줄만 2칸(5 → 2·3, 8 → 2·3·3).
 * 한 칸만 외로 남는 줄이 없게 하려는 정한 규칙(카카오의 실제 배치는 미확인).
 */
export function bundleRows(n: number): number[] {
  if (n <= 0) return []
  if (n <= 3) return [n]
  const rest = n % 3
  const threes = Math.floor(n / 3)
  if (rest === 0) return Array.from({ length: threes }, () => 3)
  if (rest === 1) return [2, 2, ...Array.from({ length: threes - 1 }, () => 3)]
  return [2, ...Array.from({ length: threes }, () => 3)]
}
