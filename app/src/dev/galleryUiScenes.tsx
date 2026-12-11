// 공용 부품 확인 화면(dev/gallery)의 장면 가운데 아바타·배지·머리줄·누름 표시. Gallery.tsx 가 300줄을 넘지 않게 나눈 것(verify-shared, 2026-12-10).
// 장면 이름(?item=)·testId 는 Gallery.tsx 의 SCENES 에서 그대로 쓴다.
import { useEffect, useState } from 'react'
import { Avatar, SquircleFill } from '@/components/ui/Avatar'
import { Badge, LIST_BADGE_MAX } from '@/components/ui/Badge'
import { Pressable } from '@/components/ui/Pressable'
import { SubAppBar } from '@/components/ui/SubAppBar'

// friends.jpg 내 프로필 자리(30,73, 64.5) + 목록 크기(90) + 단체방 + 사진 자리
export function AvatarScene() {
  return (
    <>
      <Avatar spec={{ kind: 'default', tone: 'mint' }} size={64.5} className="absolute top-73 left-30" testId="g-avatar-me" />
      <div className="absolute top-300 left-30 flex gap-20">
        <Avatar spec={{ kind: 'default', tone: 'blue' }} size={90} />
        <Avatar spec={{ kind: 'default', tone: 'mint' }} size={90} />
        <Avatar spec={{ kind: 'default', tone: 'purple' }} size={90} />
        <Avatar spec={{ kind: 'placeholder', hue: 30 }} size={90} />
        <Avatar
          spec={{
            kind: 'group',
            members: [
              { kind: 'placeholder', hue: 200 },
              { kind: 'default', tone: 'blue' },
              { kind: 'default', tone: 'mint' },
              { kind: 'default', tone: 'blue' },
            ],
          }}
          size={90}
        />
      </div>
      <div className="absolute top-450 left-30 flex gap-20">
        <Avatar spec={{ kind: 'group', members: [{ kind: 'default', tone: 'blue' }, { kind: 'default', tone: 'mint' }] }} size={90} />
        <Avatar spec={{ kind: 'group', members: [{ kind: 'default', tone: 'blue' }, { kind: 'default', tone: 'mint' }, { kind: 'default', tone: 'purple' }] }} size={90} />
      </div>
    </>
  )
}

// friends.jpg 목록의 기본 프로필(파랑) 두 곳: (30,1067)·(30,1313), 90
export function AvatarListScene() {
  return (
    <>
      <Avatar spec={{ kind: 'default', tone: 'blue' }} size={90} className="absolute top-1067 left-30" testId="g-avatar-list" />
      <Avatar spec={{ kind: 'default', tone: 'blue' }} size={90} className="absolute top-1313 left-30" />
    </>
  )
}

/**
 * 사용자가 고른 사진 대신 쓰는 시험 그림. 네 변에 띠를 두르고 가운데에 흰 원을 그린다.
 * 정사각이 아닌 그림이 가운데 기준으로 꽉 차게 잘리면 긴 쪽의 띠는 잘려 안 보이고 원은 가운데에 온다.
 */
function drawSample(width: number, height: number): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas
  const gradient = ctx.createLinearGradient(0, 0, width, height)
  gradient.addColorStop(0, '#f4a261')
  gradient.addColorStop(1, '#2a9d8f')
  ctx.fillStyle = gradient
  ctx.fillRect(0, 0, width, height)
  const band = Math.min(width, height) / 6
  ctx.fillStyle = '#264653'
  ctx.fillRect(0, 0, width, band)
  ctx.fillRect(0, height - band, width, band)
  ctx.fillRect(0, 0, band, height)
  ctx.fillRect(width - band, 0, band, height)
  ctx.fillStyle = '#ffffff'
  ctx.beginPath()
  ctx.arc(width / 2, height / 2, Math.min(width, height) / 4, 0, Math.PI * 2)
  ctx.fill()
  return canvas
}

// 사진(image): data: 주소(가로로 긴 PNG·세로로 긴 JPEG)와 blob: 주소. 왼쪽 위에 원본 그림을 그대로 둔다
export function AvatarPhotoScene() {
  const [wide] = useState(() => drawSample(300, 180).toDataURL('image/png'))
  const [tall] = useState(() => drawSample(180, 300).toDataURL('image/jpeg', 0.9))
  const [blobUrl, setBlobUrl] = useState<string | null>(null)
  useEffect(() => {
    let url = ''
    let alive = true
    drawSample(300, 180).toBlob((blob) => {
      if (!blob || !alive) return
      url = URL.createObjectURL(blob)
      setBlobUrl(url)
    })
    return () => {
      alive = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [])
  return (
    <>
      <div className="absolute top-100 left-30 flex items-start gap-20">
        <img src={wide} alt="" className="block h-90 w-150" />
        <img src={tall} alt="" className="block h-150 w-90" />
      </div>
      <div className="absolute top-300 left-30 flex items-end gap-20">
        <Avatar spec={{ kind: 'image', src: wide }} size={90} testId="g-avatar-photo-wide" />
        <Avatar spec={{ kind: 'image', src: tall }} size={90} testId="g-avatar-photo-tall" />
        {blobUrl && <Avatar spec={{ kind: 'image', src: blobUrl }} size={90} testId="g-avatar-photo-blob" />}
        <Avatar spec={{ kind: 'image', src: wide }} size={64.5} />
        <Avatar spec={{ kind: 'image', src: tall }} size={43} />
        {/* 단체방 칸에 들어간 사진도 같은 규칙으로 잘린다 */}
        <Avatar
          spec={{ kind: 'group', members: [{ kind: 'image', src: wide }, { kind: 'image', src: tall }, { kind: 'default', tone: 'blue' }] }}
          size={90}
          testId="g-avatar-photo-group"
        />
      </div>
    </>
  )
}

/*
 * 사진이 없을 때(열리지 않는 주소 · 저장소에 없는 'img:' 사진)는 둘 다 같은 옅은 회색 면(Avatar.tsx 머리 주석).
 * 둘째 줄: 기준에서 잘라 온 로고(선물하기, chats.jpg 3번 줄)를 테두리 있게 / 없게(rim={false}). 셋째 줄: 아바타 옆의 같은 모양 단색 칸(SquircleFill).
 */
export function AvatarMissingScene() {
  return (
    <>
      <div className="absolute top-100 left-30 flex items-end gap-20">
        <Avatar spec={{ kind: 'image', src: '/assets/does-not-exist.png' }} size={90} testId="g-avatar-missing-url" />
        <Avatar spec={{ kind: 'image', src: 'img:missing' }} size={90} testId="g-avatar-missing-ref" />
        <Avatar spec={{ kind: 'image', src: '/assets/does-not-exist.png' }} size={64.5} />
        <Avatar
          spec={{ kind: 'group', members: [{ kind: 'image', src: '/assets/does-not-exist.png' }, { kind: 'default', tone: 'blue' }] }}
          size={90}
          testId="g-avatar-missing-group"
        />
      </div>
      <div className="absolute top-250 left-30 flex items-end gap-20">
        <Avatar spec={{ kind: 'image', src: '/assets/chats/logo-gift.png' }} size={90} testId="g-avatar-rim-on" />
        <Avatar spec={{ kind: 'image', src: '/assets/chats/logo-gift.png' }} size={90} rim={false} testId="g-avatar-rim-off" />
      </div>
      <div className="absolute top-400 left-30 flex items-end gap-20">
        <Avatar spec={{ kind: 'default', tone: 'blue' }} size={84} />
        <span className="relative flex size-84 items-center justify-center">
          <SquircleFill color="#ebebeb" size={84} className="absolute inset-0" testId="g-squircle" />
          <span className="relative fs-24 leading-30 whitespace-nowrap text-[#626262]">+ 18</span>
        </span>
        <SquircleFill color="#ebebeb" size={43} />
      </div>
    </>
  )
}

// 채팅 목록 오른쪽 배지 자리(오른쪽 끝 690). 아래 셋은 넘침: 기본 max 300(채팅방 하나) → "300+", 목록 전체 상한(999)을 준 것 → "999+"
export function BadgeScene() {
  return (
    <div className="absolute top-300 right-30 flex flex-col items-end gap-30">
      <Badge kind="count" count={2} testId="g-badge-1" />
      <Badge kind="count" count={24} />
      <Badge kind="count" count={128} />
      <Badge kind="dot" />
      <Badge kind="count" count={300} testId="g-badge-300" />
      <Badge kind="count" count={301} testId="g-badge-over" />
      <Badge kind="count" count={1500} max={LIST_BADGE_MAX} testId="g-badge-over-list" />
    </div>
  )
}

// video1 t050 "연락처로 추가": 머리줄 + 오른쪽 "확인"(꺼짐 / 켜짐)
export function SubAppBarScene() {
  return (
    <>
      <div className="absolute inset-x-0" style={{ top: 'var(--inset-top)' }}>
        <SubAppBar title="연락처로 추가" onBack={() => {}} action={{ label: '확인', enabled: false, onPress: () => {} }} backTestId="g-back" />
      </div>
      <div className="absolute inset-x-0 top-400">
        <SubAppBar title="연락처로 추가" onBack={() => {}} action={{ label: '확인', enabled: true, onPress: () => {} }} />
      </div>
    </>
  )
}

/*
 * 누름 표시. 왼쪽 위 = 기본 circle(가운데에서 커짐), 오른쪽 위 = 누른 자리에서 시작하는 circle.
 * 오른쪽 위의 시간 값은 움직임 확인용 예시다: docs/spec/chrome.md 2절 "누를 때 회색 원"의 범위 가운데 값
 * (다 커지기까지 130~160ms → 0.145, 진해지기 63~80ms → 0.07, 옅어지기 90~100ms → 0.095,
 *  톱니를 짧게 눌렀을 때 누른 뒤 0.234~0.267초에 옅어지기 시작 → 0.25). 상단바에 쓸 값은 chrome 담당이 정한다.
 */
export function PressScene() {
  return (
    <>
      <Pressable shape="circle" aria-label="원 누름" data-testid="g-press-circle" className="absolute top-72 left-556.5 size-64">
        <span className="block size-36 bg-ink" />
      </Pressable>
      <Pressable
        shape="circle"
        aria-label="누른 자리에서 시작하는 원 누름"
        data-testid="g-press-pointer"
        circleFrom="pointer"
        circleGrowDuration={0.145}
        pressInDuration={0.07}
        pressOutDuration={0.095}
        pressOutEase="easeOut"
        pressMinDuration={0.25}
        className="absolute top-72 left-632 size-64"
      >
        <span className="block size-36 bg-ink" />
      </Pressable>
      <Pressable shape="rect" data-testid="g-press-rect" className="absolute top-300 left-300 h-88 w-117 fs-29 font-semibold text-[#1775ce]">
        확인
      </Pressable>
      {/* 누른 자리에서 퍼지는 칸 눌림: video3 k015 친구 탭 내 프로필 줄과 같은 칸(x 31..369 · y 54..156 을 아래로 옮김)·색(검정 3.5%)·진해짐 0.1초 */}
      <Pressable
        shape="rect"
        rectFrom="pointer"
        data-testid="g-press-rect-pointer"
        pressColor="rgba(0,0,0,0.035)"
        pressInDuration={0.1}
        className="absolute top-454 left-31 h-102 w-338 text-left fs-25"
      >
        누른 자리에서 퍼짐
      </Pressable>
    </>
  )
}
