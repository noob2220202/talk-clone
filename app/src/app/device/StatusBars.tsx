import { useSyncExternalStore, type CSSProperties, type ReactNode } from 'react'
import { useBaselineRatio } from '@/app/device/baseline'
import type { DevicePrefs } from '@/app/device/devicePrefs'
import { customNowMs, statusTime } from '@/app/device/statusTime'
import { useNowPick } from '@/lib/clock'
import { u } from '@/lib/u'

/*
 * 기기 모양의 상태바와 제스처 바(홈 막대). 웹에서만 그린다(devicePrefs.ts). 잰 값과 근거는 docs/DEVICE.md.
 *
 * 좌표는 모두 u(1u = 화면 폭 ÷ 720)다. 글자는 "기준선 y"로 놓는다(baseline.ts).
 * 시계는 앱의 가상 시계(@/lib/clock)를 따른다 → 편집 메뉴의 "시계"로 바꾼 시각이 상태바에도 보인다.
 * tone: 'dark' = 밝은 화면 위의 어두운 글자(보통), 'light' = 어두운 화면(시작 화면·QR·프로필) 위의 흰 글자.
 */

export type Tone = 'dark' | 'light'

/** 1초마다 깨우는 구독(직접 정한 시각이 흐를 때 분이 넘어가는 것을 잡는다) */
function subscribeSecond(onChange: () => void): () => void {
  const id = window.setInterval(onChange, 1000)
  return () => window.clearInterval(id)
}

/** 상태바에 보일 시각. 앱 시계를 따르거나(기본), 기기 모양 설정에서 직접 정한 휴대폰 시각(statusTime.ts) */
function useStatusTime(p: DevicePrefs): string {
  // 1초마다 다시 계산하되 글자가 바뀔 때(분이 넘어갈 때)만 다시 그린다
  const appTime = useNowPick(statusTime, 1000)
  const customTime = useSyncExternalStore(subscribeSecond, () => statusTime(customNowMs(p, Date.now())))
  return p.timeMode === 'custom' ? customTime : appTime
}

/** 기준선 y(u)에 글자를 놓는 줄 상자. 가로 위치는 부모(flex)나 style 로 정한다 */
function BaselineText({
  children,
  family,
  weight,
  size,
  baseline,
  color,
  style,
  letterSpacing,
}: {
  children: ReactNode
  family: string
  weight: number
  size: number
  baseline: number
  color: string
  style?: CSSProperties
  letterSpacing?: number
}) {
  const ratio = useBaselineRatio(family, weight)
  return (
    <span
      className="block whitespace-nowrap"
      style={{
        fontFamily: family,
        fontWeight: weight,
        fontSize: u(size),
        lineHeight: u(size),
        height: u(size),
        marginTop: u(baseline - ratio * size),
        letterSpacing: letterSpacing === undefined ? undefined : u(letterSpacing),
        color,
        fontFeatureSettings: '"tnum" 0',
        ...style,
      }}
    >
      {children}
    </span>
  )
}

/* ─────────────────────────── 갤럭시 ─────────────────────────── */

/*
 * 기준: reference/screenshots/chats.jpg·friends.jpg·now.jpg 의 y 0..48(세 장이 같다). 잉크 범위(회색 < 200):
 *   시계 "7:08" x 50..97, 숫자 y 17..35 / 와이파이 540..569(16..37) / 신호 막대 577..593(17..36, 막대 4개 · 간격 5)
 *   "20%" 605..651(17..35) / 배터리 657..670(17..37) / 글자색 #4c4c4c, 배터리 빈 부분 #c1c1c1(= 글자색 35%)
 * 제스처 바: x 252..467, y 1582..1589, #b0b0b0(화면 맨 아래에서 10u 위)
 */
const G_FONT = "'Roboto Variable', 'Noto Sans KR Variable', system-ui, sans-serif"
const G_INK = '#4c4c4c'
const G_TEXT = 26
const G_BASE = 36.1

function galaxyInk(tone: Tone): string {
  return tone === 'light' ? '#ffffff' : G_INK
}

function GalaxySignal({ level, color }: { level: number; color: string }) {
  // 막대 폭 2.5, 간격 5, 높이 5·10·15·20, 아래 끝 y 36.8
  return (
    <svg viewBox="0 0 17.5 20" style={{ width: u(17.5), height: u(20), marginTop: u(16.8), display: 'block' }} aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * 5} y={20 - (i + 1) * 5} width={2.2} height={(i + 1) * 5} rx={0.4} fill={color} opacity={i < level ? 1 : 0.3} />
      ))}
    </svg>
  )
}

/** 데이터 오가는 화살표(아래·위). 기준의 와이파이 오른쪽 아래 화살표 */
function GalaxyArrows({ color }: { color: string }) {
  return (
    <g fill={color}>
      {/* 아래 화살표: 줄기 + 머리 */}
      <rect x={1.6} y={0} width={1.8} height={6.5} rx={0.4} />
      <path d="M0 5 L2.5 8.6 L5 5 Z" />
      {/* 위 화살표 */}
      <rect x={8.1} y={2.1} width={1.8} height={6.5} rx={0.4} />
      <path d="M6.5 3.6 L9 0 L11.5 3.6 Z" />
    </g>
  )
}

function GalaxyWifi({ color }: { color: string }) {
  // 부채꼴 중심 (13, 17.5) 반지름 17·11.5·6, ±45°. 상자 왼쪽 위 = (540, 15.5)
  const cx = 13
  const cy = 17.5
  const arc = (r: number) => {
    const d = r * Math.SQRT1_2
    return `M ${cx - d} ${cy - d} A ${r} ${r} 0 0 1 ${cx + d} ${cy - d}`
  }
  return (
    <svg viewBox="0 0 30 22" style={{ width: u(30), height: u(22), marginTop: u(15.5), display: 'block', overflow: 'visible' }} aria-hidden="true">
      <g fill="none" stroke={color} strokeWidth={2.6} strokeLinecap="round">
        <path d={arc(15.7)} />
        <path d={arc(10.4)} />
        <path d={arc(5.3)} />
      </g>
      <circle cx={cx} cy={cy - 0.4} r={1.7} fill={color} />
      <g transform="translate(17.5 13)">
        <GalaxyArrows color={color} />
      </g>
    </svg>
  )
}

/** 와이파이가 아닐 때: "LTE"·"5G" 글자 + 화살표(기준 화면에는 없는 모양이라 글자 크기·자리는 미확인, 신호 막대에 맞춤) */
function GalaxyCellular({ label, color }: { label: string; color: string }) {
  return (
    <span className="flex items-start">
      <BaselineText family={G_FONT} weight={600} size={15} baseline={30.5} color={color}>
        {label}
      </BaselineText>
      <svg viewBox="0 0 11.5 8.6" style={{ width: u(11.5), height: u(8.6), marginTop: u(25.8), marginLeft: u(1.5), display: 'block' }} aria-hidden="true">
        <GalaxyArrows color={color} />
      </svg>
    </span>
  )
}

function GalaxyBattery({ level, charging, color }: { level: number; charging: boolean; color: string }) {
  // 상자 14x21, 위 끝 y 17: 꼭지(폭 7, 높이 3) + 몸통(14 x 18.5, 모서리 2.2). 빈 부분은 글자색 35%, 찬 부분은 아래에서부터
  const bodyTop = 2.5
  const bodyH = 18.5
  const fillH = (bodyH * level) / 100
  const id = `gb-${color.replace('#', '')}`
  const bolt = 'M8.2 6 L4.2 12.6 H7 L5.8 17.6 L9.8 10.8 H7 Z'
  return (
    <svg viewBox="0 0 14 21" style={{ width: u(14), height: u(21), marginTop: u(17), display: 'block' }} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-shape`}>
          <rect x={3.5} y={0} width={7} height={3.2} rx={1} />
          <rect x={0} y={bodyTop} width={14} height={bodyH} rx={2.2} />
        </clipPath>
        <mask id={`${id}-bolt`}>
          <rect x={0} y={0} width={14} height={21} fill="white" />
          {charging && <path d={bolt} fill="black" />}
        </mask>
      </defs>
      <g clipPath={`url(#${id}-shape)`}>
        <rect x={0} y={0} width={14} height={21} fill={color} opacity={0.35} mask={`url(#${id}-bolt)`} />
        <rect x={0} y={bodyTop + bodyH - fillH} width={14} height={fillH + (level >= 100 ? bodyTop : 0)} fill={color} mask={`url(#${id}-bolt)`} />
      </g>
      {/* 번개는 빈 부분 위에서는 글자색으로 보인다(기준: 20% 충전 중) */}
      {charging && (
        <g clipPath={`url(#${id}-shape)`}>
          <clipPath id={`${id}-empty`}>
            <rect x={0} y={0} width={14} height={bodyTop + bodyH - fillH} />
          </clipPath>
          <path d={bolt} fill={color} clipPath={`url(#${id}-empty)`} />
        </g>
      )}
    </svg>
  )
}

export function GalaxyStatusBar({ tone, prefs }: { tone: Tone; prefs: DevicePrefs }) {
  const time = useStatusTime(prefs)
  const ink = galaxyInk(tone)
  return (
    <div className="absolute inset-x-0 top-0" style={{ height: u(48) }} data-testid="device-statusbar" data-device="galaxy">
      <BaselineText family={G_FONT} weight={400} size={G_TEXT} baseline={G_BASE} color={ink} style={{ position: 'absolute', left: u(49.4), top: 0 }}>
        {time}
      </BaselineText>
      <div className="absolute top-0 flex items-start" style={{ right: u(49.2) }}>
        {prefs.network === 'wifi' ? <GalaxyWifi color={ink} /> : <GalaxyCellular label={prefs.network === '5g' ? '5G' : 'LTE'} color={ink} />}
        <span style={{ width: u(prefs.network === 'wifi' ? 6 : 6) }} />
        <GalaxySignal level={prefs.signal} color={ink} />
        <span style={{ width: u(9.5) }} />
        <BaselineText family={G_FONT} weight={400} size={G_TEXT} baseline={G_BASE} color={ink}>
          {prefs.battery}%
        </BaselineText>
        <span style={{ width: u(4.4) }} />
        <GalaxyBattery level={prefs.battery} charging={prefs.charging} color={ink} />
      </div>
    </div>
  )
}

export function GalaxyNavHandle({ tone }: { tone: Tone }) {
  return (
    <div
      aria-hidden="true"
      className="absolute rounded-full"
      style={{
        left: u(252),
        width: u(216),
        bottom: u(10),
        height: u(8),
        backgroundColor: tone === 'light' ? 'rgba(255,255,255,0.65)' : '#b0b0b0',
      }}
      data-testid="device-handle"
    />
  )
}

/* ─────────────────────────── 아이폰 ─────────────────────────── */

/*
 * 기준: 사용자가 준 아이폰 상태바 조각(폭 497px → 720u, 1px = 1.4487u). 잉크 범위(px → u):
 *   시계 "4:41" x 59..99, 숫자 y 22..37 → 가운데 x 114.4, 기준선 54.5
 *   신호 막대 4개 x 363·370·377·384(폭 ≈3.6), 위 끝 32·29·25·22, 아래 끝 37.6 → 막대 폭 5.2, 간격 10.14, 높이 8.1·12.5·18.3·22.6
 *   "LTE" x 396..419, y 24..36 / 배터리 몸통 x 429..458, y 21..38(검정, 숫자 "92" 흰 글자) · 꼭지 x 460..461, y 26..31(연한 회색)
 * 홈 막대(폭 495px 조각): x 160..336, y 33..39, 조각 아래 끝에서 8px 위 → 폭 254.5, 두께 9, 아래 11.6
 * 글꼴: 애플 기기는 시스템 글꼴(SF), 그 밖은 SF 와 가장 비슷한 Inter.
 */
const I_FONT = "-apple-system, BlinkMacSystemFont, 'SF Pro Text', 'Inter Variable', 'Noto Sans KR Variable', sans-serif"
/**
 * 애플 기기면 SF 로 그려진다. 그 밖에서는 Inter 인데 SF 보다 글자 폭이 7~15% 넓어서 자간을 줄여 폭을 맞춘다
 * (사용자 조각의 "LTE" 폭 33.3u, Inter 600 그대로는 39u).
 */
const IS_APPLE = typeof navigator !== 'undefined' && /Mac|iPhone|iPad|iPod/.test(navigator.userAgent)

function iosInk(tone: Tone): string {
  return tone === 'light' ? '#ffffff' : '#000000'
}

function IosSignal({ level, color }: { level: number; color: string }) {
  const heights = [8.1, 12.5, 18.3, 22.6]
  return (
    <svg viewBox="0 0 35.6 22.6" style={{ width: u(35.6), height: u(22.6), marginTop: u(31.9), display: 'block' }} aria-hidden="true">
      {heights.map((h, i) => (
        <rect key={i} x={i * 10.14} y={22.6 - h} width={5.2} height={h} rx={1.5} fill={color} opacity={i < level ? 1 : 0.25} />
      ))}
    </svg>
  )
}

function IosWifi({ color }: { color: string }) {
  // iOS 와이파이 부채꼴(3단). 폭 28 높이 20, 아래 끝을 신호 막대 아래 끝(54.5)에 맞춘다. 모양은 iOS 기본 아이콘을 따른 것(조각에 없음)
  return (
    <svg viewBox="0 0 28 20" style={{ width: u(28), height: u(20), marginTop: u(34), display: 'block' }} aria-hidden="true">
      <g fill={color}>
        <path d="M14 20 L9.4 15.2 A6.6 6.6 0 0 1 18.6 15.2 Z" />
        <path d="M5.2 11 A12.4 12.4 0 0 1 22.8 11 L20.4 13.5 A9 9 0 0 0 7.6 13.5 Z" />
        <path d="M0.9 6.6 A18.6 18.6 0 0 1 27.1 6.6 L24.7 9.1 A15.2 15.2 0 0 0 3.3 9.1 Z" />
      </g>
    </svg>
  )
}

function IosBattery({ level, charging, color }: { level: number; charging: boolean; color: string }) {
  // 몸통 42.6 x 24.9(모서리 7.4), 꼭지 2.6 x 8.7(몸통에서 1.9 떨어짐). 숫자는 몸통 가운데, 찬 부분 위에서는 흰(바탕) 글자
  const w = 42.6
  const h = 24.9
  const fillW = (w * level) / 100
  const fillColor = charging ? '#34c759' : level <= 20 ? '#ff3b30' : color
  const knockout = color === '#ffffff' ? '#000000' : '#ffffff'
  const id = `ib-${color.replace('#', '')}`
  const label = (fill: string) => (
    <text x={w / 2} y={20.5} textAnchor="middle" fontFamily={I_FONT} fontWeight={700} fontSize={22.7} fill={fill}>
      {level}
    </text>
  )
  return (
    <svg viewBox="0 0 47.1 24.9" style={{ width: u(47.1), height: u(24.9), marginTop: u(30.9), display: 'block', overflow: 'visible' }} aria-hidden="true">
      <defs>
        <clipPath id={`${id}-body`}>
          <rect x={0} y={0} width={w} height={h} rx={7.4} />
        </clipPath>
        <clipPath id={`${id}-fill`}>
          <rect x={0} y={0} width={fillW} height={h} />
        </clipPath>
        <clipPath id={`${id}-rest`}>
          <rect x={fillW} y={0} width={w - fillW} height={h} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${id}-body)`}>
        <rect x={0} y={0} width={w} height={h} fill={color} opacity={0.35} />
        <rect x={0} y={0} width={fillW} height={h} fill={fillColor} />
      </g>
      <path d={`M44.5 8.1 h1.3 a1.3 1.3 0 0 1 1.3 1.3 v6.1 a1.3 1.3 0 0 1 -1.3 1.3 h-1.3 Z`} fill={color} opacity={0.4} />
      <g clipPath={`url(#${id}-fill)`}>{label(knockout)}</g>
      <g clipPath={`url(#${id}-rest)`}>{label(color)}</g>
    </svg>
  )
}

/** 충전 중이면 배터리 오른쪽에 작은 번개(iOS 가 숫자를 배터리 안에 보일 때의 꼴). 조각에는 없어 크기는 배터리 높이에 맞춘 값 */
function IosChargingBolt({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 11 18" style={{ width: u(11), height: u(18), marginTop: u(34.3), marginLeft: u(3), display: 'block' }} aria-hidden="true">
      <path d="M7 0 L0.6 10.2 H5 L3.8 18 L10.4 7.6 H6 Z" fill={color} />
    </svg>
  )
}

export function IosStatusBar({ tone, prefs }: { tone: Tone; prefs: DevicePrefs }) {
  const time = useStatusTime(prefs)
  const ink = iosInk(tone)
  return (
    <div className="absolute inset-x-0 top-0" style={{ height: 'var(--inset-top)' }} data-testid="device-statusbar" data-device="iphone">
      <BaselineText
        family={I_FONT}
        weight={600}
        size={31.4}
        baseline={56.2}
        color={ink}
        letterSpacing={IS_APPLE ? 0 : -0.9}
        style={{ position: 'absolute', left: u(114.4), top: 0, transform: 'translateX(-50%)' }}
      >
        {time}
      </BaselineText>
      <div className="absolute top-0 flex items-start" style={{ right: u(51.4) }}>
        <IosSignal level={prefs.signal} color={ink} />
        <span style={{ width: u(prefs.network === 'wifi' ? 12 : IS_APPLE ? 12 : 9.5) }} />
        {prefs.network === 'wifi' ? (
          <IosWifi color={ink} />
        ) : (
          <BaselineText family={I_FONT} weight={500} size={25} baseline={54} color={ink} letterSpacing={IS_APPLE ? 0 : -1.6}>
            {prefs.network === '5g' ? '5G' : 'LTE'}
          </BaselineText>
        )}
        <span style={{ width: u(13.9) }} />
        <IosBattery level={prefs.battery} charging={prefs.charging} color={ink} />
        {prefs.charging && <IosChargingBolt color={ink} />}
      </div>
    </div>
  )
}

export function IosHomeIndicator({ tone }: { tone: Tone }) {
  return (
    <div
      aria-hidden="true"
      className="absolute left-1/2 -translate-x-1/2 rounded-full"
      style={{ width: u(254.5), bottom: u(11.6), height: u(9), backgroundColor: iosInk(tone) }}
      data-testid="device-handle"
    />
  )
}
