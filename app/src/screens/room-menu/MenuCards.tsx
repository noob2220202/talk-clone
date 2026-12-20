import type { CSSProperties, ReactNode } from 'react'
import { Editable } from '@/components/edit/Editable'
import { Avatar } from '@/components/ui/Avatar'
import { useImageSrc } from '@/data/images'
import type { Me, Message } from '@/data/types'
import { u } from '@/lib/u'
import { ROOM_MENU_TEXT } from '@/screens/room-menu/content'
import {
  BoardIcon,
  CalendarIcon,
  CallIcon,
  ChatbotIcon,
  FileIcon,
  InvitePlusIcon,
  LinkIcon,
  NoticeIcon,
  PhotoIcon,
  VoteIcon,
} from '@/screens/room-menu/icons'
import {
  BOTTOM_CARD,
  CARD,
  CARD_H,
  CARD_TOP,
  MEMBERS,
  PHOTO_EMPTY_FILL,
  PHOTO_LOADING_FILL,
  PHOTO_ROW_H,
  PHOTOS,
  ROW_CENTERS,
  ROW_TEXT,
  TEXT_LEFT,
  TEXT_LEFT_2,
} from '@/screens/room-menu/metrics'
import type { MenuPerson } from '@/screens/room-menu/useRoomMenuData'

/** 카드 하나: 흰색, 모서리 23, 좌우 24 안쪽. 카드 사이 24 는 위 여백으로 */
function Card({ height, first = false, testId, children }: { height: number; first?: boolean; testId: string; children: ReactNode }) {
  return (
    <section
      data-testid={testId}
      className="relative overflow-hidden r-23 bg-[#ffffff]"
      style={{ marginLeft: u(CARD.left), width: u(CARD.width), height: u(height), marginTop: first ? 0 : u(CARD.gap) }}
    >
      {children}
    </section>
  )
}

type LabelProps = { left: number; center: number; fs?: number; weight?: 'medium' | 'semibold' | 'bold'; color?: string; testId?: string; children: ReactNode }

/** 한 줄 글자. center = 줄 가운데(카드 기준 y), left = 글자 상자 왼쪽 */
function Label({ left, center, fs = ROW_TEXT.fs, weight = 'medium', color = ROW_TEXT.color, testId, children }: LabelProps) {
  // 오른쪽 끝은 카드 안쪽 24 에서 자른다(긴 이름 — 기준에 없는 길이라 말줄임은 정한 값)
  const style: CSSProperties = { left: u(left), right: u(24), top: u(center - ROW_TEXT.lineH / 2), fontSize: u(fs), lineHeight: u(ROW_TEXT.lineH), color }
  const cls = weight === 'bold' ? 'font-bold' : weight === 'semibold' ? 'font-semibold' : 'font-medium'
  return (
    <span data-testid={testId} className={`absolute truncate whitespace-nowrap ${cls}`} style={style}>
      {children}
    </span>
  )
}

/** 사진 칸 하나. 그림이 있으면 꽉 채워 자르고, 없으면(예시 데이터) 옅은 회색 면. 불러오는 중(플래그)이면 자리만 */
function PhotoThumb({ message, index, loading }: { message: Message; index: number; loading: boolean }) {
  const src = useImageSrc(loading ? undefined : message.image?.src)
  return (
    <div
      data-testid="room-menu-photo"
      className="absolute top-0 size-120 overflow-hidden r-4"
      style={{ left: u(PHOTOS.pitch * index), backgroundColor: loading ? PHOTO_LOADING_FILL : PHOTO_EMPTY_FILL }}
    >
      {src && <img alt="" src={src} draggable={false} className="size-full object-cover" />}
      <div aria-hidden className="absolute inset-0 r-4 border-solid bw-1" style={{ borderColor: PHOTOS.border }} />
    </div>
  )
}

/** 카드 1의 사진 줄에 들어가는 칸 수: 5칸 + 카드 끝에서 잘리는 6번째(#17) */
const PHOTO_SLOTS = 6

/** 카드 1: 사진/동영상(+ 사진 줄) · 파일 · 링크 · 일정(#17 457..954) */
export function MediaCard({ photos, loading }: { photos: Message[]; loading: boolean }) {
  // 사진을 주고받은 적이 없는 방은 사진 줄이 없다(2026-12-20 영상 c83c8643: 카드 457..810, 파일 · 링크 · 일정 줄 가운데 591 · 673.5 · 756)
  // → 아래 세 줄과 카드 끝을 PHOTO_ROW_H 만큼 올린다(그림은 origin 을 그만큼 내려 같이 올라간다)
  const compact = photos.length === 0 && !loading
  const lift = compact ? PHOTO_ROW_H : 0
  const o = [CARD.left, CARD_TOP[0]] as const
  const lo = [CARD.left, CARD_TOP[0] + lift] as const
  return (
    <Card height={CARD_H[0] - lift} first testId="room-menu-card-media">
      <PhotoIcon origin={o} />
      <Label left={TEXT_LEFT} center={PHOTOS.rowCenter}>{ROOM_MENU_TEXT.photos}</Label>
      {!compact && (
        <div className="absolute right-0 h-120 overflow-hidden" style={{ left: u(PHOTOS.left), top: u(PHOTOS.top) }}>
          {photos.slice(0, PHOTO_SLOTS).map((m, i) => (
            <PhotoThumb key={m.id ?? i} message={m} index={i} loading={loading} />
          ))}
        </div>
      )}
      <FileIcon origin={lo} />
      <Label left={TEXT_LEFT} center={ROW_CENTERS.card1[0] - lift}>{ROOM_MENU_TEXT.files}</Label>
      <LinkIcon origin={lo} />
      <Label left={TEXT_LEFT} center={ROW_CENTERS.card1[1] - lift}>{ROOM_MENU_TEXT.links}</Label>
      <CalendarIcon origin={lo} />
      <Label left={TEXT_LEFT} center={ROW_CENTERS.card1[2] - lift}>{ROOM_MENU_TEXT.events}</Label>
    </Card>
  )
}

/** 카드 2(2열): 톡보드 · 공지 / 투표 · 통화(#17 978..1166). 카드 3: 챗봇(1190..1295) */
export function ToolCards() {
  const o2 = [CARD.left, CARD_TOP[1]] as const
  const o3 = [CARD.left, CARD_TOP[2]] as const
  return (
    <>
      <Card height={CARD_H[1]} testId="room-menu-card-tools">
        <BoardIcon origin={o2} />
        <Label left={TEXT_LEFT} center={ROW_CENTERS.card2[0]}>{ROOM_MENU_TEXT.board}</Label>
        <NoticeIcon origin={o2} />
        <Label left={TEXT_LEFT_2} center={ROW_CENTERS.card2[0]}>{ROOM_MENU_TEXT.notice}</Label>
        <VoteIcon origin={o2} />
        <Label left={TEXT_LEFT} center={ROW_CENTERS.card2[1]}>{ROOM_MENU_TEXT.vote}</Label>
        <CallIcon origin={o2} />
        <Label left={TEXT_LEFT_2} center={ROW_CENTERS.card2[1]}>{ROOM_MENU_TEXT.call}</Label>
      </Card>
      <Card height={CARD_H[2]} testId="room-menu-card-chatbot">
        <ChatbotIcon origin={o3} />
        <Label left={TEXT_LEFT} center={ROW_CENTERS.card3}>{ROOM_MENU_TEXT.chatbot}</Label>
      </Card>
    </>
  )
}

type MembersCardProps = {
  me: Me | undefined
  others: MenuPerson[]
  /** 편집 모드에서 내 줄을 누르면 / 다른 사람 줄을 누르면 */
  onEditMe: () => void
  onEditOther: (person: MenuPerson) => void
  /** 평소 모드에서 다른 사람 줄을 누르면(친구면 그 프로필로 — 영상 c83c8643) */
  onOpenOther?: (person: MenuPerson) => void
}

/**
 * 카드 4 대화상대(#18 915..1287): 머리 · 초대하기 · 나(검은 원 "나" + 굵은 이름) · 다른 사람들(줄 간격 94).
 * 다른 사람이 둘 이상인 방의 모습은 기준에 없다 → 같은 간격으로 아래에 더하고 카드를 그만큼 늘린다(미확인).
 */
export function MembersCard({ me, others, onEditMe, onEditOther, onOpenOther }: MembersCardProps) {
  const o = [CARD.left, 915] as const
  const height = CARD_H[3] + MEMBERS.pitch * Math.max(0, others.length - 1)
  const [inviteTop, meTop, firstOtherTop] = MEMBERS.rowTops
  return (
    <Card height={height} testId="room-menu-card-members">
      <Label left={MEMBERS.header.left} center={MEMBERS.header.center} fs={MEMBERS.header.fs} weight="semibold">
        {ROOM_MENU_TEXT.members}
      </Label>
      {/* 초대하기 자리: 프로필 사진과 같은 크기·모양(71, 초타원 ≈ 모서리 30)의 #f5f5f5 면 */}
      <div aria-hidden className="absolute size-71 r-30" style={{ left: u(MEMBERS.avatarLeft), top: u(inviteTop), backgroundColor: MEMBERS.invite.fill }} />
      <InvitePlusIcon origin={o} color={MEMBERS.invite.plus} />
      <Label left={MEMBERS.invite.textLeft} center={MEMBERS.invite.center} fs={MEMBERS.invite.fs} weight="semibold" color={MEMBERS.invite.color}>
        {ROOM_MENU_TEXT.invite}
      </Label>
      {me && (
        <Editable label="내 프로필" onEdit={onEditMe}>
          <div data-testid="room-menu-member-me" className="absolute inset-x-0" style={{ top: u(meTop), height: u(MEMBERS.avatarSize) }}>
            <Avatar spec={me.avatar} size={MEMBERS.avatarSize} className="absolute top-0 left-25.5" testId="room-menu-me-avatar" />
            <span
              className="absolute flex size-30 items-center justify-center rounded-full font-bold text-[#ffffff]"
              style={{ left: u(MEMBERS.me.badge.left), top: u(MEMBERS.me.badge.top - meTop), backgroundColor: MEMBERS.me.badge.color, fontSize: u(MEMBERS.me.badge.fs) }}
            >
              {ROOM_MENU_TEXT.meBadge}
            </span>
            <Label left={MEMBERS.me.nameLeft} center={MEMBERS.me.center - meTop} fs={MEMBERS.other.fs} weight="bold">
              {me.name}
            </Label>
          </div>
        </Editable>
      )}
      {others.map((p, i) => (
        <Editable key={p.id} label="대화상대" onEdit={() => onEditOther(p)}>
          <div
            data-testid="room-menu-member"
            role={onOpenOther ? 'button' : undefined}
            onClick={onOpenOther ? () => onOpenOther(p) : undefined}
            className="group absolute inset-x-0"
            style={{ top: u(firstOtherTop + MEMBERS.pitch * i), height: u(MEMBERS.avatarSize) }}
          >
            {/* 누르는 동안 줄 전체(사진 가운데 ±46.5, 카드 폭)가 #f6f6f6(영상 c83c8643 @3.4) */}
            {onOpenOther && (
              <div aria-hidden className="absolute inset-x-0 hidden group-active:block" style={{ top: u(-MEMBERS.press.pad), bottom: u(-MEMBERS.press.pad), backgroundColor: MEMBERS.press.color }} />
            )}
            <Avatar spec={p.avatar} size={MEMBERS.avatarSize} className="absolute top-0 left-25.5" />
            <Label left={MEMBERS.other.nameLeft} center={MEMBERS.other.centerOffset} fs={MEMBERS.other.fs}>
              {p.name}
            </Label>
          </div>
        </Editable>
      ))}
    </Card>
  )
}

/** 카드 5: 비밀채팅방 만들기 / 선 / 채팅방 나가기(빨강) (#18 1312..1496) */
export function LeaveCard() {
  const d = BOTTOM_CARD.divider
  return (
    <Card height={CARD_H[4]} testId="room-menu-card-leave">
      <Label left={BOTTOM_CARD.secretLeft} center={BOTTOM_CARD.secretCenter} fs={29.2}>
        {ROOM_MENU_TEXT.secret}
      </Label>
      <div aria-hidden className="absolute h-1" style={{ left: u(d.left), top: u(d.top), width: u(d.width), backgroundColor: d.color }} />
      <Label left={BOTTOM_CARD.leaveLeft} center={BOTTOM_CARD.leaveCenter} fs={29.2} color={BOTTOM_CARD.leaveColor} testId="room-menu-leave">
        {ROOM_MENU_TEXT.leave}
      </Label>
    </Card>
  )
}
