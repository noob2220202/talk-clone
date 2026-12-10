/*
 * 방의 색. 영상의 일반 방(video2)·빈 방(video1@70.5)에서 잰 값이다.
 * 반투명 색은 "배경 위에서 잰 색"을 거꾸로 풀어 흰색·검정의 비율로 적었다(근거는 각 줄).
 * 부품들은 이 객체를 props 로 받는다 — 방마다 배경을 바꾸는 기능이 생기면 이 객체만 바꿔 넘기면 된다.
 */
export interface RoomTheme {
  /** 방 배경(상태바 자리·상단바·목록 뒤) */
  bg: string
  /** 상단바 바탕. 메시지가 이 밑으로 지나가면 칼같이 잘린다(1.1) */
  appBarBg: string
  /** 상단바 글자·아이콘 */
  appBarInk: string
  /** 상대 이름 */
  nameInk: string
  /** 말풍선 옆 시각 */
  timeInk: string
  bubbleOther: string
  bubbleMine: string
  bubbleInk: string
  /** 입력줄 영역 판(방 배경 약 87%) */
  inputPanel: string
  /** 입력줄 알약(흰색 약 80%) */
  pill: string
  placeholderInk: string
  caret: string
  /** 공감 알약: 상대 메시지 아래(진함) · 내 메시지 아래(옅음) · 원 버튼 */
  reactionStrong: string
  reactionLight: string
  reactionButton: string
  /** 사진 옆 공유 버튼 */
  shareButton: string
  /** 빈 방 안내 카드 */
  emptyCard: string
  emptyInk: string
  /** 날짜가 바뀌는 곳의 구분 줄·앱 안내 문구 */
  dividerBg: string
  dividerInk: string
}

/** 일반 방(video2@8.0 · @21.7 · @9.62, video1@70.5) */
export const GENERAL_THEME: RoomTheme = {
  // 넓은 면에서 잰 값: video1@70.5 · video2@8.0 모두 #a9c1d0 (명세의 #abc2d0 과 ±2)
  bg: '#a9c1d0',
  appBarBg: '#a9c1d0',
  // 가장 어두운 픽셀 #040a0f~#121c22 (뒤로 화살표 가운데)
  appBarInk: '#0a1015',
  // 이름 가장 어두운 값 #041b2a~#152c3a (획이 가늘어 실제는 이 부근)
  nameInk: '#0f2533',
  // 시각 가장 어두운 값 #334858 (명세 #455b69 보다 진한 값이 다른 프레임에서 나옴)
  timeInk: '#334858',
  bubbleOther: '#ffffff',
  // 영상 #fde501 (#fde502·#fee501·#fde900 사이)
  bubbleMine: '#fde501',
  // 흰 말풍선 위 가장 어두운 값 #070709
  bubbleInk: '#070709',
  // 판 밑을 지나는 흰 말풍선이 #b6c8d7 로 보임 → 방 배경 87%
  inputPanel: 'rgba(169, 193, 208, 0.87)',
  // 판 위에서 #eef3f6 → 흰색 80%
  pill: 'rgba(255, 255, 255, 0.8)',
  // 자리표시 가장 어두운 값 #8c8f92
  placeholderInk: '#8c8f92',
  caret: '#005ec2',
  // #d4dfe6 = 흰색 48% / #b6c8d6 = 흰색 12% (2.4, 1.3)
  reactionStrong: 'rgba(255, 255, 255, 0.48)',
  reactionLight: 'rgba(255, 255, 255, 0.12)',
  reactionButton: 'rgba(255, 255, 255, 0.12)',
  // #bccedc = 흰색 20% (1.5)
  shareButton: 'rgba(255, 255, 255, 0.2)',
  // #ccd9e0 = 흰색 약 40% (1.7)
  emptyCard: 'rgba(255, 255, 255, 0.4)',
  emptyInk: '#061219',
  // 일반 방의 날짜 구분 줄은 영상에 없다(7절). 같은 앱의 다른 방(video1 t121 맨 위 날짜 줄)에서 본 꼴: 흰색 약 8% 바탕 + 흰 글자 — 미확인
  dividerBg: 'rgba(255, 255, 255, 0.08)',
  dividerInk: '#ffffff',
}
