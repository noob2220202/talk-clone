import { openEditSheet } from '@/components/edit/editSheets'
import type { Field } from '@/components/edit/editTypes'
import { resetContentAction } from '@/components/edit/resetContentAction'
import { readContent, setContent, useContent } from '@/data/content'
import { useImageSrc } from '@/data/images'
import { ROOM_ART, ROOM_ART_KEY } from '@/screens/room/content'
import { EMOTICON_LABEL, EMOTICONS, REACTIONS } from '@/screens/room/emoticons'
import { EMPTY_CARD } from '@/screens/room/metrics'

/** 공감 종류의 이름(메시지 시트의 공감 모양 선택지와 같은 말) */
const REACTION_LABEL: Record<string, string> = { heart: '하트', laugh: '웃는 얼굴' }

/*
 * 자리표시 그림 바꿔 넣기(편집 모드). 선명한 기준 그림이 영상에만 있는 자리(빈 방 캐릭터, 스티커·큰 이모지, 웃는 얼굴 공감)는
 * 같은 자리·크기·모서리의 회색 자리표시로 그린다(흐린 그림 금지). 편집 모드에서 사진을 골라 넣으면 그 자리에 꽉 채워 그린다.
 * 값은 내용 키 room.art 한 곳(content.ts ROOM_ART) — 같은 이모티콘·공감은 모든 메시지에서 같은 그림이다.
 */

/** 빈 방 캐릭터 자리 이름 */
export const EMPTY_ART_SLOT = 'empty'

/** 자리 이름 → 넣은 그림 주소(없으면 undefined = 자리표시) */
export function useRoomArt(slot: string | undefined): string | undefined {
  const art = useContent(ROOM_ART_KEY, ROOM_ART)
  const ref = slot === undefined ? undefined : art[slot]
  // 모양이 틀린 값(글이 아닌 것)은 없는 것으로 본다
  return useImageSrc(typeof ref === 'string' && ref !== '' ? ref : undefined)
}

/** 바꿔 넣을 수 있는 자리: 빈 방 캐릭터 + 그림이 없는 이모티콘 + 자리표시 공감 */
function artFields(): Field[] {
  const help = '자리에 꽉 채워 그립니다(비율이 다르면 잘림). 비우면 회색 자리표시.'
  const fields: Field[] = [
    { kind: 'image', key: EMPTY_ART_SLOT, label: `빈 방 캐릭터 (${EMPTY_CARD.art.w} × ${EMPTY_CARD.art.h})`, shape: 'rounded', help },
  ]
  for (const [name, art] of Object.entries(EMOTICONS)) {
    if (art.src === null) fields.push({ kind: 'image', key: name, label: `이모티콘: ${EMOTICON_LABEL[name] ?? name} (${art.art.w} × ${art.art.h})`, shape: 'rounded', help })
  }
  for (const [kind, art] of Object.entries(REACTIONS)) {
    if (art.draw === 'placeholder') fields.push({ kind: 'image', key: kind, label: `공감: ${REACTION_LABEL[kind] ?? kind} (${art.w} × ${art.h})`, shape: 'circle', help })
  }
  return fields
}

/** 자리표시 그림 시트(빈 방 카드의 자리표시를 누르거나, 메시지 시트의 "이모티콘·공감 그림") */
export function openRoomArtSheet(): void {
  const current = readContent(ROOM_ART_KEY, ROOM_ART)
  openEditSheet<Record<string, string | undefined>>({
    title: '자리표시 그림',
    value: { ...current },
    fields: artFields(),
    onSave: (v) => {
      // 비운 자리는 빼고 저장한다(빈 자리 = 자리표시)
      const next: Record<string, string> = {}
      for (const [slot, ref] of Object.entries(v)) if (typeof ref === 'string' && ref !== '') next[slot] = ref
      return setContent(ROOM_ART_KEY, next)
    },
    actions: [resetContentAction(ROOM_ART_KEY)],
    testId: 'room-edit-art',
  })
}
