/*
 * 메시지의 이모티콘 이름(Message.emoticon) · 공감 종류(Reaction.kind) → 그림.
 * "그림 상자"와 "메시지 상자"를 따로 적는다(명세 5절).
 * 영상에서 잘라 쓰던 그림(sticker-thanks · emoji-kiss · reaction-laugh · reaction-heart, video2)은 흐려서 뺐다(2026-12-10, 흐린 그림 금지 규칙).
 *   - 하트 공감: screenshots3 #15 에서 잰 SVG(icons.tsx HeartIcon)로 다시 그림.
 *   - 스티커·큰 이모지·웃는 얼굴 공감: 선명한 기준(스크린샷)이 없다 → 같은 자리·크기의 회색 자리표시(src: null). 스크린샷이 오면 잘라 넣는다.
 */

export interface EmoticonArt {
  /** 그림 주소. null 이면 선명한 기준 그림이 없어 art 자리에 회색 자리표시를 그린다 */
  src: string | null
  /** 메시지가 차지하는 상자(u). 시각·공감 줄이 이 상자에 붙는다 */
  box: { w: number; h: number }
  /** 상자 안 그림의 자리·크기(u) */
  art: { x: number; y: number; w: number; h: number }
}

export const EMOTICONS: Record<string, EmoticonArt> = {
  /**
   * 상대가 보낸 이모티콘(video2@8.0). 상자 97.5,1120.5,262,261 은 시각 위치로 거꾸로 잰 추정값(명세 7절),
   * 그림은 140,1138 에서 182 x 224 로 잘랐다 → 상자 안 (42.5, 17.5).
   */
  'sticker-1': {
    src: null,
    box: { w: 262, h: 261 },
    art: { x: 42.5, y: 17.5, w: 182, h: 224 },
  },
  /**
   * 내가 보낸 큰 이모지(video2@9.62). 그림은 562,442 에서 144 x 136 으로 잘랐다(오른쪽은 말풍선 끝 702.5 보다 3.5 밖).
   * 상자: 위 = 답장 말풍선 아래 387 + 14 = 401, 아래 = 사진 위 597.4 − 14 = 583.4 → 높이 182.5
   * (사진 위 가장자리는 바탕과 사진 밝기의 가운데 문턱으로 다시 잼 — 검증 2026-12-10. 전에는 596.5 로 1 작았다).
   */
  'big-emoji-1': {
    src: null,
    box: { w: 140.5, h: 182.5 },
    art: { x: 0, y: 41, w: 144, h: 136 },
  },
}

/**
 * 이모티콘 고르기의 이름(메시지 시트의 이모티콘 고르기 · 자리표시 그림 시트 art.ts). 이모티콘은 채팅방에 있는 둘뿐이다(emoticons.ts — 지금은 둘 다 자리표시).
 * 그림의 내용을 글로 짐작해 붙이지 않고 데이터 이름(sticker-1 · big-emoji-1)의 갈래와 번호만 쓴다.
 */
export const EMOTICON_LABEL: Record<string, string> = {
  'sticker-1': '스티커 1',
  'big-emoji-1': '큰 이모지 1',
}

/** 모르는 이름이 오면 그림 없이 같은 크기의 빈 자리를 둔다(데이터를 고쳐도 화면이 깨지지 않게) */
export const UNKNOWN_EMOTICON_BOX = { w: 262, h: 261 } as const

export interface ReactionArt {
  /** 'heart' = HeartIcon(SVG), 'placeholder' = 선명한 기준이 없어 같은 크기의 회색 원 */
  draw: 'heart' | 'placeholder'
  /** 공감 알약 왼쪽 위 기준 자리(u) */
  x: number
  y: number
  w: number
  h: number
}

export const REACTIONS: Record<string, ReactionArt> = {
  /** 웃는 얼굴: 그림 자리 40 x 40 (video2@8.0 알약 97.8,1389.9 기준 → 6, 6). 스크린샷이 없어 자리표시 */
  laugh: { draw: 'placeholder', x: 6, y: 6, w: 40, h: 40 },
  /** 하트: screenshots3 #15 알약 97.5,1389.75 기준 잉크 10.3..42.7 × 11.75..37.85 → 그림 상자 (8, 9.75) 37 x 30 */
  heart: { draw: 'heart', x: 8, y: 9.75, w: 37, h: 30 },
}
