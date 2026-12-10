import { openEditSheet } from '@/components/edit/editSheets'
import type { Field } from '@/components/edit/editTypes'
import { toast } from '@/components/overlay/toast'
import { DEFAULT_AVATAR, type AvatarSpec } from '@/data/avatar'
import { readContent } from '@/data/content'
import { addFriend, deleteFriend, resetContent, setContent, updateFriend } from '@/data/edit'
import type { Friend } from '@/data/types'
import { normalizePhone } from '@/lib/phone'
import { COUNTRY_KEY, countryOf, DEFAULT_COUNTRY, QR_CARD, QR_CARD_KEY, qrCardOf } from '@/screens/friend-add/content'

/*
 * 친구 추가 화면들의 편집 시트(docs/EDITING.md 1절 "누름 규칙"·"화면 내용", 4절 friends(+friend-add)).
 * 화면과 평소 동작은 기준 그대로 두고, 편집 모드에서 누른 내용만 이 시트들로 바꾼다. 쓰는 법은 docs/api/friend-add.md "편집 모드".
 *
 *   openQrCardSheet()                     QR 카드의 캐릭터 그림·QR 주소 앞부분(화면 내용 'friend-add.qrCard')
 *   openCountrySheet()                    연락처로 추가의 국가 줄(화면 내용 'friend-add.country')
 *   openNewPhoneFriendSheet(phone, name)  "+": 번호로 찾을 수 있는 친구 더하기(addFriend)
 *   openPhoneFriendSheet(friend, …)       결과 카드의 친구 고치기·지우기(updateFriend·deleteFriend)
 * 내 이름·아이디(QR 카드)는 편집 메뉴와 같은 내 프로필 시트(openMyProfileSheet, components/edit/editMenuActions)를 쓴다.
 *
 * "번호로 찾을 수 있는 사람" = 전화번호(Friend.phone)가 있는 친구다. 결과 판정(findFriendByPhone)이 친구 표의 phone 색인에서 찾고,
 * 기준 화면의 결과도 "이미 등록된 친구입니다."뿐이라(video1 t046·t066) 새 표를 만들지 않고 친구 표를 그대로 쓴다.
 * 빈 계정에서는 "+"로 이런 친구를 만든 뒤 번호를 넣고 "확인" → 결과 카드 → "1:1채팅"(그 친구와의 방, 없으면 빈 방)으로 이어진다.
 */

/** "기본값으로": 바꾼 값을 지운다. 시트가 닫힌 뒤에 불리므로 실패는 알림으로 알린다 */
function resetTo(key: string) {
  resetContent(key).catch(() => toast('기본값으로 되돌리지 못했습니다'))
}

/** QR 카드 시트 값. 캐릭터 그림을 "지우기" 하면 undefined(→ 저장은 null: 그리지 않음) */
type QrCardView = { character?: string; linkBase: string }

/** 편집 모드에서 QR 카드의 캐릭터 그림이나 QR 무늬를 누르면 */
export function openQrCardSheet(): void {
  const current = qrCardOf(readContent<object>(QR_CARD_KEY, QR_CARD))
  openEditSheet<QrCardView>({
    title: 'QR 카드',
    value: { character: current.character ?? undefined, linkBase: current.linkBase },
    fields: [
      { kind: 'image', key: 'character', label: '오른쪽 위 그림', shape: 'rect', help: '112 × 103 자리에 비율대로 들어갑니다. 지우면 그림이 없습니다.' },
      { kind: 'text', key: 'linkBase', label: 'QR 에 담는 주소', placeholder: QR_CARD.linkBase, help: '뒤에 내 카카오톡 아이디가 붙습니다.' },
    ],
    onSave: (v) => setContent(QR_CARD_KEY, { character: v.character ?? null, linkBase: v.linkBase.trim() }),
    actions: [{ label: '기본값으로', onPress: () => resetTo(QR_CARD_KEY) }],
    testId: 'edit-sheet-qr-card',
  })
}

/** 편집 모드에서 연락처로 추가의 국가 줄("대한민국 +82")을 누르면 */
export function openCountrySheet(): void {
  const current = countryOf(readContent<object>(COUNTRY_KEY, DEFAULT_COUNTRY))
  openEditSheet({
    title: '국가',
    value: { name: current.name, dialCode: current.dialCode },
    fields: [
      { kind: 'text', key: 'name', label: '나라 이름', placeholder: DEFAULT_COUNTRY.name },
      { kind: 'text', key: 'dialCode', label: '국가 번호', placeholder: DEFAULT_COUNTRY.dialCode },
    ],
    onSave: (v) => {
      const name = v.name.trim()
      if (name === '') throw new Error('나라 이름을 적어 주세요')
      return setContent(COUNTRY_KEY, { name, dialCode: v.dialCode.trim() })
    },
    actions: [{ label: '기본값으로', onPress: () => resetTo(COUNTRY_KEY) }],
    testId: 'edit-sheet-country',
  })
}

/** 번호로 찾는 친구 시트 값. 전화번호는 치는 그대로 받고 저장할 때 숫자만 남긴다(normalizePhone — 찾기도 같은 함수를 쓴다) */
type PhoneFriendView = { name: string; avatar: AvatarSpec; phone: string }

const PHONE_FRIEND_FIELDS: Field[] = [
  { kind: 'text', key: 'name', label: '이름', help: '결과 카드와 친구 목록에 보이는 이름입니다.' },
  { kind: 'avatar', key: 'avatar', label: '프로필 사진' },
  { kind: 'text', key: 'phone', label: '전화번호', placeholder: '01000000000', help: '이 번호를 넣고 "확인"을 누르면 찾아집니다. 숫자만 남깁니다.' },
]

/** 새 친구의 처음 그림: 그림 없이 만든 방과 같은 값(data 의 DEFAULT_AVATAR). 시트에서 바꾼다 */
const NEW_FRIEND_AVATAR = DEFAULT_AVATAR

/**
 * 시트 값을 확인하고 저장할 꼴로. 이 시트에서는 이름·번호가 꼭 있어야 한다(번호로 찾는 친구이므로).
 * "한 번호에는 친구 하나만"은 쓰기 함수(addFriend·updateFriend)가 지키고, 어기면 그 오류 글을 시트가 알림으로 보인다.
 */
function checkedPhoneFriend(v: PhoneFriendView): PhoneFriendView {
  const name = v.name.trim()
  if (name === '') throw new Error('이름을 적어 주세요')
  const phone = normalizePhone(v.phone)
  if (phone === '') throw new Error('전화번호를 숫자로 적어 주세요')
  return { name, avatar: v.avatar, phone }
}

/**
 * 편집 모드의 "+"(연락처로 추가 화면): 번호로 찾을 수 있는 친구를 더한다.
 * 처음 값은 화면 입력칸에 친 번호·이름이다 — 번호를 쳐 보고 "추가할 수 없습니다"가 나오면 그대로 "+" 를 눌러 만들 수 있게.
 */
export function openNewPhoneFriendSheet(phone: string, name: string): void {
  openEditSheet<PhoneFriendView>({
    title: '번호로 찾을 친구 추가',
    value: { name, avatar: NEW_FRIEND_AVATAR, phone: normalizePhone(phone) },
    fields: PHONE_FRIEND_FIELDS,
    onSave: async (v) => {
      const friend = checkedPhoneFriend(v)
      await addFriend(friend)
      toast('친구를 더했습니다')
    },
    testId: 'edit-sheet-phone-friend-new',
  })
}

/**
 * 편집 모드에서 결과 카드의 친구 이름을 누르면: 그 친구의 이름·사진·전화번호를 고치거나 지운다.
 * 더 많은 칸(상태 메시지·생일 등)은 친구 탭의 친구 시트에서 고친다(friends).
 * onDeleted: 지운 뒤 화면이 결과 카드를 걷게(지운 친구를 계속 보이지 않게).
 */
export function openPhoneFriendSheet(friend: Friend, onDeleted: () => void): void {
  openEditSheet<PhoneFriendView>({
    title: '번호로 찾는 친구',
    value: { name: friend.name, avatar: friend.avatar, phone: friend.phone ?? '' },
    fields: PHONE_FRIEND_FIELDS,
    onSave: async (v) => {
      await updateFriend(friend.id, checkedPhoneFriend(v))
    },
    onDelete: async () => {
      await deleteFriend(friend.id)
      onDeleted()
    },
    deleteMessage: '친구 목록에서 지웁니다. 대화는 남습니다.',
    testId: 'edit-sheet-phone-friend',
  })
}
