/*
 * 상태바 밑 처리: 머리 영역이 숨어 본문이 상태바 밑까지 올라왔을 때, 맨 위에 흰 그라데이션이 덮인다.
 *
 * 잰 값(흰 덮개의 불투명도 = (보이는 색 − 본문 색) / (흰색 − 본문 색)):
 *   more-scrolled-weather.jpg x 20 (바탕 #f5f5f5): y 0..16 → 1, 17..24 → 0.8, 25..32 → 0.6, 33..40 → 0.4, 41..51 → 0.2, 52.. → 0
 *   video1 t138 x 130 (청록 카드, 다른 탭·다른 배경색): 23 → 0.85, 27 → 0.63, 32 → 0.47, 38 → 0.31, 44 → 0.16, 50 → 0.06, 55 → 0
 * 두 곳이 같은 모양이라 탭·배경과 상관없이 하나로 둔다. 표의 점을 그대로 색 멈춤점으로 옮겼다.
 * 머리 영역이 보일 때도 덮여 있지만, 그때는 밑이 흰 바탕이라 보이지 않는다.
 * 높이는 상태바 높이(--inset-top, 기준 48u)에 비례한다(기준에서 54u = 48 × 1.125). 앱이 상태바 밑까지 그리지 않는 기기
 * (안드로이드 앱에서 웹뷰가 상태바 아래에서 시작해 --inset-top 이 0)에서는 높이 0 이라 본문 맨 위(내 프로필)를 흐리게 덮지 않는다.
 */
const STOPS: [number, number][] = [
  [14, 1],
  [21.5, 0.82],
  [28.5, 0.6],
  [36, 0.4],
  [44, 0.2],
  [49, 0.08],
  [54, 0],
]

/** 기준에서 덮개 전체 높이(u) */
const HEIGHT = 54
/** 상태바 높이에 곱해 덮개 높이를 얻는 값(54 / 48) */
const HEIGHT_PER_INSET = HEIGHT / 48

const gradient = `linear-gradient(to bottom, ${STOPS.map(([y, a]) => `rgba(255,255,255,${a}) ${((y / HEIGHT) * 100).toFixed(2)}%`).join(', ')})`

export function StatusBarScrim() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 z-20"
      style={{ height: `calc(var(--inset-top) * ${HEIGHT_PER_INSET})`, backgroundImage: gradient }}
    />
  )
}
