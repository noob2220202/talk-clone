import type { WalletIconKind } from '@/screens/more/walletCards'

/*
 * 지갑 칩의 아이콘(영상3 f2966 에서 재서 그림 — 영상이라 ±2).
 * viewBox 는 기준 화면의 좌표를 그대로 써서 잰 값과 바로 견줄 수 있게 했다.
 * 인증서 방패·정부 상징은 색이 여럿이고 모양이 복잡해, 색마다 잉크 비율을 따라 그린 벡터 파일(assets/more/wallet/*.svg)이다.
 *   윤곽은 영상 번짐·JPEG 잡음으로 울퉁불퉁해 둘레를 따라 고르게 다듬었다(시그마 0.8u, 잰 경계와 0.5 안).
 *   인증서의 노란 말풍선은 R 채널 150(파랑·노랑 가운데) 경계에서 잰 타원(가운데 83.8,514.5 · 반지름 10.2×9.7) + 왼쪽 아래 꼬리
 *   (끝 77.4,525.9)이다. 방패와 말풍선 사이의 밝은 테는 영상 색 정보 축소(4:2:0) 번짐이라 그리지 않는다.
 */

/** 공지 줄 확성기. 잉크 64..93 × 291..321, 가장 진한 가운데 #525252 */
export function MegaphoneIcon() {
  return (
    <svg viewBox="64 291 30 31" className="h-31 w-30 shrink-0" fill="#525252" aria-hidden="true">
      <rect x={64} y={297.5} width={6.5} height={12.5} rx={2.5} />
      <path d="M73.8 297.5L93.8 291V316.7L80.5 311V321H73.8Z" stroke="#525252" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  )
}

/** 공지 줄 오른쪽 꺾쇠. 잉크 633..643 × 296..315, 가장 진한 #8f8f8f */
export function NoticeChevronIcon() {
  return (
    <svg viewBox="632 295 12 22" className="h-22 w-12 shrink-0" fill="none" stroke="#8f8f8f" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M633.5 296.5L642.5 305.75L633.5 315" />
    </svg>
  )
}

/** "+ 발급" 의 더하기. 가로 586.7..607.5(y 408.7), 세로 398.7..418.7(x 596.7), 획 약 2.4 */
export function IssuePlusIcon() {
  return (
    <svg viewBox="586 398 22 22" className="size-22 shrink-0" fill="none" stroke="currentColor" strokeWidth={2.4} aria-hidden="true">
      <path d="M586.5 408.75H607.5M597 398.5V419" />
    </svg>
  )
}

/** 예약하기 말풍선. 잉크 66..101 × 948..983(꼬리 포함) */
function BubbleIcon() {
  return (
    <svg viewBox="64 946 40 40" className="size-40" aria-hidden="true">
      <path
        fill="#000000"
        d="M84 949C93.7 949 101.5 955 101.5 962.5C101.5 970 93.7 976 84 976C82.6 976 81.2 975.9 79.9 975.6L74.6 982.2C74.1 982.8 73.2 982.5 73.2 981.7L73.4 972.6C69.1 970.2 66.5 966.6 66.5 962.5C66.5 955 74.3 949 84 949Z"
      />
    </svg>
  )
}

/** 채널 쿠폰 "Ch" 말풍선. 잉크 65..102 × 1095..1134, 글자 잉크 70..95 × 1108..1119 */
function ChannelIcon() {
  return (
    <svg viewBox="64 1093 40 44" className="h-44 w-40" aria-hidden="true">
      <path
        fill="#000000"
        d="M83.7 1095.5C93.9 1095.5 102.2 1102.4 102.2 1111C102.2 1119.6 93.9 1126.5 83.7 1126.5C82.3 1126.5 80.9 1126.4 79.6 1126.1L74.5 1133.2C74 1133.9 73 1133.6 73 1132.8L73.1 1123.4C68.3 1120.6 65.2 1116.1 65.2 1111C65.2 1102.4 73.5 1095.5 83.7 1095.5Z"
      />
      <text x={82.6} y={1119.2} textAnchor="middle" fontSize={17.5} fontWeight={700} fill="#f5efdf">
        Ch
      </text>
    </svg>
  )
}

/** 전자문서 봉투. 잉크 63..104 × 1245..1285: 뒤판(진한 파랑), 편지(옅은 파랑 + 흰 줄 2), 앞판(파랑, V 모양 윗변) */
function EnvelopeIcon() {
  return (
    <svg viewBox="61 1243 46 45" className="h-45 w-46" aria-hidden="true">
      <rect x={62.5} y={1257} width={42} height={27.5} rx={5} fill="#3f86ea" />
      <rect x={69.25} y={1245.5} width={28.75} height={32} rx={3} fill="#a9d3fc" />
      <path d="M75 1254H91.75M75 1262H86.75" stroke="#d6f0fd" strokeWidth={2.4} strokeLinecap="round" />
      <path d="M62.5 1259.5L83.5 1273.5L104.5 1259.5V1279.5A5 5 0 0 1 99.5 1284.5H67.5A5 5 0 0 1 62.5 1279.5Z" fill="#4ea4fb" />
    </svg>
  )
}

/** 카드 머리의 아이콘(카드 왼쪽 위 기준 자리까지 정한다) */
export function WalletCardIcon({ kind }: { kind: WalletIconKind }) {
  switch (kind) {
    case 'cert':
      // 따라 그린 상자 62,491,44,50 → 카드(30, 462.5) 기준 (32, 28.5)
      return <img src="/assets/more/wallet/cert-shield.svg" alt="" draggable={false} className="absolute top-28.5 left-32 h-50 w-44" />
    case 'gov':
      // 상자 62,642,44,46 → 카드(30, 612.5) 기준 (32, 29.5)
      return <img src="/assets/more/wallet/gov-emblem.svg" alt="" draggable={false} className="absolute top-29.5 left-32 h-46 w-44" />
    case 'bubble':
      return (
        <span className="absolute top-33.5 left-34">
          <BubbleIcon />
        </span>
      )
    case 'channel':
      return (
        <span className="absolute top-30.5 left-34">
          <ChannelIcon />
        </span>
      )
    case 'envelope':
      return (
        <span className="absolute top-30.5 left-31">
          <EnvelopeIcon />
        </span>
      )
  }
}
