import { SLOT_COLOR } from '@/screens/more/ImageSlot'
import type { WalletIconKind } from '@/screens/more/walletCards'

/*
 * 지갑 칩의 아이콘(영상3 f2966 에서 재서 그림 — 영상이라 ±2).
 * viewBox 는 기준 화면의 좌표를 그대로 써서 잰 값과 바로 견줄 수 있게 했다.
 * 카드 머리의 서비스 그림 다섯 가지 — 인증서 방패(파랑 방패 + 노란 말풍선)·정부 상징(태극 원)·예약하기 말풍선·채널 쿠폰 "Ch" 말풍선(카카오톡 채널 표지)·
 *   전자문서 봉투 — 는 서비스 로고·아이콘이라 따라 그리지 않는다(COMMON 1.3: 스크린샷에서 자르고, 영상에만 있으면 같은 크기의 빈 자리).
 *   영상에서 따라 그린 옛 SVG 두 장(방패·정부 상징)은 검수 2026-12-11 에 `_removed/2026-12-11/app/public/assets/more/wallet/` 로 옮겼고,
 *   코드로 그리던 말풍선·"Ch"·봉투도 통합(2026-12-11 후속)에서 빈 자리로 바꿨다. 스크린샷이 없어 모두 #e9e9e9 빈 자리다.
 *   지갑은 편집하지 않는 화면이라(돈·증명서는 모양만) 이 빈 자리도 편집으로 채우지 않는다 — 스크린샷이 오면 잘라 넣는다.
 * 빈 자리 상자는 잉크에서 색이 절반 바뀐 곳(화소 번호 좌표, 0.25 반올림)이다. 둥근 몸에 꼬리가 붙은 말풍선·봉투는 한 반지름으로 둘 수 없어
 *   방패처럼 모서리 없는 잉크 상자로 둔다. 잰 도구: compare/_tmp/fu-integrate/box.mjs(방패를 같은 방법으로 재면 65.17..101.71 × 493.57..537.24 — 아래 값과 같음).
 */

/**
 * 인증서 방패 자리. 영상3 f2966 의 방패 잉크(색이 절반 바뀐 곳): 왼쪽 65.25 · 오른쪽 101.75(y 503·510) · 위 493.75 · 아래 끝 537.5(x 83).
 * 방패는 위가 둥글게 솟고 아래가 뾰족해 한 반지름으로 둘 수 없다 → 모양을 따라 그리지 않고 잉크 상자 그대로(모서리 없음).
 * 카드(30, 462.5) 기준 (35.25, 31.25), 36.5 x 43.75.
 */
function CertShieldSlot() {
  return <span aria-hidden="true" className="absolute top-31.25 left-35.25 block h-43.75 w-36.5" style={{ backgroundColor: SLOT_COLOR }} />
}

/**
 * 정부 상징 자리(둥근 그림). 영상3 f2966 의 색 잉크: 운전경력증명서 카드 x 65.2..102.6(y 663) · y 646..681.5(x 84), 학교생활기록부 카드는 150 아래 같은 자리.
 * 바깥에 1u 쯤 밝은 테(62.5..103.5)가 보이나 그림의 흰 바탕인지 영상 확대의 번짐인지 가릴 수 없다(미확인) → 지름 38(가운데 83.75, 663.75).
 * 카드(30, 612.5) 기준 (34.75, 32.25).
 */
function GovEmblemSlot() {
  return <span aria-hidden="true" className="absolute top-32.25 left-34.75 block size-38 rounded-full" style={{ backgroundColor: SLOT_COLOR }} />
}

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

/**
 * 예약하기 말풍선 자리(검정 말풍선 — 둥근 몸 + 왼쪽 아래 꼬리). 영상3 f2966 잉크: 왼쪽 66.32 · 오른쪽 100.50(y 963) · 위 948.30(x 83) · 꼬리 끝 982.08(x 74).
 * 카드(30, 912.5) 기준 (36.25, 35.75), 34.25 x 33.75.
 */
function ReservationBubbleSlot() {
  return <span aria-hidden="true" className="absolute top-35.75 left-36.25 block h-33.75 w-34.25" style={{ backgroundColor: SLOT_COLOR }} />
}

/**
 * 채널 쿠폰 "Ch" 말풍선 자리(카카오톡 채널 표지). 영상3 f2966 잉크: 왼쪽 65.04(y 1112) · 오른쪽 101.75(y 1113) · 위 1095.42(x 83) · 꼬리 끝 1133.73(x 73).
 * 카드(30, 1062.5) 기준 (35, 33), 36.75 x 38.25.
 */
function ChannelBubbleSlot() {
  return <span aria-hidden="true" className="absolute top-33 left-35 block h-38.25 w-36.75" style={{ backgroundColor: SLOT_COLOR }} />
}

/**
 * 전자문서 봉투 자리(파랑 봉투 + 위로 나온 편지). 영상3 f2966 잉크: 왼쪽 63.10 · 오른쪽 103.60(y 1262) · 편지 위 1244.69(x 89) · 아래 1284.22(x 77).
 * 카드(30, 1212.5) 기준 (33, 32.25), 40.5 x 39.5.
 */
function EnvelopeSlot() {
  return <span aria-hidden="true" className="absolute top-32.25 left-33 block h-39.5 w-40.5" style={{ backgroundColor: SLOT_COLOR }} />
}

/** 카드 머리의 아이콘 자리(카드 왼쪽 위 기준 자리까지 정한다) */
export function WalletCardIcon({ kind }: { kind: WalletIconKind }) {
  switch (kind) {
    case 'cert':
      return <CertShieldSlot />
    case 'gov':
      return <GovEmblemSlot />
    case 'bubble':
      return <ReservationBubbleSlot />
    case 'channel':
      return <ChannelBubbleSlot />
    case 'envelope':
      return <EnvelopeSlot />
  }
}
