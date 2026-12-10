import { motion } from 'motion/react'
import { u } from '@/lib/u'

/*
 * 지갑·게임 칩을 막 연 순간의 도는 원(영상3 지갑 f2938~f2949, 게임 f2976~f2991 — 둘 다 0.2~0.25초만 보인다).
 * 쇼핑 탭에도 도는 원(screens/shop/LoadingSpinner)이 있지만 다른 구역의 파일이라 가져다 쓰지 않고 여기에 둔다
 * (여러 화면이 함께 쓰는 부품은 공용 구역 것만 쓴다 — COMMON 6절. 공용으로 옮겨 달라는 요청: docs/requests/video3-more.md 5).
 *
 * 모양(영상, ±0.5. 좌표는 연속 좌표 — 픽셀 i 는 i..i+1): 끝이 둥근 호, 바깥 지름 75, 선 굵기 6, 색 #141414.
 *   선의 가운데(어두운 정도의 무게중심): 왼쪽 325.3 · 오른쪽 394.2(f2990 y 985), 아래 1019.6(f2986~f2991 x 360), 위 950.7(f2938 x 360)
 *   → 원의 가운데 (359.8, 985.2), 선 가운데 반지름 34.5, 선 굵기 5.9~6.0(가로 줄의 어두운 정도 합). 선 가운데 색 #0f0f0f~#1b1b1b.
 *   같은 영상의 쇼핑 원(f1417)은 선이 7.4 로 더 굵다(322.4..329.9, 789.4..796.6) — 그래서 따로 잰 값으로 그린다.
 *
 * 움직임(각도는 12시 = 0°, 시계 방향. 호의 덮인 범위를 10° 칸으로 잼 → ±10°):
 *   칩 화면에서는 시작만 보인다 — 12시에서 10° 호로 시작해(f2938) 시계 방향으로 자란다.
 *   그 뒤는 칩 화면에 없어 같은 영상 쇼핑 탭의 원(f1389~f1438)으로 이었다: 게임 f2991 과 쇼핑 f1395 의 호(꼬리 70°·머리 290°)가 같아
 *   그 둘을 같은 순간으로 맞추고, 지갑 f2945 와 게임 f2976 의 호(40°)로 지갑 시작을 맞췄다. 쇼핑 원은 f1438 뒤에 사라져 그 뒤는 미확인.
 *   - 호 길이: 아래 ARC(시각 = 지갑 f2938 부터 초)
 *   - 꼬리는 1.102초 동안 469° 나아간다(1°→470°) → 일정한 빠르기로 돌린다. 자라는 동안 꼬리가 늦고 줄 때 따라잡는 것(꼬리 빠르기
 *     200~1700°/초)은 그리지 않았다. 끝(50°)에서 처음(10°)으로 넘어가는 모양은 자료에 없어 한 번에 바뀐다(미확인).
 */
const OUTER = 75
const STROKE = 6
const RADIUS = (OUTER - STROKE) / 2

/** [시각(초), 호 길이(°)] — 0 f2938 · 0.364 f2991=f1395 · … · 1.102 f1438 */
const ARC: [number, number][] = [
  [0, 10],
  [0.364, 220],
  [0.464, 265],
  [0.547, 280],
  [0.649, 290],
  [0.749, 280],
  [0.835, 250],
  [0.882, 220],
  [0.931, 150],
  [0.981, 95],
  [1.031, 70],
  [1.102, 50],
]
const CYCLE = ARC[ARC.length - 1][0]
/** 꼬리의 평균 빠르기(°/초) */
const DEG_PER_SECOND = 469 / CYCLE

export function MoreSpinner() {
  return (
    <motion.svg
      viewBox={`0 0 ${OUTER} ${OUTER}`}
      role="progressbar"
      aria-label="불러오는 중"
      data-testid="more-spinner"
      style={{ width: u(OUTER), height: u(OUTER) }}
      // 원의 길(path)은 3시에서 시작하므로 -90° 돌려 12시에서 시작하게 한다(f2938·f2976 의 호가 12시에서 시작)
      initial={{ rotate: -90 }}
      animate={{ rotate: 270 }}
      transition={{ duration: 360 / DEG_PER_SECOND, ease: 'linear', repeat: Infinity }}
    >
      <motion.circle
        cx={OUTER / 2}
        cy={OUTER / 2}
        r={RADIUS}
        fill="none"
        stroke="#141414"
        strokeWidth={STROKE}
        strokeLinecap="round"
        initial={{ pathLength: ARC[0][1] / 360 }}
        animate={{ pathLength: ARC.map(([, deg]) => deg / 360) }}
        transition={{ duration: CYCLE, times: ARC.map(([t]) => t / CYCLE), ease: 'linear', repeat: Infinity }}
      />
    </motion.svg>
  )
}
