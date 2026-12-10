/*
 * 쇼핑 화면의 숫자 표기. 상품 자료(products.ts)에는 숫자만 두고, 쉼표·단위는 여기서 붙인다.
 * 그래서 값이 커지거나 작아져도(990원, 1,234,000원) 같은 꼴로 그려진다.
 * 기준 화면의 표기: "25,500원", "10%", "5,758명", "378개" (video1 t140~t142).
 */
const number = new Intl.NumberFormat("ko-KR");

/** 1234 → "1,234" */
export function formatCount(n: number): string {
  return number.format(n);
}

/** 25500 → "25,500원" */
export function formatWon(n: number): string {
  return `${number.format(n)}원`;
}
