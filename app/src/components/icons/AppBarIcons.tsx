import type { SVGProps } from 'react'
import { GEAR_OUTLINE_PATH } from '@/components/icons/gearPath'

/*
 * 탭 화면 상단바의 아이콘들. 선 굵기 3.5~4u 의 외곽선 아이콘이고 색은 currentColor(기본 --color-ink).
 *
 * 좌표는 기준 스크린샷의 좌표(u) 그대로다. 아이콘마다 "기준 화면에서 그 아이콘이 놓인 48x48 칸"을 viewBox 로 잡았다.
 * 칸의 가운데는 상단바 아이콘 자리(MainAppBar 의 슬롯) 가운데: x = 664 − 76k, y = 104.
 *   search   : chats.jpg 슬롯 x 512       newChat : chats.jpg 슬롯 x 588     settings : 슬롯 x 664
 *   addFriend: friends.jpg 슬롯 x 512
 * 친구 탭의 선물 그림은 여러 색 그림이라 친구 화면이 잘라 온 그림(screens/friends/icons 의 TopbarGift)을 쓴다.
 */
type IconProps = SVGProps<SVGSVGElement>

function BarSvg({ centerX, children, ...props }: IconProps & { centerX: number }) {
  return (
    <svg
      viewBox={`${centerX - 24} 80 48 48`}
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-48"
      {...props}
    >
      {children}
    </svg>
  )
}

/** 돋보기: 원 바깥 x 494..525 (지름 31, 선 4), 손잡이 끝 (528.5, 120.5) */
export function SearchIcon(props: IconProps) {
  return (
    <BarSvg centerX={512} strokeWidth={4} {...props}>
      <circle cx={509.5} cy={100.5} r={13.5} />
      <path d="M519.5 110.5 L528.3 119.3" strokeWidth={4.4} />
    </BarSvg>
  )
}

/** 톱니(설정): 꽃잎 6개 외곽선 + 가운데 고리. 가운데 (664.5, 104). 모양은 gearPath.ts 에서 극좌표로 만든다 */
export function SettingsIcon(props: IconProps) {
  return (
    <BarSvg centerX={664} {...props}>
      <path d={GEAR_OUTLINE_PATH} transform="translate(664.5 104)" strokeWidth={3.8} />
      <circle cx={664.5} cy={104} r={6.2} strokeWidth={4} />
    </BarSvg>
  )
}

/**
 * 친구 추가: 머리 고리 + 어깨 곡선 + 오른쪽 아래 "+". friends.jpg 를 probe 로 잰 값(2026-12-10, 잉크 = 화소 덮임으로 읽은 가장자리):
 *   - 머리: 잉크 열 499..519(바깥 지름 약 20) → 가운데 x 509.5, y 95.8, 반지름 8, 선 3.8.
 *   - 어깨: 위 가로 띠 y 108.05..111.75(가운데 109.9), 오른쪽 끝 514.75(둥근 끝 → 선 끝 512.85, "+" 와 떨어져 있다).
 *     왼쪽 세로 부분 가운데 x 495.1(y 118~119.5 의 잉크 493.2..497.1), 아래 끝 잉크 121.1 → 선 끝 y 119.2.
 *     둘을 1/4 타원 모양 곡선(조절점 0.55 배)으로 잇는다.
 *   - "+": 가로 획 잉크 516.6..533, 세로 획 잉크 105.75..121.85, 굵기 3.5 → 가운데 (524.8, 113.8).
 */
export function AddFriendIcon(props: IconProps) {
  return (
    <BarSvg centerX={512} strokeWidth={3.8} {...props}>
      <circle cx={509.5} cy={95.8} r={8} />
      <path d="M495.1 119.2 C495.1 114.05 500.45 109.9 507 109.9 L512.85 109.9" />
      <path d="M518.35 113.8 H531.25 M524.8 107.5 V120.1" strokeWidth={3.5} />
    </BarSvg>
  )
}

/*
 * 아래 셋은 2026-12-10 에 되살린 탭(더보기·지금·쇼핑)의 상단바 아이콘이다. 처음에는 옛 명세의 잉크 상자로 다시 그렸고,
 * 2026-12-11 에 스크린샷 3(reference/screenshots3 #22 #23 #27, 720x1600 원본)에서 선 가운데를 다시 재어 고쳤다.
 * 잰 방법: 행·열마다 잉크 구간의 가운데·굵기(compare 도구 runs), 그린 것과 원본을 겹쳐 0.25 단위로 맞춘 평균 차.
 */

/**
 * 스캔(더보기 상단바, 슬롯 x 588): 네 모서리 ㄱ자 꺾쇠 + 가운데 가로 막대. 끝이 둥글다.
 * #27(Screenshot_20261210_231830): 꺾쇠 세로 선 잉크 571..575(가운데 573.4, 굵기 3.8)·601..605(603.6),
 * 가로 선 잉크 위 86..89·아래 117..120(가운데 88.2·118.8), 가로 끝 잉크 581/595, 세로 끝 잉크 96/110.
 * 막대 잉크 571..605 × 102..105(가운데 103.75). 겹쳐 본 평균 차 3.65(옛 그림 9.09).
 */
export function ScanIcon(props: IconProps) {
  return (
    <BarSvg centerX={588} strokeWidth={3.8} {...props}>
      <path d="M573.4 95 V91.7 A3.5 3.5 0 0 1 576.9 88.2 H579.1" />
      <path d="M603.6 95 V91.7 A3.5 3.5 0 0 0 600.1 88.2 H597.9" />
      <path d="M573.4 112 V115.3 A3.5 3.5 0 0 0 576.9 118.8 H579.1" />
      <path d="M603.6 112 V115.3 A3.5 3.5 0 0 1 600.1 118.8 H597.9" />
      <path d="M572.65 103.75 H603.85" />
    </BarSvg>
  )
}

/**
 * 오픈채팅 만들기(지금 탭 상단바, 슬롯 x 590 — 지금 탭은 아이콘 자리가 515/590/665).
 * #22(Screenshot_20261210_231726) 잉크 568..613 × 87..122:
 *   앞 말풍선(왼쪽 아래 둥근 것) 선 가운데 왼쪽 x 570, 위 97.3, 오른쪽 592.8, 왼쪽 꼬리 끝 (575.3,118.8).
 *   뒤 말풍선은 윗선(가운데 y 89.3, 578.95..603.95)과 오른쪽 아래 꼬리(끝 600.6,119.1)만 보이고,
 *   두 꼬리 사이 아랫선(586.5..595.4, y 115.4)을 함께 쓴다. 오른쪽 위 "+": 가로 602..611 @102.5, 세로 97.75..107.25 @606.5.
 * 겹쳐 본 평균 차 6.89(옛 그림 21.48).
 */
export function OpenChatAddIcon(props: IconProps) {
  return (
    <BarSvg centerX={590} strokeWidth={3.5} {...props}>
      <path d="M574.2 114.3 C571.6 112.1 570 109.1 570 105.7 C570 100.9 575.1 97.3 581.4 97.3 C587.7 97.3 592.8 100.9 592.8 105.7 C592.8 109.2 590.9 112.1 588 114.1" />
      <path d="M578.95 95.2 C581.35 91.6 586.65 89.3 592.75 89.3 C598.35 89.3 602.15 91.6 603.95 95" />
      <path d="M574.2 113.8 L575.3 118.8 L586.5 115.4 H595.4 L600.6 119.1 L600.9 114.4 C602.2 112.8 602.9 110.8 603.1 108.6" />
      <path d="M602 102.5 H611 M606.5 97.75 V107.25" />
    </BarSvg>
  )
}

/**
 * MY 가방(쇼핑 상단바, 슬롯 x 588): 위 반원 손잡이 + 아래로 조금 벌어지는 둥근 사각 몸통 + 안에 굵은 "MY".
 * #23(Screenshot_20261210_231802): 손잡이 잉크 위 85.8, 선 가운데 x 581.5/595.8. 몸통 윗선 가운데 y 94.15, 아랫선 121.35,
 * 옆선은 y 97 → 118 에서 x 572.6 → 571.1(왼쪽)·604.4 → 605.9(오른쪽)로 벌어진다. 굵기 3.6.
 * "MY": 굵기 2.9, M 기둥은 아래로 벌어지고(579.5 → 578.6, 587.5 → 588.4) 가운데 V 끝 (583.4,111),
 * Y 팔 끝 591.6/598.6 @103.7 이 (595.1,108.5)에서 만나 114.1 까지 내려온다. 꺾인 곳은 비스듬히 깎였다(bevel).
 * 겹쳐 본 평균 차 7.94(옛 그림 31.16).
 */
export function MyBagIcon(props: IconProps) {
  return (
    <BarSvg centerX={588} strokeWidth={3.6} {...props}>
      <path d="M581.5 94.15 V92.7 A7.15 7.15 0 0 1 595.8 92.7 V94.15" />
      <path d="M575.8 94.15 H601.2 Q604.2 94.15 604.4 97.15 L605.9 117.85 Q606.1 121.35 602.5 121.35 H574.5 Q570.9 121.35 571.1 117.85 L572.6 97.15 Q572.8 94.15 575.8 94.15 Z" />
      <path
        d="M578.6 113.6 L579.5 103.2 L583.4 111 L587.5 103.2 L588.4 113.6 M591.6 103.7 L595.1 108.5 L598.6 103.7 M595.1 108.5 V114.1"
        strokeWidth={2.9}
        strokeLinejoin="bevel"
        strokeLinecap="butt"
      />
    </BarSvg>
  )
}

/** 새 채팅: 오른쪽이 열린 말풍선 외곽선(왼쪽 선 가운데 x 572.5, 위 87.5, 아래 114.75) + 왼쪽 아래 꼬리(끝 578,119) + "+"(가운데 602.5,101.5) */
export function NewChatIcon(props: IconProps) {
  return (
    <BarSvg centerX={588} strokeWidth={3.6} {...props}>
      <path d="M597 92.5 A14 13.7 0 1 0 576.8 110.8 L577.6 118.4 L599.6 112.6" />
      <path d="M596.2 101.5 H608.8 M602.5 95.2 V107.8" strokeWidth={3.5} />
    </BarSvg>
  )
}
