import type { PersonRef } from '@/components/edit/editTypes'
import { messageOf } from '@/components/edit/guards'
import { pickImages } from '@/components/edit/pickFile'
import { toast } from '@/components/overlay/toast'
import { BUNDLE_MAX } from '@/data/actions'
import { addMessage, getImageSize, putImage } from '@/data/edit'
import { senderFieldsOf } from '@/screens/room/edit/roomPeople'

/*
 * 편집 모드 채팅방의 보내기(docs/EDITING.md 1절 "대화 꾸미기"). 평소 모드의 보내기(@/data/actions sendMessage)와 다른 점:
 * - 보낸 사람 = 보낼 사람 칩의 사람(나 또는 상대). 시각 = 시계의 지금(addMessage 가 now() 로 채운다 — 시각 칩에 보이는 값).
 * - 자동 답장을 부르지 않는다(사용자가 상대 글을 직접 쓰는 중이라 끼어들면 방해가 된다 — EDITING 1절 "자동 답장"의 까닭과 같다).
 * 실패하면 알림을 띄운다(입력한 글은 입력칸에서 이미 비워졌다 — 평소 보내기와 같은 흐름).
 */

/** 글 보내기 */
export function sendTextAs(roomId: string, who: PersonRef, text: string): void {
  addMessage({ roomId, ...senderFieldsOf(who), kind: 'text', text }).catch((e: unknown) => toast(messageOf(e, '보내지 못했습니다')))
}

/**
 * 사진 보내기(편집 모드의 입력줄 "+"). 앨범에서 고른 사진(여러 장이면 묶음)을 저장소에 넣고(긴 변 1280 으로 줄임 — putImage) 사진 메시지를 만든다.
 * 고르는 창은 누름 안에서 바로 열어야 하므로(브라우저가 막지 않게) 누름 처리에서 이 함수를 곧바로 부른다.
 */
export function sendPhotoAs(roomId: string, who: PersonRef): void {
  const run = async () => {
    const files = await pickImages()
    if (!files?.length) return
    // 여러 장 고르면 한 말풍선 격자로 묶는다(사진 묶어보내기, 최대 30장)
    const images = await Promise.all(
      files.slice(0, BUNDLE_MAX).map(async (blob) => {
        const src = await putImage(blob)
        // 크기는 비율을 정하는 데 쓴다(PhotoView). 모르면 0 → 기본 비율
        const size = await getImageSize(src)
        return { width: size?.width ?? 0, height: size?.height ?? 0, src }
      }),
    )
    const fields = { roomId, ...senderFieldsOf(who), kind: 'image' as const }
    await addMessage(images.length > 1 ? { ...fields, images } : { ...fields, image: images[0] })
  }
  run().catch((e: unknown) => toast(messageOf(e, '사진을 보내지 못했습니다')))
}
