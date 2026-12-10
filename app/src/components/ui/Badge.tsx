/*
 * 빨간 배지. 잰 값은 video1 채팅 목록(t104 뒤 화면, t112~t113)·friends.jpg(영상·스크린샷, ±2).
 *   - 숫자: 지름 35 원, #ff472b(가운데 화소 #fd482b~#ff472b), 흰 숫자. 숫자 "2" 잉크 10 x 15 → Roboto fs 21.
 *     두 자리는 폭 44(646..689) 알약 → 좌우 여백 11.5. 세 자리 이상은 기준에 없음(같은 규칙으로 늘어남).
 *   - 넘침: max 보다 크면 "max+"(예 "300+"). 상한은 카카오 고객센터 도움말의 공식 값이다(docs/research/edit-research.md 3절,
 *     https://cs.kakao.com/helps_html/1073209649): 채팅 목록의 채팅방 하나 300+, 채팅 목록(전체)·앱 아이콘 999+.
 *     이 부품은 채팅 목록 줄의 배지이므로 기본 max 는 300 이다. 넘친 배지의 모양(폭·글자)은 기준에 없어 숫자 배지 규칙을 그대로 늘린다
 *     ("300+" 네 글자 → 좌우 여백 11.5 그대로, 폭은 글자에 맞춰 늘어남).
 *   - 점: 8 x 8 원(친구 탭 업데이트 표시).
 * 하단 탭·칩의 배지(높이 29)는 chrome 담당의 CountBadge 를 쓴다.
 */

/** 채팅 목록 줄(채팅방 하나)의 배지 상한: 넘으면 "300+"(공식 도움말, 위 주석). Badge 의 기본 max */
export const ROOM_BADGE_MAX = 300
/** 채팅 목록 전체·앱 아이콘의 상한: 넘으면 "999+"(공식 도움말). 하단 탭 배지에 쓸지는 chrome 담당이 정한다(도움말이 하단 탭을 뜻하는지는 미확인) */
export const LIST_BADGE_MAX = 999

type BadgeProps =
  | { kind: 'count'; count: number; max?: number; className?: string; testId?: string }
  | { kind: 'dot'; className?: string; testId?: string }

export function Badge(props: BadgeProps) {
  const { className = '', testId } = props
  if (props.kind === 'dot') {
    return <span aria-hidden data-testid={testId} className={`inline-block size-8 shrink-0 rounded-full bg-badge ${className}`} />
  }
  const max = props.max ?? ROOM_BADGE_MAX
  const text = props.count > max ? `${max}+` : String(props.count)
  return (
    <span
      data-testid={testId}
      className={`inline-flex h-35 min-w-35 shrink-0 items-center justify-center rounded-full bg-badge px-11.5 fs-21 leading-none text-white ${className}`}
    >
      {text}
    </span>
  )
}
