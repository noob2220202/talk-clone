import { motion } from "motion/react";
import { u } from "@/lib/u";

/*
 * 쇼핑 탭을 연 직후의 도는 원(video1 t127, docs/spec/shop.md 1.A·3절).
 *   - 바깥 지름 74.7, 선 두께 7.5, 색 #141414, 끝이 둥근 호.
 *   - 시계 방향으로 돈다: 호 무게중심의 각도가 1초에 약 465° 바뀌었다(127.30~128.30초 30fps).
 *   - 호의 길이가 길어졌다 짧아진다: 잉크 픽셀 수 248 → 최대 1141 → 115. 원 둘레 전체의 잉크가 약 1583 이므로
 *     둘레의 0.16 → 0.72 → 0.07 이다. 한 번 늘었다 주는 데 약 1초.
 * 가속 곡선은 잴 수 없어(미확인) 일정한 빠르기로 둔다.
 */
const OUTER = 74.7;
const STROKE = 7.5;
const RADIUS = (OUTER - STROKE) / 2;
const DEG_PER_SECOND = 465;

export function LoadingSpinner() {
  return (
    <motion.svg
      viewBox={`0 0 ${OUTER} ${OUTER}`}
      role="progressbar"
      aria-label="불러오는 중"
      data-testid="shop-spinner"
      style={{ width: u(OUTER), height: u(OUTER) }}
      animate={{ rotate: 360 }}
      transition={{
        duration: 360 / DEG_PER_SECOND,
        ease: "linear",
        repeat: Infinity,
      }}
    >
      <motion.circle
        cx={OUTER / 2}
        cy={OUTER / 2}
        r={RADIUS}
        fill="none"
        stroke="#141414"
        strokeWidth={STROKE}
        strokeLinecap="round"
        initial={{ pathLength: 0.16 }}
        animate={{ pathLength: [0.16, 0.72, 0.07] }}
        transition={{ duration: 1, ease: "linear", repeat: Infinity }}
      />
    </motion.svg>
  );
}
