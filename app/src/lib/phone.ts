/**
 * 전화번호를 숫자만 남긴 꼴로. 저장(친구 시트)·찾기(연락처로 추가)·중복 검사가 모두 이 함수를 써서
 * "010-0000-0000" 과 "01000000000" 을 같은 번호로 본다. 숫자가 하나도 없으면 빈 글자.
 */
export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '')
}

/**
 * 화면에 보여 줄 꼴: 숫자만 남긴 뒤 휴대폰 번호(010 으로 시작하는 11자리)는 3-4-4, 10자리는 3-3-4(서울 02 는 2-4-4 · 2-3-4)로 끊는다.
 * 그 밖의 길이는 숫자만 남긴 그대로. 영상 4 통화하기 시트의 "010-0000-0000" 꼴.
 */
export function formatPhone(phone: string): string {
  const d = normalizePhone(phone)
  if (d.startsWith('02') && (d.length === 9 || d.length === 10)) return `${d.slice(0, 2)}-${d.slice(2, d.length - 4)}-${d.slice(-4)}`
  if (d.length === 11) return `${d.slice(0, 3)}-${d.slice(3, 7)}-${d.slice(7)}`
  if (d.length === 10) return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`
  return d
}
