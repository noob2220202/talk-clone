import type { SVGProps } from 'react'

/*
 * 하단 탭 아이콘 5종. 선택/비선택은 모양이 같고 색만 다르다(friends.jpg ↔ chats.jpg 비교) → 색은 currentColor.
 *
 * 그리는 법: 경로의 좌표는 기준 스크린샷의 좌표(u)를 그대로 쓴다.
 * viewBox 를 "그 아이콘이 기준 화면에서 놓인 56x56 칸"으로 잡았기 때문에, 숫자를 스크린샷에서 잰 값과 바로 견줄 수 있다.
 * 칸의 가운데 = (탭 가운데 x, 1519.5). 탭 가운데 x 는 79.2 / 219.6 / 360 / 500.4 / 640.8 (BottomTabBar 참고).
 */
type IconProps = SVGProps<SVGSVGElement>

function TabSvg({ centerX, children, ...props }: IconProps & { centerX: number }) {
  return (
    <svg viewBox={`${centerX - 28} 1491.5 56 56`} fill="currentColor" aria-hidden="true" className="size-56" {...props}>
      {children}
    </svg>
  )
}

/** 친구: 머리(원) + 어깨. friends.jpg 머리 x 69..89.5 y 1500..1521, 어깨 x 61..96.5 y 1523..1538.5 */
export function TabFriendsIcon(props: IconProps) {
  return (
    <TabSvg centerX={79.2} {...props}>
      <circle cx={79.3} cy={1510.5} r={10.4} />
      {/* 어깨: 위는 납작한 타원(높이 10), 아래는 더 납작한 타원(높이 5.5). 가장 넓은 곳 y 1533 */}
      <path d="M61 1533 A17.75 10 0 0 1 96.5 1533 A17.75 5.5 0 0 1 61 1533 Z" />
    </TabSvg>
  )
}

/*
 * 말풍선 하나: 가로가 조금 긴 타원(가로:세로 = 1.1) + 왼쪽 아래 꼬리.
 * 채팅 탭 아이콘의 타원 x 201..238, y 1500..1533.5 (chats.jpg). 지금 탭 아이콘은 같은 말풍선을 두 개 겹친 것이다.
 */
const BUBBLE = { rx: 18.5, ry: 16.75 }

/** 채팅: 말풍선. 오른쪽 위는 배지에 가려져 있어 타원이 좌우 대칭이라고 보고 그렸다. */
export function TabChatsIcon(props: IconProps) {
  return (
    <TabSvg centerX={219.6} {...props}>
      <ellipse cx={219.5} cy={1516.75} rx={BUBBLE.rx} ry={BUBBLE.ry} />
      {/* 꼬리: 왼쪽 세로 변 x 208, 끝 (209.5, 1537.5), 타원 아래쪽 (218.5, 1532) 으로 돌아간다 */}
      <path d="M208 1524 L208 1535.8 Q208 1538.2 210 1537 L218.6 1531.5 Z" />
    </TabSvg>
  )
}

/**
 * 지금: 뒤 말풍선(오른쪽 위, 꼬리 오른쪽 아래) + 앞 말풍선(왼쪽 아래, 꼬리 왼쪽 아래, 재생 삼각형 구멍).
 * 두 말풍선 사이에는 2u 틈이 있다(now.jpg x 368..369). 틈은 마스크로 뚫어 배경이 무엇이든 비어 보이게 한다.
 * 앞 말풍선은 채팅 말풍선의 0.86배 크기: x 336..367.5, y 1507..1535.5.
 */
export function TabNowIcon(props: IconProps) {
  const front = { cx: 351.75, cy: 1521.25, rx: BUBBLE.rx * 0.86, ry: BUBBLE.ry * 0.86 }
  const frontShape = (
    <>
      <ellipse cx={front.cx} cy={front.cy} rx={front.rx} ry={front.ry} />
      <path d="M341.6 1529 L341.6 1537.6 Q341.6 1539.6 343.4 1538.6 L350.6 1534 Z" />
    </>
  )
  return (
    <TabSvg centerX={360} {...props}>
      <defs>
        <mask id="tab-now-gap" maskUnits="userSpaceOnUse" x={332} y={1491.5} width={56} height={56}>
          <rect x={332} y={1491.5} width={56} height={56} fill="white" />
          <g fill="black" stroke="black" strokeWidth={4}>
            {frontShape}
          </g>
        </mask>
        <mask id="tab-now-play" maskUnits="userSpaceOnUse" x={332} y={1491.5} width={56} height={56}>
          <rect x={332} y={1491.5} width={56} height={56} fill="white" />
          {/* 재생 삼각형: 왼쪽 변 x 348.5 (y 1515.5..1526.5), 꼭짓점 (357.5, 1521) */}
          <path d="M348.5 1515.5 L348.5 1526.5 L357.5 1521 Z" fill="black" stroke="black" strokeWidth={0.8} strokeLinejoin="round" />
        </mask>
      </defs>
      <g mask="url(#tab-now-gap)">
        <ellipse cx={365.5} cy={1516.75} rx={BUBBLE.rx} ry={BUBBLE.ry} />
        <path d="M377 1524 L377 1535.3 Q377 1537.7 375 1536.5 L366.4 1531.5 Z" />
      </g>
      <g mask="url(#tab-now-play)">{frontShape}</g>
    </TabSvg>
  )
}

/** 쇼핑: 손잡이(고리) + 아래가 조금 넓은 가방. friends.jpg 손잡이 바깥 x 492..510 y 1500.5.., 몸통 x 483..518.5 y 1511.4..1538.3 */
export function TabShopIcon(props: IconProps) {
  return (
    <TabSvg centerX={500.4} {...props}>
      <path d="M494.35 1513 V1510 A6.6 6.6 0 0 1 507.55 1510 V1513" fill="none" stroke="currentColor" strokeWidth={4.8} />
      <path d="M489.1 1511.4 H512.6 Q515.6 1511.4 515.9 1514.4 L518.6 1532 Q519.1 1538.3 512.8 1538.3 H488.6 Q482.3 1538.3 482.8 1532 L485.5 1514.4 Q485.8 1511.4 489.1 1511.4 Z" />
    </TabSvg>
  )
}

/** 더보기: 점 세 개. 지름 10.5, 가운데 x 624 / 641 / 658, y 1519.3 (more-top-page1.jpg) */
export function TabMoreIcon(props: IconProps) {
  return (
    <TabSvg centerX={640.8} {...props}>
      <circle cx={624} cy={1519.3} r={5.25} />
      <circle cx={641} cy={1519.3} r={5.25} />
      <circle cx={658} cy={1519.3} r={5.25} />
    </TabSvg>
  )
}
