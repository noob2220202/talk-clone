import type { ReactNode } from 'react'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import { HEAD, MORE_DOTS, SIDE, SUB_TEXT_COLOR } from '@/screens/feed/metrics'

/*
 * 게시물 머리(높이 = 프로필 69): 왼쪽 프로필(또는 광고주 로고) · 이름 · 부제 · 오른쪽 ⋯.
 * 일반 게시물과 광고 게시물이 같은 꼴이다(docs/spec/feed.md 2.1: 이름·부제·⋯ 의 위치가 광고에서도 같음).
 *
 *   이름  fs-27 500, 줄중심 A+20.5, 글자 상자 왼쪽 115 (잉크 116~117).
 *         굵기: 같은 문자열(광고주 이름)의 진하기가 기준 0.35(21.87초·22.42초 모두)인데, 우리 캡처를 영상처럼 480 폭으로 줄였다
 *         키우면 400 은 0.28, 500 은 0.34 → 500. 같은 방법으로 부제·날짜·본문은 400 이 기준과 ±0.02 안으로 맞는다.
 *   부제  fs-23 400, 줄중심 A+52, 색 #6b6b6b (textfit 22.5~23.2u·진하기 0.24~0.26. 잰 곳은 metrics.ts HEAD)
 *   ⋯    점 3개(지름 6), 가운데 x 659·670.25·681.5, 가운데 y A+35.25
 * 이름·부제가 길면 ⋯ 왼쪽에서 한 줄로 자른다(긴 이름은 기준에 없다 — 말줄임 모양은 미확인, 명세 7절).
 */

/** 이름·부제 줄 상자 높이(글자 크기보다 조금 크게. 줄중심만 맞으면 되는 값) */
const NAME_LINE = 34
const SUB_LINE = 30
/** ⋯ 를 누르는 칸(64x64). 점 3개의 가운데가 칸 가운데에 온다 */
const MORE_HIT = 64
/** 점 3개 묶음의 폭 */
const DOTS_W = MORE_DOTS.pitch * 2 + MORE_DOTS.size
const DOTS_CENTER_X = MORE_DOTS.firstCenterX - MORE_DOTS.size / 2 + DOTS_W / 2
/** 이름·부제 글자 상자의 오른쪽 끝(⋯ 누르는 칸의 왼쪽) */
const TEXT_RIGHT = DOTS_CENTER_X - MORE_HIT / 2
const TEXT_W = TEXT_RIGHT - HEAD.textLeft

type PostHeaderProps = {
  /** 왼쪽 69x69 그림(프로필 아바타 또는 광고주 로고) */
  picture: ReactNode
  name: string
  sub: string
  moreTestId?: string
}

export function PostHeader({ picture, name, sub, moreTestId }: PostHeaderProps) {
  return (
    <div className="relative" style={{ height: u(HEAD.avatar) }}>
      <div className="absolute top-0" style={{ left: u(SIDE), width: u(HEAD.avatar), height: u(HEAD.avatar) }}>
        {picture}
      </div>
      <p
        className="absolute truncate fs-27 font-medium text-ink"
        style={{ top: u(HEAD.nameCenter - NAME_LINE / 2), left: u(HEAD.textLeft), width: u(TEXT_W), lineHeight: u(NAME_LINE) }}
      >
        {name}
      </p>
      <p
        className="absolute truncate fs-23"
        style={{
          top: u(HEAD.subCenter - SUB_LINE / 2),
          left: u(HEAD.textLeft),
          width: u(TEXT_W),
          lineHeight: u(SUB_LINE),
          color: SUB_TEXT_COLOR,
        }}
      >
        {sub}
      </p>
      <Pressable
        shape="circle"
        aria-label="더보기"
        data-testid={moreTestId}
        className="absolute flex items-center justify-center"
        style={{
          left: u(DOTS_CENTER_X - MORE_HIT / 2),
          top: u(MORE_DOTS.centerY - MORE_HIT / 2),
          width: u(MORE_HIT),
          height: u(MORE_HIT),
        }}
      >
        <MoreDots />
      </Pressable>
    </div>
  )
}

function MoreDots() {
  const r = MORE_DOTS.size / 2
  return (
    <svg
      viewBox={`0 0 ${DOTS_W} ${MORE_DOTS.size}`}
      aria-hidden="true"
      className="block"
      style={{ width: u(DOTS_W), height: u(MORE_DOTS.size) }}
    >
      {[0, 1, 2].map((i) => (
        <circle key={i} cx={r + i * MORE_DOTS.pitch} cy={r} r={r} fill={MORE_DOTS.color} />
      ))}
    </svg>
  )
}
