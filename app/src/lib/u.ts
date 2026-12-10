/**
 * 길이 n(u)을 CSS 값으로 바꾼다. 1u = 화면 폭 ÷ 720 (index.css 의 --spacing).
 * Tailwind 클래스로 쓸 수 없는 값(그림자, transform, 그라데이션 위치 등)에만 쓴다.
 *   style={{ boxShadow: `0 ${u(4)} ${u(16)} rgba(0,0,0,.12)` }}
 */
export function u(n: number): string {
  return `calc(var(--spacing) * ${n})`
}
