/**
 * [담당: friend-add] "연락처로 추가"에서 번호로 찾는 친구 둘과, 그 결과에서 1:1채팅으로 들어가는 빈 방
 * (video1 t046 보라 · t066 파랑 결과 카드, t069~t070 빈 방. docs/spec/friend-add.md 4절, docs/spec/room.md 1.7).
 * 이름은 새로 지은 흔한 이름 3자이고, 번호는 가짜다. 이 둘 말고 다른 번호는 "추가할 수 없습니다" 쪽이 된다.
 * 이름은 2차 개인정보 재점검(2026-12-10)에서 다시 지었다: 앞선 값이 기준 이름의 기호 배열을 따랐다.
 * 이름 칸은 검사에서 가려져 있다(friend-add.json 결과 카드 이름 x 280..440, room.json 빈 방 이름 x 100..230 — 그 안에 드는 길이).
 * 잰 값(2026-12-10 캡처): 결과 카드 이름 잉크 x 318..399, 빈 방 상단바 이름 잉크 x 107..188.
 * 이 친구들도 친구 목록에 들어가므로 목록 맨 위 9줄·'ㅇ' 칸 맨 위 12줄 사이에 오지 않는 이름이어야 한다(테스트가 확인).
 * 고치는 법: 이 파일만 고친다(docs/api/data.md "더미 파일 담당"). SEED_VERSION 은 data 가 올리므로 바꾼 것을 data 에 알린다.
 */
import { tone } from '@/data/seed/avatars'
import { FRIEND_ID, ROOM_ID } from '@/data/seed/ids'
import type { FriendSeed, RoomSeed } from '@/data/seed/shapes'

/** 찾으면 보라 기본 그림 친구가 나오는 번호(t046) */
export const PURPLE_FRIEND_PHONE = '01000000001'

/** 찾으면 빈 방의 상대(파랑 기본 그림)가 나오는 번호(t066). 상수 이름은 예전 그대로 둔다(테스트·문서가 이 이름을 쓴다) */
export const EMPTY_ROOM_FRIEND_PHONE = '01000000002'

export const PHONE_FRIENDS: FriendSeed[] = [
  { id: FRIEND_ID.phonePurple, name: '차은비', avatar: tone('purple'), phone: PURPLE_FRIEND_PHONE },
  { id: FRIEND_ID.empty, name: '한유진', avatar: tone('blue'), phone: EMPTY_ROOM_FRIEND_PHONE },
]

/** 대화가 없는 1:1 방. 방 이름·그림은 상대 친구의 것("한유진", 파랑). 대화가 없어 채팅 목록에 나오지 않는다 */
export const EMPTY_ROOM: RoomSeed = { id: ROOM_ID.empty, kind: 'direct', friendId: FRIEND_ID.empty, unread: 0 }
