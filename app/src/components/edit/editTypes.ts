import type { AvatarSpec } from '@/data/avatar'

/*
 * 편집 부품의 약속(형). docs/EDITING.md 3절의 이름·꼴 그대로이고, 더한 것은 모두 선택 칸이다(help, title 등).
 * 화면 담당은 openEditSheet({ title, value, fields, onSave, … }) 에 필드 목록만 정하면 된다(docs/api/edit.md).
 */

/** 모든 필드에 공통으로 붙일 수 있는 것(더한 것) */
type FieldBase = {
  /** 값 안의 칸 이름. 점으로 안쪽 칸('bot.enabled'), 빈 글자면 값 전체(list 항목이 글자 하나일 때) */
  key: string
  /** 필드 이름(입력칸 위에 보인다) */
  label: string
  /** 필드 아래 작은 설명(더한 것). 예: "비워 두면 자동" */
  help?: string
}

export type Field =
  /** 글자. multiline 이면 여러 줄(줄바꿈 유지) */
  | (FieldBase & { kind: 'text'; placeholder?: string; multiline?: boolean })
  /** 숫자. − / + 단추와 입력칸. 저장할 때 min..max 로 맞춘다 */
  | (FieldBase & { kind: 'number'; min?: number; max?: number })
  /** 켜기/끄기(boolean) */
  | (FieldBase & { kind: 'toggle' })
  /** 몇 가지 중 하나(string) */
  /** image(자산 경로)를 준 선택지는 글자 칩 대신 작은 그림 + 이름으로 보인다(이모티콘 고르기 등) */
  | (FieldBase & { kind: 'select'; options: { value: string; label: string; image?: string }[] })
  /** 시각(ms). 시계(now()) 기준 빠른 단추 + 날짜·시각 입력 */
  | (FieldBase & { kind: 'datetime' })
  /** 사진('img:<id>' 또는 자산 경로 string, 없으면 undefined). 앨범에서 고르기·지우기 */
  | (FieldBase & { kind: 'image'; shape?: 'circle' | 'rounded' | 'rect' })
  /** 프로필 그림(AvatarSpec): 기본 그림 세 색 또는 사진 */
  | (FieldBase & { kind: 'avatar' })
  /** 사람(PersonRef, multiple 이면 PersonRef[]). includeMe = 나도 고를 수 있음, allowNew = 친구가 아닌 새 사람 만들기 */
  | (FieldBase & { kind: 'person'; multiple?: boolean; includeMe?: boolean; allowNew?: boolean; roomId?: string })
  /** 색(CSS 색 '#rrggbb') */
  | (FieldBase & { kind: 'color' })
  /**
   * 배열(광고 여러 개 등). item = 항목 하나의 필드(key 는 항목 안의 칸), newItem = "추가" 때 넣을 새 항목.
   * max = 항목 수의 끝(화면에 그릴 칸 수). 다 차면 "추가" 단추가 꺼지고 단추 옆에 남은 칸 수가 보인다(docs/requests/video3-more.md 6)
   */
  | (FieldBase & { kind: 'list'; item: Field[]; newItem: () => unknown; max?: number })

export type EditSheetSpec<T> = {
  /** 시트 맨 위 제목 */
  title: string
  /** 처음 값. 시트는 이 값을 복사해 고치다가 "저장" 때 onSave 로 넘긴다 */
  value: T
  fields: Field[]
  /** 저장. 기다리는 동안 단추가 잠긴다. Error 를 던지면 그 message 를 알림으로 보이고 시트를 닫지 않는다 */
  onSave: (value: T) => Promise<void> | void
  /** 있으면 "삭제" 단추(확인 대화상자를 거친다) */
  onDelete?: () => Promise<void> | void
  /** 그 밖의 동작(예 "들어가기", "기본값으로"). 누르면 시트를 닫고, 닫힘이 끝난 뒤 onPress(지금 고치던 값)를 부른다 */
  actions?: { label: string; onPress: (value: T) => void }[]
  /**
   * 저장이 끝나 시트가 닫힌 뒤(닫힘 움직임이 끝나 뒤로 가기 기록까지 걷힌 뒤) 부를 것(더한 것, chats 2026-12-10).
   * 저장한 결과로 다른 화면에 가거나 다른 시트를 열 때 쓴다(예: 새 채팅방을 만들고 그 방으로 들어가기). value = 저장한 값.
   * onSave 안에서 바로 화면을 옮기면 시트가 걷는 뒤로 가기 기록과 겹쳐 옮긴 화면이 되돌아갈 수 있다 — actions 와 같은 까닭.
   */
  afterSave?: (value: T) => void
  /** 삭제 확인 대화상자의 글(더한 것). 기본 "지우면 되돌릴 수 없습니다." */
  deleteMessage?: string
  /** 검수용 data-testid(더한 것). 기본 "edit-sheet" */
  testId?: string
}

/**
 * 사람 하나. 사람 고르기(openPersonPicker)와 person 필드가 주고받는다.
 * 메시지에 쓸 때: senderId = id, senderName = name, senderAvatar = avatar(나면 senderName·senderAvatar 를 비운다).
 * 방의 참여자 목록(ChatRoom.members, docs/EDITING.md 2.3)에 넣을 때는 { id, name, avatar } 만 쓰면 된다.
 */
export type PersonRef = {
  /** 'me'(ME_ID) = 나, 친구 id = 친구, 그 밖 = 친구가 아닌 사람(새로 만든 사람은 'person-…') */
  id: string
  name: string
  avatar: AvatarSpec
  kind: 'me' | 'friend' | 'other'
}

export type PersonPickerOptions = {
  /** 여럿 고르기(체크 후 "고르기") */
  multiple?: boolean
  /** 목록 맨 위에 "나" */
  includeMe?: boolean
  /** 친구가 아닌 새 사람(이름·그림)을 만들 수 있게 */
  allowNew?: boolean
  /** 이 방의 사람(1:1 상대, 참여자, 이 방에 글을 쓴 사람)을 맨 위에 모아 보인다 */
  roomId?: string
  /** 시트 제목(더한 것). 기본 "사람 고르기" */
  title?: string
}

export type ConfirmOptions = {
  title?: string
  message: string
  /** 확인 단추 글자(대화상자 단추 폭이 117 이라 3글자 이하). 기본 "확인" */
  confirmLabel?: string
  cancelLabel?: string
}
