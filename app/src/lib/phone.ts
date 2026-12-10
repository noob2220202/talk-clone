/**
 * 전화번호를 숫자만 남긴 꼴로. 저장(친구 시트)·찾기(연락처로 추가)·중복 검사가 모두 이 함수를 써서
 * "010-0000-0000" 과 "01000000000" 을 같은 번호로 본다. 숫자가 하나도 없으면 빈 글자.
 */
export function normalizePhone(phone: string): string {
  return phone.replace(/\D/g, '')
}
