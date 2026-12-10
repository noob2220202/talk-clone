/**
 * 편집으로 새로 만드는 것(친구·방·게시물·최근 검색어·사진)의 id.
 * 예시 데이터의 id(friend-0001, general …)와 섞여도 알아보기 쉽게 앞에 종류를 붙인다. 예) 'friend-k3x9q2ab'
 * 시계(now)를 쓰지 않는 이유: 시계를 멈춰 두면 같은 값이 계속 나온다. 난수 8자리(36진수)라 겹칠 일은 사실상 없다.
 */
export function newId(prefix: string): string {
  const random = Math.random().toString(36).slice(2, 10).padEnd(8, '0')
  return `${prefix}-${random}`
}
