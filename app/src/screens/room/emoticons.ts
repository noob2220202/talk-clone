/*
 * 메시지의 이모티콘 이름(Message.emoticon) · 공감 종류(Reaction.kind) → 자산.
 * 자산은 영상에서 잘라 뒤 바탕색이 들어 있다(명세 5절). 그래서 "그림 상자"와 "메시지 상자"를 따로 적는다.
 */

export interface EmoticonArt {
  src: string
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
    src: '/assets/room/sticker-thanks.png',
    box: { w: 262, h: 261 },
    art: { x: 42.5, y: 17.5, w: 182, h: 224 },
  },
  /**
   * 내가 보낸 큰 이모지(video2@9.62). 그림은 562,442 에서 144 x 136 으로 잘랐다(오른쪽은 말풍선 끝 702.5 보다 3.5 밖).
   * 상자: 위 = 답장 말풍선 아래 387 + 14 = 401, 아래 = 사진 위 597.4 − 14 = 583.4 → 높이 182.5
   * (사진 위 가장자리는 바탕과 사진 밝기의 가운데 문턱으로 다시 잼 — 검증 2026-12-10. 전에는 596.5 로 1 작았다).
   */
  'big-emoji-1': {
    src: '/assets/room/emoji-kiss.png',
    box: { w: 140.5, h: 182.5 },
    art: { x: 0, y: 41, w: 144, h: 136 },
  },
}

/** 모르는 이름이 오면 그림 없이 같은 크기의 빈 자리를 둔다(데이터를 고쳐도 화면이 깨지지 않게) */
export const UNKNOWN_EMOTICON_BOX = { w: 262, h: 261 } as const

export interface ReactionArt {
  src: string
  /** 공감 알약 왼쪽 위 기준 자리(u). 자른 상자 그대로 */
  x: number
  y: number
  w: number
  h: number
}

export const REACTIONS: Record<string, ReactionArt> = {
  /** 웃는 얼굴: 104,1396 에서 40 x 40 (@8.0 알약 97.8,1389.9 기준 → 6, 6) */
  laugh: { src: '/assets/room/reaction-laugh.png', x: 6, y: 6, w: 40, h: 40 },
  /** 하트: 512,651 에서 42 x 36 (@21.7 알약 507.6,643.3 기준 → 5, 7.5) */
  heart: { src: '/assets/room/reaction-heart.png', x: 5, y: 7.5, w: 42, h: 36 },
}
