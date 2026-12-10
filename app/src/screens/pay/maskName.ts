/**
 * 송금 화면의 가린 이름(video3 k029: 받는 사람 그림 아래 "가*나" 꼴 + 파란 확인 표시).
 * 기준의 이름은 실제 사람의 실명이라 옮기지 않는다. 데이터에 실명 칸이 없으므로 친구 이름으로 같은 꼴을 만든다(정한 규칙):
 *   3글자 이상 = 첫 글자 + 가운데 '*' + 끝 글자, 2글자 = 첫 글자 + '*', 1글자 = 그대로.
 */
export function maskName(name: string): string {
  const chars = Array.from(name.trim())
  if (chars.length <= 1) return chars.join('')
  if (chars.length === 2) return `${chars[0]}*`
  return `${chars[0]}${'*'.repeat(chars.length - 2)}${chars[chars.length - 1]}`
}
