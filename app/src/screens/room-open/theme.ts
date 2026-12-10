import type { OpenRoomThemeKey } from '@/screens/room-open/content'
import { GENERAL_THEME, type RoomTheme } from '@/screens/room/theme'

/*
 * 오픈채팅방 색 묶음 두 가지(기준: 옛 영상 video1 — open-1 초록 t119, open-2 보라 @123.5. 영상 값 ±2).
 * 말풍선·날짜 줄은 일반 방 부품(BubbleShell · DateDividerRow)으로 그리므로 그 부품이 읽는 RoomTheme 을 함께 둔다.
 * 반투명 값은 넓은 면의 색을 방 배경에 견주어 계산한 비율이다(예: 초록 "댓글 N" 알약 #75caa0 = 흰색 22% on #4eb985).
 */
export interface OpenRoomTheme {
  room: RoomTheme
  /** 상단바 글자·아이콘 */
  appBarInk: string
  nameInk: string
  timeInk: string
  /** 말풍선 아래 "댓글 N" 알약과 그 글자 */
  commentPill: string
  commentInk: string
  /** 가운데 안내 줄 알약과 글자(예 "채팅방 관리자가 회원님을 내보냈습니다.") */
  systemPill: string
  systemInk: string
  /** 운영정책 안내 상자와 글자 */
  notice: string
  noticeInk: string
  /** 아래 "대화할 수 없는 상태입니다." 알약, 그 글자·! 원 */
  blockedBar: string
  blockedInk: string
}

/** 초록(open-1, t119). 글자색은 굵은 획의 가장 어두운 화소 */
const GREEN: OpenRoomTheme = {
  room: {
    ...GENERAL_THEME,
    // 넓은 면 450,1100: #4eb985
    bg: '#4eb985',
    appBarBg: '#4eb985',
    // 제목·인원 수의 가장 어두운 화소 #000f02 ~ #002503
    appBarInk: '#001a02',
    nameInk: '#002b03',
    timeInk: '#09673a',
    bubbleOther: '#ffffff',
    // D 말풍선 안 650,1000: #fee600
    bubbleMine: '#fee600',
    // 날짜 줄은 이 방의 보이는 자리(맨 아래로 굴린 상태)에 없다 → 안내 줄 알약과 같은 꼴(미확인)
    dividerBg: 'rgba(0, 0, 0, 0.04)',
    dividerInk: '#002b03',
  },
  appBarInk: '#001a02',
  nameInk: '#002b03',
  timeInk: '#09673a',
  // x 200 의 알약 안 #6fc89c ~ #78cba1 → (0x75 − 0x4e) / (255 − 0x4e) ≈ 0.22
  commentPill: 'rgba(255, 255, 255, 0.22)',
  commentInk: '#013013',
  // 알약 #4bb17f = 배경 × 0.96
  systemPill: 'rgba(0, 0, 0, 0.04)',
  systemInk: '#002b03',
  // 초록 방에는 안내 상자가 없다(편집으로 켤 때만) → 보라 방과 같은 비율(미확인)
  notice: 'rgba(255, 255, 255, 0.08)',
  noticeInk: '#002b03',
  // #ddf1e8 = 흰색 80% on #4eb985. 글자·! 원 #8c9c92(! 원 안의 가장 많은 색)
  blockedBar: 'rgba(255, 255, 255, 0.8)',
  blockedInk: '#8c9c92',
}

/** 보라(open-2, @123.5) */
const PURPLE: OpenRoomTheme = {
  room: {
    ...GENERAL_THEME,
    // 넓은 면 450,1300: #71679f
    bg: '#71679f',
    appBarBg: '#71679f',
    appBarInk: '#ffffff',
    // 이름의 가장 밝은 화소 #e6deff, 시각 #c6bcf4
    nameInk: '#e6dfff',
    timeInk: '#c6bcf4',
    bubbleOther: '#ffffff',
    bubbleMine: '#fee600',
    // 날짜 줄 #7c75a6 = 흰색 8% on #71679f
    dividerBg: 'rgba(255, 255, 255, 0.08)',
    dividerInk: '#ffffff',
  },
  appBarInk: '#ffffff',
  nameInk: '#e6dfff',
  timeInk: '#c6bcf4',
  // 보라 방에는 "댓글 N" 알약·안내 줄이 없다(편집으로 넣을 때만) → 초록 방과 같은 비율, 글자는 흰색(미확인)
  commentPill: 'rgba(255, 255, 255, 0.22)',
  commentInk: '#ffffff',
  systemPill: 'rgba(0, 0, 0, 0.04)',
  systemInk: '#ffffff',
  // 안내 상자 #7c74a7 = 흰색 8%
  notice: 'rgba(255, 255, 255, 0.08)',
  noticeInk: '#ffffff',
  // #e1e0ec = 흰색 80% on #71679f. 글자·! 원 #908f96
  blockedBar: 'rgba(255, 255, 255, 0.8)',
  blockedInk: '#908f96',
}

export const OPEN_THEMES: Record<OpenRoomThemeKey, OpenRoomTheme> = { green: GREEN, purple: PURPLE }
