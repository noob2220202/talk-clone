/**
 * 설정 아이콘(톱니)의 바깥 외곽선. 가운데가 (0,0) 인 좌표로 만든다.
 *
 * chats.jpg 의 톱니를 가운데 (664.5, 104) 에서 7.5° 마다 재어 보니(바깥 가장자리 반지름),
 *   꽃잎 6개(30°, 90°, 150° … 위·아래가 꽃잎), 꽃잎 끝 19.4u, 꽃잎 사이 오목한 곳 16.2u,
 *   꽃잎은 끝이 넓고 평평하며 오목한 곳은 좁다.
 * 그래서 바깥 반지름을 r(φ) = 16.2 + 3.3 × ((1 + cos 6φ) / 2)^0.6 로 두었다(φ 는 꽃잎 가운데에서 잰 각도).
 * 지수 0.6 이 꽃잎을 넓게 만든다. 15°: 18.4(잰 값 18.5), 22.5°: 17.2(16.75~17.5) 로 맞는다.
 * 선 굵기 3.8 의 가운데 선을 그려야 하므로 반지름에서 1.9 를 뺀다.
 */
const STROKE = 3.8
const STEPS = 120

function outerRadius(angleDeg: number): number {
  const phi = ((angleDeg - 90) * Math.PI) / 180
  return 16.2 + 3.3 * ((1 + Math.cos(6 * phi)) / 2) ** 0.6
}

function buildPath(): string {
  const points: string[] = []
  for (let i = 0; i < STEPS; i++) {
    const deg = (360 * i) / STEPS
    const r = outerRadius(deg) - STROKE / 2
    const t = (deg * Math.PI) / 180
    points.push(`${(r * Math.cos(t)).toFixed(2)} ${(-r * Math.sin(t)).toFixed(2)}`)
  }
  return `M${points.join(' L')} Z`
}

export const GEAR_OUTLINE_PATH = buildPath()
