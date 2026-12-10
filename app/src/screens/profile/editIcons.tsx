import { useId } from 'react'
import { BoxSvg } from '@/screens/profile/icons'

/*
 * 프로필 편집 화면(#05)의 아이콘. viewBox = 기준 화면 좌표(icons.tsx 와 같은 방식). 잰 값은 docs/spec/profile.md 3절.
 */

const LINE = { stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' } as const

/** 휴지통(#05 잉크 x 565..598, y 87..122, 흰색 50% #bac3cb, 굵기 2.2) */
export function TrashIcon() {
  return (
    <BoxSvg box={[562, 84, 40, 41]}>
      <path d="M566 94.5H597M575.5 94.5V88.6H587.5V94.5" strokeWidth={2.2} {...LINE} />
      <path d="M568.5 95V119.5C568.5 121 569.5 122 571 122H592C593.5 122 594.5 121 594.5 119.5V95" strokeWidth={2.2} {...LINE} />
      <path d="M577 101.5V115M586 101.5V115" strokeWidth={2.2} {...LINE} />
    </BoxSvg>
  )
}

/** 연필(#05 잉크 x 654..674, 이름 줄 y 803..823 / 상태 줄 875..895, #bdc2c8 = 흰색 50%). y 는 잉크 윗변 */
export function PencilIcon({ y }: { y: number }) {
  return (
    <BoxSvg box={[652, y - 2, 24, 24]}>
      <path d={`M658.2 ${y + 16.6}L665.8 ${y + 9}`} strokeWidth={6.4} {...LINE} />
      <circle cx={670.6} cy={y + 3.8} r={3.6} fill="currentColor" />
    </BoxSvg>
  )
}

/** 사진 위 카메라 표시(#05: 흰 원 지름 40, 가운데 127·747.5 / 검정 #222 카메라 x 116..138, y 737..756) */
export function CameraBadge() {
  return (
    <BoxSvg box={[106, 727, 42, 42]}>
      <circle cx={127} cy={747.5} r={20} fill="#ffffff" />
      <path d="M122 740.5L123.5 737.5H130.5L132 740.5Z" fill="#222222" />
      <rect x={116} y={740.5} width={22.5} height={16} rx={1.5} fill="#222222" />
      <circle cx={127.2} cy={748.5} r={4.4} stroke="#ffffff" strokeWidth={1.6} />
    </BoxSvg>
  )
}

/** "배경 편집" 안의 흰 카메라(#05 x 294.5..316.5, y 976..998, 렌즈 자리는 뚫림) */
export function FilledCameraIcon() {
  const id = useId()
  return (
    <BoxSvg box={[292, 974, 27, 27]}>
      <defs>
        <mask id={`${id}-lens`}>
          <rect x={292} y={974} width={27} height={27} fill="#ffffff" />
          <circle cx={305.5} cy={989} r={5.6} fill="#000000" />
          <circle cx={305.5} cy={989} r={3} fill="#ffffff" />
        </mask>
      </defs>
      <g mask={`url(#${id}-lens)`} fill="currentColor">
        <path d="M300.5 978.6L302 976.2H309.5L311 978.6Z" />
        <rect x={294.5} y={978.5} width={22} height={19.5} rx={2.5} />
      </g>
    </BoxSvg>
  )
}

/*
 * 아래 도구 여섯(#05 y 1486..1533, 가운데 x 84.5 + 110k): 스티커, 누르기(손), 글자(T), 날짜(31), 음악, 얼굴.
 * 모두 흰색. 무늬(별·숫자·눈)는 바탕이 비쳐 보이게 뚫었다(mask).
 */

/**
 * 스티커(#05 x 62..107, y 1490..1534): 흰 원(가운데 84.98,1511.95 · 반지름 22.28)에서 별(가운데 85.01,1512.49 · 바깥 반지름 10.63 ·
 * 안쪽 0.563배, 모서리를 1.65 굵기로 둥글림)을 뚫고, 오른쪽 아래가 벗겨진 꼴: 벗겨진 틈(88.25,1533.1 → 106.25,1515.25 곡선, 굵기 2.25)과
 * 그 바깥(87.25,1536.25 → 107.5,1516 곡선 너머)을 잘라 낸다. 모두 #05 에 대고 1배 그림과의 화소 차이가 가장 작아지게 맞춘 값(제곱 오차 2935 → 86).
 */
export function StickerTool() {
  const id = useId()
  return (
    <BoxSvg box={[61, 1488, 48, 48]}>
      <defs>
        <mask id={`${id}-m`}>
          <rect x={61} y={1488} width={48} height={48} fill="#ffffff" />
          <path
            d="M85.01 1501.86L88.53 1507.65L95.12 1509.2L90.7 1514.34L91.26 1521.08L85.01 1518.47L78.77 1521.08L79.32 1514.34L74.91 1509.2L81.5 1507.65Z"
            fill="#000000"
            stroke="#000000"
            strokeWidth={1.65}
            strokeLinejoin="round"
          />
          <path d="M88.25 1533.13Q92.25 1519 106.25 1515.25" stroke="#000000" strokeWidth={2.25} strokeLinecap="round" fill="none" />
          <path d="M87.25 1536.25Q100 1522.5 107.5 1516L117.5 1516L117.5 1546.25L87.25 1546.25Z" fill="#000000" />
        </mask>
      </defs>
      <circle cx={84.98} cy={1511.95} r={22.28} fill="currentColor" mask={`url(#${id}-m)`} />
    </BoxSvg>
  )
}

/**
 * 손(#05 x 174..212, y 1489..1534): 누르는 자리를 가리키는 호(가운데 184.39,1499.83 · 반지름 8.6 · 138°→364° · 굵기 2.7)와
 * 비스듬한 집게손가락·접은 손가락 셋·엄지가 붙은 손(점 21개를 지나는 닫힌 곡선). 엄지와 집게손가락 사이, 집게손가락과 둘째 손가락 사이,
 * 둘째·셋째 손가락 사이의 틈은 바탕이 비쳐 보이게 뚫었다. #05 에 대고 맞춘 값(제곱 오차 4691 → 69).
 */
export function TouchTool() {
  const id = useId()
  return (
    <BoxSvg box={[171, 1488, 44, 48]}>
      <defs>
        <mask id={`${id}-m`}>
          <rect x={171} y={1488} width={44} height={48} fill="#ffffff" />
          <g stroke="#000000" strokeLinecap="round">
            <path d="M183.75 1514.8L188.3 1520.31" strokeWidth={2.1} />
            <path d="M189.56 1505.75L191.91 1512.31" strokeWidth={1.7} />
            <path d="M196.79 1508L197.4 1510.19" strokeWidth={1.7} />
          </g>
        </mask>
      </defs>
      <path d="M177.98 1505.57A8.6 8.6 0 1 1 192.96 1500.48" strokeWidth={2.7} {...LINE} />
      <path
        d="M184.55 1496.19C185.34 1496.5 185.75 1497.83 186.5 1499.44C187.25 1501.04 187.73 1504.71 189.05 1505.81C190.37 1506.92 193.28 1505.66 194.44 1506.08C195.6 1506.49 195.16 1508.41 196 1508.31C196.84 1508.22 198.19 1505.17 199.5 1505.49C200.81 1505.81 203.13 1510.2 203.88 1510.25C204.63 1510.3 203.21 1506.04 204 1505.8C204.79 1505.56 207.38 1506.7 208.63 1508.81C209.88 1510.93 211.1 1515.83 211.5 1518.5C211.9 1521.17 211.7 1522.9 211 1524.81C210.3 1526.73 209.24 1528.59 207.31 1530C205.39 1531.41 202.16 1533.05 199.44 1533.3C196.72 1533.55 193.6 1533.06 191 1531.5C188.4 1529.94 185.81 1526.31 183.81 1523.94C181.81 1521.56 179.38 1518.78 179 1517.25C178.63 1515.72 180.04 1514.42 181.56 1514.74C183.08 1515.06 187.32 1519.58 188.11 1519.19C188.9 1518.79 187.29 1515.44 186.3 1512.38C185.31 1509.31 182.96 1503.28 182.2 1500.81C181.44 1498.34 181.36 1498.33 181.75 1497.56C182.14 1496.79 183.76 1495.88 184.55 1496.19Z"
        fill="currentColor"
        mask={`url(#${id}-m)`}
      />
    </BoxSvg>
  )
}

/**
 * T(#05 잉크, 밝기 반값 자리): 윗줄 x 287.8..322.2 · y 1494.8..1500.0, 양끝 내림 폭 5.2 · 아래 끝 1505.2,
 * 기둥 x 302.74..307.5, 받침 x 298.5..311.5 · y 1524.0..1529.2, 모서리 약 1(1495.5 줄은 288.8..321.2).
 */
export function TextTool() {
  return (
    <BoxSvg box={[285, 1492, 40, 40]}>
      <g fill="currentColor">
        <rect x={287.8} y={1494.8} width={34.4} height={5.2} rx={1} />
        <rect x={287.8} y={1494.8} width={5.2} height={10.4} rx={1} />
        <rect x={317} y={1494.8} width={5.2} height={10.4} rx={1} />
        <rect x={302.75} y={1496} width={4.75} height={30} />
        <rect x={298.5} y={1524} width={13} height={5.15} rx={1} />
      </g>
    </BoxSvg>
  )
}

export function CalendarTool() {
  const id = useId()
  return (
    <BoxSvg box={[393, 1488, 44, 46]}>
      <defs>
        <mask id={`${id}-m`}>
          <rect x={393} y={1488} width={44} height={46} fill="#ffffff" />
          <text x={414.5} y={1523.5} textAnchor="middle" fontSize={21} fontWeight={600} fill="#000000">
            31
          </text>
        </mask>
      </defs>
      <g fill="currentColor" mask={`url(#${id}-m)`}>
        <rect x={396} y={1495.5} width={37} height={35.5} rx={2.5} />
        <rect x={402.6} y={1491} width={2.8} height={7} rx={1} />
        <rect x={413.6} y={1491} width={2.8} height={7} rx={1} />
        <rect x={424.6} y={1491} width={2.8} height={7} rx={1} />
      </g>
    </BoxSvg>
  )
}

export function MusicTool() {
  return (
    <BoxSvg box={[503, 1489, 42, 45]}>
      <g fill="currentColor">
        <circle cx={512.4} cy={1525.4} r={6.4} />
        <circle cx={535.2} cy={1521.6} r={6.4} />
        <path d="M516.6 1500.6L541.8 1492.6V1521H537.6V1501.2L520.8 1506.4V1525H516.6Z" />
      </g>
    </BoxSvg>
  )
}

export function FaceTool() {
  const id = useId()
  return (
    <BoxSvg box={[612, 1489, 46, 46]}>
      <defs>
        <mask id={`${id}-m`}>
          <rect x={612} y={1489} width={46} height={46} fill="#ffffff" />
          <g stroke="#000000" strokeLinecap="round" fill="none">
            <path d="M625.6 1503.4V1507.2M643.4 1503.4V1507.2" strokeWidth={2.6} />
            <path d="M634.6 1508.2C633 1508.6 632.4 1510.4 633.4 1511.6C634 1512.3 634.9 1512.6 635.8 1512.6" strokeWidth={2.2} />
            <path d="M624.4 1515.8C627 1520.4 632 1522.6 636.8 1521.6C640.2 1520.9 643.2 1518.8 645 1515.8" strokeWidth={2.6} />
          </g>
        </mask>
      </defs>
      <circle cx={634.6} cy={1511.6} r={20.8} fill="currentColor" mask={`url(#${id}-m)`} />
    </BoxSvg>
  )
}
