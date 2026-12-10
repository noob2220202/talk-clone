import { useId, useState } from 'react'
import type { AvatarSpec, AvatarTone } from '@/data/avatar'
import { useImageSrc } from '@/data/images'
import { u } from '@/lib/u'
import { placeholderFill } from '@/components/ui/avatarFill'

/*
 * 프로필 그림. 모양은 원도 둥근 사각형도 아닌 "초타원"(|x/a|^n + |y/b|^n = 1)이다.
 *   - 90u(친구 목록 생일 줄, 채팅 목록): 가장자리 점들이 n = 2.5 에 오차 0.13u 로 맞음
 *     (가장 잘 맞는 둥근 사각형 r 38 은 오차 0.39u). 64.4u(친구 탭 내 프로필)·43u(단체방 칸)는 n = 2.4.
 *   - 가장자리에 1u 쯤 더 진한 테두리가 보인다(파랑 바탕에서 #a0bcd2/#85a5cb) → 검정 6% 선(맞춤값).
 *     진하기는 기준마다 다르다(friends.jpg·now.jpg 0.10~0.18, chats.jpg 0.02~0.04) → 6% 는 미확정.
 *     기준에서 잘라 온 로고 그림은 그 테두리를 이미 품고 있어 한 번 더 그리면 가장자리가 10~13 어두워진다
 *     (chats.jpg 선물하기 로고 x=30: 기준 #dfcd2f · 우리 #d2c12c — docs/requests/chats.md 8-2) → rim={false} 로 끈다.
 * 기본 프로필(색 + 흰 사람 모양), 90u 기준 치수:
 *   - 배경: 위 → 아래 그라데이션. 상자 안 화소의 밝기를 세로 위치에 대해 직선으로 맞춰(가장자리·사람 모양 제외)
 *     위 끝(0%)·아래 끝(100%) 값을 구했다. 우리 캡처에 같은 방법을 쓰면 넣은 색이 그대로 나온다.
 *       blue   #a7d8fe→#86bffe  friends.jpg (30,1067)·(30,1313) 90 상자, 잔차 rms 0.9~1.0
 *       mint   #a3e7e3→#84dad4  friends.jpg (30,73) 64.5 상자, chats.jpg (30,623) 90 상자
 *       purple #cccffe→#b8bafe  video1 t016 x 30, y 146·392·515·638·1007 의 90 상자 5곳(영상, rms 1.9~2.5, 다섯 곳 평균과 ±1).
 *                               지금 탭 t115 20번 줄 #cbcefe→#babbff 와도 ±2
 *     (docs/requests/measure-friends.md 4 의 "가운데 부근" 값들은 모두 위 두 끝 사이에 든다. 근거 표는 docs/spec/ui.md 2.8)
 *   - 사람 모양: SVG 로 그려 4배로 키웠다 줄인 흰색 비율 지도를 friends.jpg 두 곳과 최소제곱으로 맞춤.
 *     머리 = 지름 21.5 원, 가운데 (44.85, 35.5), 흰색 67%.
 *     몸 = x 27.1..62.8, 아래 끝 y 64.8, 위는 타원(가로 반지름 17.85, 세로 8.9, 옆선 시작 y 57.95), 아래 모서리 5.5, 흰색 54%.
 * 단체방(chats.jpg): 90 상자 안에 43 칸 2 x 2, 사이 4. 구성원이 2·3명일 때의 배치는 기준에 없다 → 왼쪽 위부터 차례로 채운다(미확인).
 * 사진(image): 자산 주소, 저장소에 넣은 사진의 참조('img:<id>', data/images.ts — useImageSrc 로 주소를 얻는다), data:·blob: 주소.
 *   가운데를 기준으로 꽉 채워 자른다(object-fit: cover 와 같음).
 *   그림이 없을 때 — 주소를 얻는 중('img:' 를 읽는 동안)·지워진 사진·열리지 않는 주소(없는 파일, 깨진 파일) — 는 모두 같은 옅은 회색 면이다(MISSING_FILL).
 *   그런 모습은 기준에 없어 정한 값이다. 기본 그림(사람 모양)으로 대신하지 않는 까닭: 사진이 있는 사람을 "사진 없는 사람"처럼 보이게 하고,
 *   'img:' 를 읽는 짧은 동안 사람 모양이 깜빡였다가 사진으로 바뀌기 때문이다. 열리지 않으면 브라우저의 "깨진 그림" 표시 대신 이 면을 그린다
 *   (docs/requests/chats.md 8-1, search.md 4).
 */

const TONES: Record<AvatarTone, [string, string]> = {
  blue: ['#a7d8fe', '#86bffe'],
  mint: ['#a3e7e3', '#84dad4'],
  purple: ['#cccffe', '#b8bafe'],
}

/** 사진이 없을 때(읽는 중·지워짐·열리지 않음)의 면 색. 정한 값(edit-core 가 'img:' 에 처음 쓴 색) */
const MISSING_FILL = '#ececec'

/** 초타원 테두리 점(0..100 좌표). 96점이면 90u 에서도 꺾임이 보이지 않는다 */
function superellipse(n: number, points = 96): string {
  const out: string[] = []
  for (let i = 0; i < points; i++) {
    const t = (i / points) * Math.PI * 2
    const c = Math.cos(t)
    const s = Math.sin(t)
    const x = 50 + 50 * Math.sign(c) * Math.abs(c) ** (2 / n)
    const y = 50 + 50 * Math.sign(s) * Math.abs(s) ** (2 / n)
    out.push(`${x.toFixed(3)},${y.toFixed(3)}`)
  }
  return out.join(' ')
}

const SHAPE_LARGE = superellipse(2.5)
const SHAPE_SMALL = superellipse(2.4)

/** 크기(u)에 맞는 모양: 80 이상은 n = 2.5(90u 에서 잼), 그보다 작으면 n = 2.4(64.4u·43u 에서 잼) */
function shapeFor(size: number): string {
  return size >= 80 ? SHAPE_LARGE : SHAPE_SMALL
}

type AvatarProps = {
  spec: AvatarSpec
  /** 한 변(u). 기준 화면: 90(목록), 64.5(내 프로필), 43(단체방 칸) */
  size: number
  /**
   * 가장자리의 검정 6% 테두리(기본 true). 기준에서 잘라 온 로고처럼 그림이 이미 자기 가장자리를 품고 있으면 false.
   * 단체방이면 칸마다 같이 적용한다.
   */
  rim?: boolean
  className?: string
  testId?: string
}

export function Avatar({ spec, size, rim = true, className = '', testId }: AvatarProps) {
  if (spec.kind === 'group') {
    return <GroupAvatar members={spec.members} size={size} rim={rim} className={className} testId={testId} />
  }
  return (
    <span className={`inline-block shrink-0 ${className}`} style={{ width: u(size), height: u(size) }} data-testid={testId}>
      <Tile spec={spec} size={size} rim={rim} />
    </span>
  )
}

/**
 * 아바타와 같은 모양(초타원)을 한 가지 색으로 채운 칸. 가장자리 테두리는 없다.
 * 아바타 옆에 같은 모양으로 놓는 칸에 쓴다(검색 친구 카드의 "+ 18" 칸, #ebebeb — docs/spec/search.md 1.7절, docs/requests/search.md 3).
 * 크기에 따라 아바타와 같은 n 을 고르므로 Avatar 의 모양을 고치면 이 칸도 함께 바뀐다.
 */
export function SquircleFill({ color, size, className = '', testId }: { color: string; size: number; className?: string; testId?: string }) {
  return (
    <span className={`inline-block shrink-0 ${className}`} style={{ width: u(size), height: u(size) }} data-testid={testId} aria-hidden>
      <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden>
        <polygon points={shapeFor(size)} fill={color} />
      </svg>
    </span>
  )
}

function GroupAvatar({ members, size, rim, className, testId }: { members: AvatarSpec[]; size: number; rim: boolean; className: string; testId?: string }) {
  const tile = (size * 43) / 90
  const gap = (size * 4) / 90
  return (
    <span
      className={`inline-grid shrink-0 grid-cols-2 ${className}`}
      style={{ width: u(size), height: u(size), gap: u(gap), gridTemplateColumns: `${u(tile)} ${u(tile)}` }}
      data-testid={testId}
    >
      {members.slice(0, 4).map((m, i) => (
        <span key={i} style={{ width: u(tile), height: u(tile) }}>
          {/* 단체방 안에 단체방은 그리지 않는다: 기본 프로필로 대신 */}
          <Tile spec={m.kind === 'group' ? { kind: 'default', tone: 'blue' } : m} size={tile} rim={rim} />
        </span>
      ))}
    </span>
  )
}

type SingleSpec = Exclude<AvatarSpec, { kind: 'group' }>

function Tile({ spec, size, rim }: { spec: SingleSpec; size: number; rim: boolean }) {
  // useId 값의 특수문자(«», :)는 url(#…) 안에서 깨질 수 있어 뺀다
  const id = `av${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
  const shape = shapeFor(size)
  // 테두리 굵기 1u 를 0..100 좌표로. 잘림 안쪽 절반만 보이므로 두 배로 그린다
  const rimWidth = (2 * 100) / size
  return (
    <svg viewBox="0 0 100 100" className="block h-full w-full" aria-hidden>
      <defs>
        <clipPath id={`${id}c`}>
          <polygon points={shape} />
        </clipPath>
        {spec.kind === 'default' && (
          <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={TONES[spec.tone][0]} />
            <stop offset="1" stopColor={TONES[spec.tone][1]} />
          </linearGradient>
        )}
      </defs>
      <g clipPath={`url(#${id}c)`}>
        {spec.kind === 'default' && (
          <>
            <rect width="100" height="100" fill={`url(#${id}g)`} />
            {/* 90 기준 치수를 100 좌표로(× 100/90) */}
            <g transform="scale(1.1111)">
              <circle cx="44.85" cy="35.5" r="10.75" fill="#ffffff" fillOpacity="0.67" />
              <path d="M27.1 57.95A17.85 8.9 0 0 1 62.8 57.95V59.3Q62.8 64.8 57.3 64.8H32.6Q27.1 64.8 27.1 59.3Z" fill="#ffffff" fillOpacity="0.54" />
            </g>
          </>
        )}
        {spec.kind === 'image' && <Photo src={spec.src} />}
        {/* 원본에서 개인 사진이던 자리: 우리가 정한 옅은 단색 면 */}
        {spec.kind === 'placeholder' && <rect width="100" height="100" fill={placeholderFill(spec.hue)} />}
        {rim && <polygon points={shape} fill="none" stroke="rgba(0,0,0,0.06)" strokeWidth={rimWidth} />}
      </g>
    </svg>
  )
}

/**
 * 사진 칸. 'img:<id>' 는 저장소에서 주소를 얻고(useImageSrc), 그 밖의 주소는 그대로 쓴다.
 * 주소가 없거나(읽는 중·지워짐) 그림이 열리지 않으면(onError) 옅은 회색 면(위 머리 주석).
 */
function Photo({ src }: { src: string }) {
  const href = useImageSrc(src)
  // 열리지 않은 주소를 기억한다. 주소가 바뀌면(다른 사진으로 바꿈) 다시 그려 본다
  const [failed, setFailed] = useState<string | null>(null)
  if (!href || failed === href) return <rect width="100" height="100" fill={MISSING_FILL} data-avatar-missing="" />
  return <image href={href} width="100" height="100" preserveAspectRatio="xMidYMid slice" onError={() => setFailed(href)} />
}
