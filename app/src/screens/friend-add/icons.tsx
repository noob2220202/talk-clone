/*
 * 친구 추가 묶음에서만 쓰는 아이콘(SVG).
 *
 * 읽는 법: 아이콘마다 viewBox 를 "기준 화면에서 그 아이콘이 놓인 칸"으로 잡았다.
 * 그래서 path 의 숫자가 곧 기준 화면(720x1600)의 좌표다. 예) QR 아이콘의 가운데 가로선 y 213.5 = friend-add-qr.jpg 에서 잰 y.
 * 쓰는 쪽은 그 칸 크기(size-48 등)로 그리기만 하면 된다.
 * 선의 가운데·굵기는 tools/probe.mjs 로 가장자리 화소의 옅어진 정도를 더해 쟀다(docs/spec/friend-add.md 6절).
 */

type IconProps = { className?: string }

/* ───────── 친구 추가 시트: 방법 버튼(friend-add-qr.jpg). 칸 48x48, 가운데 y 213 ───────── */

/** "QR 코드": 네 모서리 꺾쇠 + 가운데 가로선. 칸 가운데 x 95 */
export function QrScanIcon({ className }: IconProps) {
  return (
    <svg viewBox="71 189 48 48" className={className} fill="none" stroke="currentColor" strokeWidth={2.25} aria-hidden>
      {/* 꺾쇠: 바깥 모서리 (76.7,194.7)~(114.4,232.4), 팔 끝 x 86·105, y 204·223. 모서리는 각지다 */}
      <path d="M77.8 204.1V195.8H86.1M104.9 195.8H113.3V204.1M77.8 223V231.3H86.1M104.9 231.3H113.3V223" />
      <path d="M76.8 213.5H114.2" />
    </svg>
  )
}

/** "연락처": 고리 셋 달린 수첩 + 사람. 칸 가운데 x 270 */
export function ContactBookIcon({ className }: IconProps) {
  return (
    <svg viewBox="246 189 48 48" className={className} fill="none" stroke="currentColor" aria-hidden>
      {/* 수첩: 선 가운데 x 252.6..290.4, y 194.6..232.4 */}
      <rect x={252.6} y={194.6} width={37.8} height={37.8} strokeWidth={1.9} />
      {/* 왼쪽 고리: y 201.4 / 213.75 / 226.1, 수첩 왼쪽 변에서 4 만큼 밖으로 */}
      <path d="M248.3 201.4H252.6M248.3 213.75H252.6M248.3 226.1H252.6" strokeWidth={2.1} />
      {/* 머리: 가운데 (271.5,207.9), 선 가운데 반지름 5.35 */}
      <circle cx={271.5} cy={207.9} r={5.35} strokeWidth={2.2} />
      {/* 어깨: 꼭대기 (271.3,217.3) 의 원호(반지름 약 10), 끝 y 225 */}
      <path d="M261.6 225.2A9.96 9.96 0 0 1 281 225.2" strokeWidth={2.2} />
    </svg>
  )
}

/** "카카오톡 ID": 원 안에 ID. 칸 가운데 x 447 */
export function TalkIdIcon({ className }: IconProps) {
  return (
    <svg viewBox="423 189 48 48" className={className} fill="none" stroke="currentColor" strokeWidth={2.25} aria-hidden>
      {/* 원: 가운데 (447.5,213.5), 선 가운데 반지름 21.5 */}
      <circle cx={447.5} cy={213.5} r={21.5} strokeWidth={2.3} />
      {/* I: x 440.6, y 206..221 */}
      <path d="M440.6 206V221" />
      {/* D: 세로획 x 446.7, 위·아래 가로획 y 206.9·219.85, 오른쪽은 반지름 6.45 의 반원(오른쪽 끝 x 456.3) */}
      <path d="M446.7 206.9V219.85H449.85A6.45 6.45 0 0 0 449.85 206.9Z" />
    </svg>
  )
}

/** "추천친구": 사람 + 오른쪽 위 더하기. 칸 가운데 x 624 */
export function RecommendIcon({ className }: IconProps) {
  return (
    <svg viewBox="600 189 48 48" className={className} fill="none" stroke="currentColor" strokeWidth={2.2} aria-hidden>
      {/* 머리: 가운데 (622.6,204.7), 선 가운데 반지름 8.8 */}
      <circle cx={622.6} cy={204.7} r={8.8} />
      {/* 어깨: 꼭대기 (622.4,218.8) 에서 양 끝 (606.4,230.6)·(638.4,230.6) 으로. 원보다 위가 납작해서 곡선 둘로 맞췄다 */}
      <path d="M606.4 230.6C606.4 223.5 612 218.8 622.4 218.8C632.8 218.8 638.4 223.5 638.4 230.6" />
      {/* 더하기: 가운데 (641,212.7), 가로 634.9..647.2, 세로 206.1..219.2 */}
      <path d="M634.9 212.8H647.2M640.9 206.1V219.2" />
    </svg>
  )
}

/* ───────── 친구 추가 시트: QR 카드 아래 공유 버튼(friend-add-qr.jpg) ───────── */

/** 공유: 위 화살표 + 아래 쟁반. viewBox = 흰 원 버튼 칸(311,1104, 지름 98) */
export function ShareIcon({ className }: IconProps) {
  return (
    <svg viewBox="311 1104 98 98" className={className} fill="none" stroke="currentColor" strokeWidth={1.9} aria-hidden>
      {/* 줄기 x 360.5, y 1131.3..1157.3. 화살촉 끝 (349,1143)·(371,1143) */}
      <path d="M360.5 1157.3V1132.6M349.2 1143.4L360.5 1132.1L371.8 1143.4" strokeLinejoin="miter" />
      {/* 쟁반: 양옆 세로 x 342·379, 위 끝 y 1152, 바닥 y 1168.8 */}
      <path d="M342 1152V1168.8H379V1152" />
    </svg>
  )
}

/* ───────── QR 스캔 화면(video1 t031, 영상이라 ±2) ───────── */

/** 앨범(사진) 아이콘: 흰 둥근 사각 안에 물결선 + 점. viewBox = 아이콘 칸(64,199, 31x31) */
export function AlbumIcon({ className }: IconProps) {
  return (
    <svg viewBox="64 199 31 31" className={className} aria-hidden>
      {/* 흰 판: 가장자리 화소가 반쯤 밝다(x 64·94, y 199·229) → 판은 x 64.5..94.5, y 199.5..229.5 */}
      <rect x={64.5} y={199.5} width={30} height={30} rx={5.5} fill="#ffffff" />
      {/* 물결: (70.5,221) → 마루 (75.5,215.5) → 골 (81,220) → (87.5,215). 안의 선·점은 알약 바탕과 같은 색이라 "뚫린" 것처럼 보인다 */}
      <path d="M70.5 221C72 218.5 73.5 215.5 75.5 215.5C77.8 215.5 78.7 220 81 220C83.3 220 85 216 87.5 215" fill="none" stroke="#1e1e1e" strokeWidth={2.5} strokeLinecap="round" />
      <circle cx={84} cy={208.5} r={2.2} fill="#1e1e1e" />
    </svg>
  )
}

/*
 * 플래시 끔: 채운 번개 + 왼쪽 위 → 오른쪽 아래 사선. viewBox = 원 버튼 칸(606,172, 지름 84)
 * 영상 원본 화소(480 폭, 1화소 = 1.5u)의 밝기로 가장자리를 잰 뒤, 검사 도구가 늘린 프레임의 자리(+0.5, +0.6)로 옮긴 값이다.
 */
export function FlashOffIcon({ className }: IconProps) {
  return (
    <svg viewBox="606 172 84 84" className={className} aria-hidden>
      {/*
       * 번개: 가운데 (648.1,213.9) 를 두고 180° 돌려도 같은 모양(잰 가장자리가 짝을 이룬다).
       * 윗부분 x 646.4..650.55(y 195.3 부터), 오른쪽 날개 y 209.4..213.1 · 끝 x 660.85,
       * 오른쪽 아래 비스듬한 변(기울기 x/y 0.57)이 아래 끝 y 232.5 까지. 아래쪽은 위쪽을 돌린 모양
       */}
      <path d="M646.4 195.3H650.55V209.4H660.85V213.1L649.8 232.5H645.65V218.4H635.35V214.7Z" fill="#ffffff" />
      {/* 사선의 왼쪽 아래에만 바탕색 틈이 있어 번개가 끊겨 보인다. 틈 폭 3.35(가로로 재면 4.7) */}
      <path d="M631.35 199.9L660.75 229.8" stroke="#1e1e1e" strokeWidth={3.35} />
      {/* 사선: 굵기 3.7(가로로 재면 5.2), 끝 둥긂 */}
      <path d="M633.85 197.45L663.25 227.35" stroke="#ffffff" strokeWidth={3.7} strokeLinecap="round" />
    </svg>
  )
}

/** 스캔 틀: 네 모서리 꺾쇠(팔 33, 꺾임 반지름 8, 끝 둥긂) + 가운데 +. viewBox = 틀 칸(309,692, 104x104) */
export function ScanFrame({ className }: IconProps) {
  return (
    <svg viewBox="309 692 104 104" className={className} fill="none" stroke="currentColor" strokeWidth={4} strokeLinecap="round" aria-hidden>
      {/* 선 가운데로 잡은 네 변: x 312·410, y 695·793 (번진 화소의 무게중심). 팔 끝(둥근 끝 포함 잉크) x 341·380, y 724·763 */}
      <path d="M312 721.5V703A8 8 0 0 1 320 695H338.5M382.5 695H402A8 8 0 0 1 410 703V721.5M312 766.5V785A8 8 0 0 0 320 793H338.5M382.5 793H402A8 8 0 0 0 410 785V766.5" />
      {/* 가운데 +: 잉크 348.5..372.5 x 732.5..755.5, 세로획 x 361 */}
      <path d="M350.5 744H370.5M361 734.5V753.5" />
    </svg>
  )
}

/* ───────── 연락처로 추가(video1 t035·t042, 영상이라 ±2) ───────── */

/** 국가 펼침 ∨. viewBox = 아이콘 칸(654,218, 27x16) */
export function ChevronDownIcon({ className }: IconProps) {
  return (
    <svg viewBox="654 218 27 16" className={className} fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M656 220L667.5 231.5L679 220" />
    </svg>
  )
}

/** 지우기 ⓧ: 회색 원(지름 34) 안의 흰 ×. viewBox = 원 칸(649.5,311.5, 34x34) */
export function ClearIcon({ className }: IconProps) {
  return (
    <svg viewBox="649.5 311.5 34 34" className={className} aria-hidden>
      <circle cx={666.5} cy={328.5} r={17} fill="#949494" />
      <path d="M661.5 323.5L671.5 333.5M671.5 323.5L661.5 333.5" stroke="#ffffff" strokeWidth={3} strokeLinecap="round" />
    </svg>
  )
}
