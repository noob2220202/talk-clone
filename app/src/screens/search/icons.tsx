/*
 * 통합 검색에서만 쓰는 아이콘(SVG). 모두 기준 영상 프레임을 확대해 본 모양이다(명세 6절, 확대 그림 docs/spec/crops/search/).
 * 영상이라 선 두께·모서리는 ±1 쯤 흐리다. 좌표는 아이콘 상자의 왼쪽 위를 (0,0) 으로 한 u 값이다.
 */

/**
 * 뒤로(←). 상자 = 눌림 원과 같은 80 x 80(화면 29..109, 65..145).
 * 잉크 x 55..85, y 90..119.5(t089·t093) → 끝이 둥근 굵기 3 선으로: 화살촉 끝 (56.5,105), 두 날개 끝 (70,91.5)·(70,118.5), 막대 끝 (83.5,105).
 */
export function BackArrowIcon() {
  return (
    <svg viewBox="0 0 80 80" className="block size-80" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M27.5 40H54.5M41 26.5L27.5 40L41 53.5" />
    </svg>
  )
}

/**
 * 스캔: 네 귀퉁이 꺾쇠 + 가운데 가로선. 선 굵기 2.75, 끝이 각짐. 상자 = 화면 620..680 x 75..135(60 x 60).
 * t089 를 8배로 본 획의 가운데(icon-scan.png): 세로 획 x 633 · 664.6, 가로 획 y 89 · 105.1 · 120,
 * 꺾쇠 팔 끝 x 640.75 · 657, y 97.5 · 111.25, 가운데 선 x 632..665.75.
 */
export function ScanIcon() {
  return (
    <svg viewBox="620 75 60 60" className="block size-60" fill="none" stroke="currentColor" strokeWidth={2.75} aria-hidden="true">
      <path d="M633 97.5V89H640.75M657 89H664.6V97.5M633 111.25V120H640.75M657 120H664.6V111.25M632 105.1H665.75" />
    </svg>
  )
}

/**
 * 지우기 ⓧ: 채운 회색 원(지름 31, #737373) 안의 흰 ×(팔 약 11, 굵기 2.5). 원 636..667 x 90..121(t093).
 * 상자 = 원과 같은 31 x 31.
 */
export function ClearIcon() {
  return (
    <svg viewBox="0 0 31 31" className="block size-31" aria-hidden="true">
      <circle cx={15.5} cy={15.5} r={15.5} fill="#737373" />
      <path d="M10 10L21 21M21 10L10 21" stroke="#ffffff" strokeWidth={2.5} strokeLinecap="round" />
    </svg>
  )
}

/**
 * 맨 위로 단추의 ↑(screenshots3 #06 화소로 잼). 상자 = 단추와 같은 84 x 84(화면 318..402 x 1456.5..1540.5).
 * 줄기: 가운데 x 359.9(잉크 358..361, 양 끝 반쯤 → 굵기 2.75), 아래 끝 1516.75. 날개: 꼭짓점 (360,1482) 에서 거의 45° 로
 * (343,1498.5) · (377,1498.5) 까지(y 1490 의 잉크 가운데 351.25 · 368.5, y 1495 의 345.75 · 373.5). 끝은 각짐.
 */
export function ArrowUpIcon() {
  return (
    <svg viewBox="0 0 84 84" className="block size-84" fill="none" stroke="currentColor" strokeWidth={2.75} aria-hidden="true">
      <path d="M42 25.5V60.25M25 42L42 25.5L59 42" />
    </svg>
  )
}

/**
 * 채널 추가 단추: 노란 원 + 어두운 말풍선 안의 노란 "Ch" + 어두운 "+". 상자 = 63 x 64(화면 605.. x 줄 위 + 28..).
 * 영상(video1 t096, ±2)의 화소로 잰 모양이다(전에는 영상에서 자른 그림 btn-channel-add.png 였다 — 흐린 그림 금지로 다시 그림).
 *   원: 가운데 (636.5, 718.75) 지름 61(x 606..667, y 688.5..749). 색은 앱 강조 노랑 #fde500(가운데 화소 #fae60a · #fee705).
 *   말풍선: 가운데 (631.25, 717) 지름 22(x 620..642, y 706..728), 왼쪽 아래 꼬리 끝 (625, 731.5). 색 #3b2a00(화소 #321f00 ~ #463100).
 *   "Ch": 말풍선 안 y 713.5..721.5, C 는 x 624..631, h 는 x 633..639. "+": 가운데 (650.75, 717), 팔 길이 약 10, 굵기 약 2.4.
 */
export function ChannelAddIcon() {
  return (
    <svg viewBox="0 0 63 64" className="block h-64 w-63" aria-hidden="true">
      <circle cx={31.5} cy={31.75} r={30.5} fill="#fde500" />
      <circle cx={26.25} cy={30} r={11} fill="#3b2a00" />
      <path d="M19.5 36L20 44.5L25 40Z" fill="#3b2a00" />
      <path d="M25.22 27.78A3.5 3.5 0 1 0 25.22 32.72M29.5 25.5V34.5M29.5 31Q29.5 28.5 31.75 28.5Q34 28.5 34 31V34.5" fill="none" stroke="#fde500" strokeWidth={2.2} />
      <path d="M45.75 25V35M41 30H50.5" fill="none" stroke="#3b2a00" strokeWidth={2.4} />
    </svg>
  )
}

/** 최근 검색어 칩의 ×: 17 x 17, 굵기 2(명세 1.1절. 칩 글자가 개인정보라 확대 그림은 남기지 않았다) */
export function ChipCloseIcon() {
  return (
    <svg viewBox="0 0 17 17" className="block size-17" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden="true">
      <path d="M2 2L15 15M15 2L2 15" />
    </svg>
  )
}

/**
 * 제목 옆 ⓘ: 지름 29 의 원 테두리(굵기 1.8) + 가운데 i(점과 막대). t094 메시지 제목 옆 원 136..165 x 518..547(icon-info.png).
 */
export function InfoIcon() {
  return (
    <svg viewBox="0 0 29 29" className="block size-29" fill="none" stroke="currentColor" aria-hidden="true">
      <circle cx={14.5} cy={14.5} r={13.6} strokeWidth={1.8} />
      <path d="M14.5 13V22.5" strokeWidth={2} />
      <circle cx={14.5} cy={9.25} r={1.25} fill="currentColor" stroke="none" />
    </svg>
  )
}

/**
 * 오른쪽 꺾쇠 ">": 10 x 18 상자, 굵기 1.8. "더보기 >"(t094 잉크 393..402 x 969..986), "비즈니스 채널 전체 >"(653..663).
 */
export function ChevronRightIcon() {
  return (
    <svg viewBox="0 0 10 18" className="block h-18 w-10" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="miter" aria-hidden="true">
      <path d="M1.5 1.5L8.5 9L1.5 16.5" />
    </svg>
  )
}

/** 인증 표시의 톱니 원: 꼭짓점 12개(바깥 반지름 12.5 · 안 10.9)를 번갈아 이은 다각형. 확대 그림에서 둘레의 혹이 12개 */
const VERIFIED_BADGE = Array.from({ length: 24 }, (_, i) => {
  const r = i % 2 === 0 ? 12.5 : 10.9
  const a = (i / 24) * Math.PI * 2 - Math.PI / 2
  return `${(12.5 + r * Math.cos(a)).toFixed(2)},${(12.5 + r * Math.sin(a)).toFixed(2)}`
}).join(' ')

/**
 * 채널 인증 표시: 파란 톱니 원(25 x 25) + 흰 체크(굵기 2.6). icon-verified.png(t096 239..264 x 691..716).
 * 파랑은 t096 0번 표시 안에서 가장 많은 색 #146dcb · #146bc3(명세의 #086ddc 는 가장 진한 화소 쪽).
 */
export function VerifiedIcon() {
  return (
    <svg viewBox="0 0 25 25" className="block size-25" aria-hidden="true">
      <polygon points={VERIFIED_BADGE} fill="#146cc8" stroke="#146cc8" strokeWidth={1.2} strokeLinejoin="round" />
      <path d="M6.5 12.5L10.75 16.5L18 9" fill="none" stroke="#ffffff" strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

/**
 * 쿠폰: 양옆 가운데가 오목하게 파인 표(티켓) 테두리 + 안의 %. 29 x 22, 굵기 2.2(icon-coupon.png, t096 184..213 x 799..821).
 * 색은 쓰는 쪽이 준다(currentColor).
 */
export function CouponIcon() {
  return (
    <svg viewBox="0 0 29 22" className="block h-22 w-29" fill="none" stroke="currentColor" aria-hidden="true">
      <path d="M2 2H27V7.5A3.5 3.5 0 0 0 27 14.5V20H2V14.5A3.5 3.5 0 0 0 2 7.5Z" strokeWidth={2.2} strokeLinejoin="round" />
      <path d="M10.5 15L18.5 7" strokeWidth={1.8} strokeLinecap="round" />
      <circle cx={10.5} cy={8} r={1.4} fill="currentColor" stroke="none" />
      <circle cx={18.5} cy={14} r={1.4} fill="currentColor" stroke="none" />
    </svg>
  )
}

/**
 * 채널 줄의 채팅 버튼 안 말풍선: 가로로 긴 타원 + 왼쪽 아래 꼬리, 채움 #2e2e2e.
 * t096 0번 줄을 10배로 본 것: 타원 557..580 x 706..727(가운데 568.5, 716.5), 꼬리 끝 (561, 731).
 * 상자 = 25 x 27, 버튼 원(가운데 570, 718.5)의 가운데에 놓인다 → 상자 왼쪽 위 (557.5, 705).
 */
export function ChatBubbleIcon() {
  return (
    <svg viewBox="0 0 25 27" className="block h-27 w-25" aria-hidden="true">
      <ellipse cx={11} cy={11.5} rx={11.5} ry={10.5} fill="#2e2e2e" />
      <path d="M2.5 17.5L3.5 26L8.5 21Z" fill="#2e2e2e" />
    </svg>
  )
}

/**
 * 무료배송 트럭: 오른쪽 위 짐칸(네모) + 왼쪽 앞머리(위가 비스듬함) + 바퀴 2개, 선 그림.
 * t099 를 12배로 본 획의 가운데(icon-truck.png): 짐칸 453.5..466.5 x 1500.5..1511.5, 앞머리 위 1504.5 · 왼쪽 444.5,
 * 바닥선 1517, 바퀴 가운데 (450, 1518.5) · (461.5, 1518.5). 잉크 444..467 x 1500..1521.
 * 상자 = 24 x 23, 왼쪽 위가 화면 (443.5, 1499.5)일 때의 좌표로 그렸다. 굵기 1.75.
 */
export function TruckIcon() {
  return (
    <svg viewBox="0 0 24 23" className="block h-23 w-24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinejoin="round" aria-hidden="true">
      <path d="M10 12V1H23V17.5M10 5H4L1 9V17.5H3.75M9.25 17.5H15.25M20.75 17.5H23" />
      <circle cx={6.5} cy={19} r={2.25} />
      <circle cx={18} cy={19} r={2.25} />
    </svg>
  )
}

/**
 * 결과 불러오는 중의 원(t091): 지름 약 45(가운데 선 기준 43), 굵기 3, #b5b5b5, 왼쪽 위 1/4 이 빈 원호(spinner.png).
 * 회전하는지는 한 프레임뿐이라 미확인 → 멈춘 그림으로 둔다.
 */
export function SpinnerIcon() {
  return (
    <svg viewBox="0 0 46 46" className="block size-46" fill="none" stroke="#b5b5b5" strokeWidth={3} strokeLinecap="round" aria-hidden="true">
      <path d="M23 1.5A21.5 21.5 0 1 1 1.5 23" />
    </svg>
  )
}
