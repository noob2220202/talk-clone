import type { ReactNode } from 'react'
import { u } from '@/lib/u'
import {
  CircleBackIcon,
  GiftIcon,
  LineBackIcon,
  MoreIcon,
  PhoneIcon,
  VideoIcon,
  WonIcon,
} from '@/screens/profile/icons'
import { CIRCLE, cy, HEADER_BOTTOM, STATUS_BAR } from '@/screens/profile/layout'

/*
 * 프로필 머리줄(화면 위에 떠 있고 내용만 그 밑으로 지나간다 — video3 k094~k097).
 *   펼친 꼴: 반투명 동그라미 단추(#19·#20). 친구 = ← · 선물 · ₩ · ⋮, 나 = ← · "프로필 편집" · ⋮(#04)
 *   접힌 꼴(친구만, #21): 바탕 색 띠(48..156) + 선 ← · 이름 · 수화기 · 영상
 * 두 꼴은 겹쳐 두고 투명도만 바꾼다(₩→수화기, ⋮→영상, 선물은 사라짐). 언제 바뀌는지는 layout.ts FOLD_AT · UNFOLD_AT.
 *   접힐 때: f3764(138.323초) 바뀌기 시작 → f3765 띠가 반쯤(x 600 y 80: 밑 칸 #1d375f 위 #384d86) → f3766(138.357초) 띠 다 보임,
 *            f3767 동그라미가 거의 사라짐 → 약 0.05초. (f3768~f3775 에 동그라미가 흰색 4% 쯤 남았다가 f3776 에 없어진다 — 그리지 않음)
 *   펼칠 때: f3849(140.039초) 띠가 걷히는 중 → f3850(140.056초) 다 걷힘 → 0.05초 안쪽.
 * 접힌 꼴의 내 프로필은 기준에 없어 만들지 않는다(늘 펼친 꼴).
 */

const FADE_SECONDS = 0.05
/** 머리줄 칸 높이(상태 표시줄 아래 48..156 = 108) */
const BAR_H = HEADER_BOTTOM - STATUS_BAR

/*
 * 동그라미·알약 단추의 면과 가장자리(#19 · #04, 바탕 #788490).
 *   면: #9aa4ad = 흰색 25%. 가장자리 1u: #b7c0c9(#19 573,71 · 573,138 · 539,105 / #04 21,105 · 520,71 · 438,105 모두 같음) = 바탕 위 흰색 약 49%.
 *   면을 가장자리 밑까지 깔면(기본 border-box) 가장자리가 면 위에 한 번 더 겹쳐 #c7ccd1 로 밝아진다 → 면은 가장자리 안쪽에만(padding-box).
 */
const GLASS = {
  backgroundColor: 'rgba(255,255,255,0.25)',
  backgroundClip: 'padding-box',
  border: `${u(1)} solid rgba(255,255,255,0.49)`,
} as const

function CircleButton({ x, label, onPress, testId, children }: { x: number; label: string; onPress?: () => void; testId?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onPress}
      data-testid={testId}
      className="absolute flex size-68 items-center justify-center rounded-full text-white"
      style={{ left: u(x), top: u(cy(CIRCLE.top)), ...GLASS }}
    >
      {children}
    </button>
  )
}

type ProfileHeaderProps = {
  /** none = 없는 사람(모르는 id) — ← 만 */
  kind: 'me' | 'friend' | 'none'
  /** 접힌 꼴(친구만 쓴다) */
  folded: boolean
  /** 접힌 꼴의 띠 색 = 프로필 바탕 색(#21 #616cac) */
  barColor: string
  title: string
  /** 접힌 꼴 수화기의 읽기 이름 = 단추 상자의 같은 아이콘 글자(`callLabel` — #20 · #21 친구는 "보이스톡") */
  call: string
  onBack: () => void
  onEditProfile: () => void
  onPay: () => void
}

export function ProfileHeader({ kind, folded: foldedProp, barColor, title, call, onBack, onEditProfile, onPay }: ProfileHeaderProps) {
  const folded = kind === 'friend' && foldedProp
  const fade = { transition: `opacity ${FADE_SECONDS}s linear` }
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-10" data-testid="profile-header" data-folded={folded ? 'true' : 'false'}>
      {/* 접힌 꼴: 띠는 상태 표시줄 자리(--inset-top)부터 덮는다 */}
      <div
        className={`absolute inset-x-0 top-0 ${folded ? 'pointer-events-auto' : ''}`}
        style={{ height: `calc(var(--inset-top) + ${u(BAR_H)})`, backgroundColor: barColor, opacity: folded ? 1 : 0, ...fade }}
        aria-hidden={!folded}
      >
        <div className="relative h-full" style={{ paddingTop: 'var(--inset-top)' }}>
          <div className="relative">
            <button type="button" aria-label="뒤로" onClick={onBack} tabIndex={folded ? 0 : -1} className="absolute size-64 text-white" style={{ left: u(20), top: u(cy(72)) }}>
              <LineBackIcon />
            </button>
            {/* 이름: 잉크 x 108.., y 91..118(#21 textfit 30.7u, 진하기 0.34 — 프로필 편집 제목 0.32 보다 진해 굵기 500), 줄 가운데 106.2 */}
            <p className="absolute truncate fs-30.5 leading-40 font-medium text-white" style={{ left: u(107), top: u(cy(106.2) - 20), maxWidth: u(450) }} data-testid="profile-header-title">
              {title}
            </p>
            {/* 수화기 칸 570,86 · 영상 칸 645,93(#21, icons.tsx — 칸 좌표 = 아이콘 경로의 원점).
                읽기 이름은 기준에 글자로 나온 이름(단추 상자의 같은 아이콘: 통화·보이스톡 / 페이스톡) — 누른 뒤 화면은 기준에 없다 */}
            <button type="button" aria-label={call} tabIndex={folded ? 0 : -1} className="absolute text-white" style={{ left: u(570), top: u(cy(86)) }}>
              <PhoneIcon scale={1} stroke={3.75} />
            </button>
            <button type="button" aria-label="페이스톡" tabIndex={folded ? 0 : -1} className="absolute text-white" style={{ left: u(645), top: u(cy(93)) }}>
              <VideoIcon scale={1} stroke={3.75} />
            </button>
          </div>
        </div>
      </div>
      {/* 펼친 꼴 */}
      <div className={`relative ${folded ? '' : 'pointer-events-auto'}`} style={{ paddingTop: 'var(--inset-top)', opacity: folded ? 0 : 1, ...fade }} aria-hidden={folded}>
        <div className="relative" style={{ height: u(108) }}>
          <CircleButton x={CIRCLE.back} label="뒤로" onPress={onBack} testId="profile-back">
            <CircleBackIcon />
          </CircleButton>
          {kind === 'none' ? null : kind === 'me' ? (
            <>
              {/* "프로필 편집" 알약: x 438..606, y 71..138(#04), 글자 25u 굵기 400(textfit 진하기 기준 0.34 = 캡처 0.34) 줄 가운데 105.5 */}
              <button
                type="button"
                onClick={onEditProfile}
                data-testid="profile-edit-button"
                className="absolute flex h-68 items-center justify-center rounded-full fs-25 leading-36 font-normal text-white"
                style={{ left: u(438), top: u(cy(CIRCLE.top)), width: u(169), ...GLASS }}
              >
                <span className="relative top-0.5">프로필 편집</span>
              </button>
              <CircleButton x={CIRCLE.more} label="더보기">
                <MoreIcon />
              </CircleButton>
            </>
          ) : (
            <>
              {/* 선물 · ⋮ 를 누른 뒤 화면은 기준에 없다 → 읽기 이름은 그림 이름(⋮ 는 다른 묶음과 같은 "더보기") */}
              <CircleButton x={CIRCLE.gift} label="선물">
                <GiftIcon />
              </CircleButton>
              <CircleButton x={CIRCLE.won} label="송금" onPress={onPay} testId="profile-pay">
                <WonIcon />
              </CircleButton>
              <CircleButton x={CIRCLE.more} label="더보기">
                <MoreIcon />
              </CircleButton>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
