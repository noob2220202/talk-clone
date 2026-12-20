import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Editable } from '@/components/edit/Editable'
import { Avatar } from '@/components/ui/Avatar'
import { u } from '@/lib/u'
import { CallSheet } from '@/screens/profile/CallSheet'
import { PHONE } from '@/screens/profile/icons'
import { hasStatus, type ProfilePerson } from '@/screens/profile/profileData'

/*
 * 친구 프로필 윗부분 — 2026-12-20 업데이트된 꼴(영상 aed49a57, 480x1066 → x1.5).
 *   화면 한 장을 다 쓰고, 사진·이름·상태 메시지를 가운데 맞춤, 그 밑에 동그란 단추 두 개.
 *   배경 그림이 있으면 화면 전체에 깔린다(김용준 장면). 없으면 바탕 색(회색 #788490).
 * 잰 값(화면 좌표 720x1600, 아래 끝 기준으로 놓는다 — 화면 높이가 달라도 단추가 화면 안에 남게):
 *   사진 144 · 윗변 810 · 가로 가운데
 *   이름 잉크 978..1017(가운데 997.5), 상태 메시지 잉크 1035..1060.5(가운데 1047.5) + 끝에 ⌄
 *   동그라미 지름 112.5 · 윗변 1087.5 · 가운데 x 266 / 454, 면 흰색 24%
 *   단추 글자 잉크 가운데 1235, 흰색
 *   상태 메시지가 있으면 동그라미·글자만 39 내려간다(사진·이름은 그대로).
 * 단추: 친구 목록에서 열면 [1:1 채팅, 통화], 채팅방에서 열면 [통화, 페이스톡](영상 그대로).
 * 페이스톡을 눌렀을 때와 ⌄ 를 눌렀을 때는 영상에 없다 → 아무 일 없음(미확인).
 * 내 프로필의 새 꼴은 영상에 없다 → 내 프로필은 예전 꼴 그대로(미확인).
 */

const SCREEN_H = 1600
const STATUS_SHIFT = 39

/** 화면 y(기준 좌표) → 아래 끝에서 잰 거리 */
function fromBottom(y: number): string {
  return u(SCREEN_H - y)
}

export type FriendButtons = 'chat-call' | 'call-face'

type FriendHeroProps = {
  person: ProfilePerson
  backgroundUrl?: string
  buttons: FriendButtons
  onAvatar: () => void
  onChat: () => void
  onEditPerson: () => void
  onEditBackground: () => void
}

export function FriendHero({ person, backgroundUrl, buttons, onAvatar, onChat, onEditPerson, onEditBackground }: FriendHeroProps) {
  const [callOpen, setCallOpen] = useState(false)
  const status = hasStatus(person)
  const shift = status ? STATUS_SHIFT : 0
  const call = <RoundButton key="call" icon={<FilledPhone />} label="통화" testId="profile-call" onClick={() => setCallOpen(true)} />
  const pair =
    buttons === 'chat-call'
      ? [<RoundButton key="chat" icon={<FilledBubble />} label="1:1 채팅" testId="profile-chat" onClick={onChat} />, call]
      : [call, <RoundButton key="face" icon={<FilledVideo />} label="페이스톡" testId="profile-facetalk" />]
  return (
    <div className="relative h-full" data-testid="profile-hero" data-layout="center">
      <Editable onEdit={onEditBackground}>
        <div className="absolute inset-0" data-testid="profile-background">
          {backgroundUrl && <img src={backgroundUrl} alt="" draggable={false} className="absolute inset-0 size-full object-cover" />}
        </div>
      </Editable>
      <Editable onEdit={onEditPerson}>
        <button
          type="button"
          aria-label="프로필 사진"
          onClick={onAvatar}
          data-testid="profile-avatar"
          className="absolute left-288 size-144"
          style={{ bottom: fromBottom(810 + 144) }}
        >
          <Avatar spec={person.avatar} size={144} />
        </button>
      </Editable>
      <Editable onEdit={onEditPerson}>
        <p
          className="absolute inset-x-30 truncate text-center fs-46 leading-55 font-bold text-white"
          style={{ bottom: fromBottom(997.5 + 27.5) }}
          data-testid="profile-name"
        >
          {person.name}
        </p>
      </Editable>
      {status && (
        <Editable onEdit={onEditPerson}>
          <StatusLine text={person.statusMessage ?? ''} />
        </Editable>
      )}
      <div className="absolute inset-x-0 flex justify-center gap-76" style={{ bottom: fromBottom(1251 + shift) }} data-testid="profile-actions">
        {pair}
      </div>
      <CallSheet open={callOpen} onClose={() => setCallOpen(false)} phone={person.phone} />
    </div>
  )
}

/** 상태 메시지 한 줄(가운데). 넘치면 … 으로 자르고 ⌄ 를 붙인다(양원범 장면). 넘치지 않을 때 ⌄ 가 있는지는 영상에 없다 → 넘칠 때만(미확인) */
function StatusLine({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [overflow, setOverflow] = useState(false)
  useLayoutEffect(() => {
    const el = ref.current
    if (el) setOverflow(el.scrollWidth > el.clientWidth + 1)
  }, [text])
  return (
    <p className="absolute inset-x-80 flex items-center justify-center text-white" style={{ bottom: fromBottom(1047.5 + 18) }} data-testid="profile-status">
      <span ref={ref} className="min-w-0 truncate fs-27 leading-36">
        {text}
      </span>
      {overflow && (
        <svg viewBox="0 0 20 20" className="ml-12 size-22 shrink-0" fill="none" aria-hidden="true">
          <path d="M3 7L10 14L17 7" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </p>
  )
}

function RoundButton({ icon, label, testId, onClick }: { icon: ReactNode; label: string; testId: string; onClick?: () => void }) {
  return (
    <button type="button" onClick={onClick} data-testid={testId} className="flex w-112 flex-col items-center text-white active:opacity-70">
      <span
        className="flex size-112 items-center justify-center rounded-full"
        style={{ backgroundColor: 'rgba(255,255,255,0.24)', boxShadow: `inset 0 0 0 ${u(1.5)} rgba(255,255,255,0.12)` }}
      >
        {icon}
      </span>
      <span className="mt-19 fs-25 leading-32 whitespace-nowrap">{label}</span>
    </button>
  )
}

/** 채운 수화기(잉크 46.5x46.5) — 통화하기 시트와 같은 모양 PHONE 을 채워 그림 */
function FilledPhone() {
  return (
    <svg viewBox="0 0 40 40" className="size-50" aria-hidden="true">
      <path d={PHONE} fill="currentColor" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
    </svg>
  )
}

/** 채운 영상기(잉크 45x34.5): 둥근 네모 + 오른쪽 세모 */
function FilledVideo() {
  return (
    <svg viewBox="0 0 46 35" style={{ width: u(46), height: u(35) }} aria-hidden="true">
      <rect x={0} y={0.5} width={30} height={34} rx={4.5} fill="currentColor" />
      <path d="M33 13.2Q33 11.6 34.2 10.6L43.4 2.4Q46 0.4 46 3.6V31.4Q46 34.6 43.4 32.6L34.2 24.4Q33 23.4 33 21.8Z" fill="currentColor" />
    </svg>
  )
}

/** 채운 말풍선(잉크 46.5x46.5): 옆으로 긴 타원 + 왼쪽 아래 꼬리 */
function FilledBubble() {
  return (
    <svg viewBox="0 0 47 47" style={{ width: u(47), height: u(47) }} aria-hidden="true">
      <path d="M23.5 1C36 1 46.5 8.6 46.5 18.6S36 36.2 23.5 36.2Q20.6 36.2 18 35.6L9.6 45.4Q8.2 46.8 8.2 44.8L8.6 33.2Q0.5 28.4 0.5 18.6C0.5 8.6 11 1 23.5 1Z" fill="currentColor" />
    </svg>
  )
}
