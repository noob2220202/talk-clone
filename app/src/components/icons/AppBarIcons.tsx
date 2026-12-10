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

/** 새 채팅: 오른쪽이 열린 말풍선 외곽선(왼쪽 선 가운데 x 572.5, 위 87.5, 아래 114.75) + 왼쪽 아래 꼬리(끝 578,119) + "+"(가운데 602.5,101.5) */
export function NewChatIcon(props: IconProps) {
  return (
    <BarSvg centerX={588} strokeWidth={3.6} {...props}>
      <path d="M597 92.5 A14 13.7 0 1 0 576.8 110.8 L577.6 118.4 L599.6 112.6" />
      <path d="M596.2 101.5 H608.8 M602.5 95.2 V107.8" strokeWidth={3.5} />
    </BarSvg>
  )
}
