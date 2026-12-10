/**
 * 채팅 목록 미리보기 문구. 앱의 고정 문구는 기준 화면에 보이는 그대로다.
 */
import type { LastMessage, Message } from '@/data/types'

/** 이모티콘: chats.jpg 다섯째 줄 / 사진: video1 t113(오픈채팅 목록) */
const FIXED_PREVIEW = {
  emoticon: '이모티콘을 보냈습니다.',
  image: '사진을 보냈습니다.',
} as const

/** 미리보기 문구. 본문은 줄바꿈을 그대로 둔다(몇 줄까지 보일지는 목록이 정한다) */
export function previewText(last: Pick<LastMessage, 'kind' | 'text'>): string {
  if (last.kind === 'emoticon') return FIXED_PREVIEW.emoticon
  if (last.kind === 'image') return FIXED_PREVIEW.image
  return last.text ?? ''
}

/** 메시지 → 방에 저장하는 마지막 메시지 요약 */
export function toLastMessage(m: Message): LastMessage {
  const last: LastMessage = { kind: m.kind, senderId: m.senderId, createdAt: m.createdAt }
  if (m.text !== undefined) last.text = m.text
  if (m.emoticon !== undefined) last.emoticon = m.emoticon
  return last
}
