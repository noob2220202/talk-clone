/**
 * [담당: chats] 채팅 탭 목록의 방과 1:1 상대 친구(docs/spec/chats.md 2.4절·4절).
 *
 * 목록의 줄 구성은 기준과 같게 했다(종류·순서·시각 표기·안 읽은 수·미리보기 줄 수).
 *  - 위 8줄: chats.jpg (2026-12-09 19:08 의 상태)
 *  - 그 아래 18줄: video1 t074~t078 (영상은 6:57 의 상태라 맨 위 방의 안 읽은 수만 다르다. 아래 VIDEO_UNREAD)
 *  - 목록 사이의 광고 줄(video1 t076)은 채팅 화면의 고정 내용이다. 여기 없다.
 *  - 그 뒤 extra 10개: 기준 화면 밖. 하단 탭 배지 124 에서 보이는 줄의 합(53)을 뺀 71 을 채우려고 둔 방이다.
 * 사람·모임의 이름과 문장은 새로 지었다(명세 4절). 회사·채널 이름과 광고 문구는 화면에 보이는 그대로다(COMMON 1.2절).
 * 회사 문구 중 화면에 안 보이는 뒷부분(줄임표 뒤)은 지어 넣은 것이다.
 * 개인정보 점검으로 명세 4절의 더미와 다르게 둔 것: 팀채팅 두 방의 이름과 team-2 미리보기(기준 모임의 성격이 비치지 않게),
 * iwinv 의 금액(기준 값과 같았다).
 * 2차 점검(verify-chats)에서 기준 문장의 짜임·말투를 따라 쓴 것을 새로 지었다: direct-b·team-1·direct-c·teacher-b 미리보기,
 * store-sale 이름·미리보기, team-2 이름의 "&". 줄 수와 이름 짜임(store-sale 이름 = 한글 12 + 빈칸 5 + 그림 문자 1)은 그대로다.
 * 2차 개인정보 재점검(2026-12-10, data)에서 기준 이름의 짜임(기호 배열·호칭)을 따르던 이름을 다시 지었다:
 * group-club·team-1 의 이름, 1:1 상대 directA·teacherA·teacherB 의 이름. 이름 칸은 검사에서 가려져 있어 가림 칸 안에 드는 길이만 지켰다.
 * 채널 그림은 채팅 화면이 스크린샷에서 잘라 둔 로고(/assets/chats/logo-*.png: 선물하기·KFC·지갑 — chats.jpg)다. 사진이던 자리는 기본 그림으로 바꿨다(명세 2.4 "기본(사진 자리)").
 * 영상(video1 t076·t078)에서만 본 채널 로고 11개(버거킹~iwinv)는 흐린 그림을 쓰지 않으려고 자리 표시(photo, 옅은 색 면)로 두었다(2026-12-11,
 * 사용자 지시 "에셋 흐리면 절대 안 돼"). 편집 모드의 방 시트 "사진" 칸에서 바꿀 수 있다. 스크린샷이 오면 그 로고를 잘라 logo() 로 되돌린다.
 *
 * 미리보기 줄 수(줄마다 적은 것): "1줄" / "1줄+…"(둘째 줄이 비고 뒤에 글이 더 있음) / "2줄"(셋째 줄 이상이면 둘째 줄 끝에 말줄임).
 * 줄을 바꾸는 자리는 기준 화면에서 줄이 바뀐 자리에 \n 으로 적었다.
 * 고치는 법: 이 파일만 고친다(docs/api/data.md "더미 파일 담당"). SEED_VERSION 은 data 가 올리므로 바꾼 것을 data 에 알린다.
 */
import type { AvatarSpec } from '@/data/avatar'
import { group, photo, tone } from '@/data/seed/avatars'
import { FRIEND_ID, ROOM_ID } from '@/data/seed/ids'
import type { FriendSeed, RoomSeed } from '@/data/seed/shapes'
import { when } from '@/data/seed/when'

/** 채팅 화면이 잘라 둔 채널 로고(docs/spec/chats.md 5.1) */
function logo(name: string): AvatarSpec {
  return { kind: 'image', src: `/assets/chats/logo-${name}.png` }
}

/**
 * 1:1 방의 상대. 방 이름·그림은 이 친구의 것을 쓴다.
 * directA·teacherA·teacherB 의 이름은 2차 개인정보 재점검(2026-12-10)에서 다시 지었다: 앞선 값이 기준 이름의 기호 배열·호칭을 따랐다.
 * 새 이름은 그 배열·호칭을 쓰지 않는다. id(teacher…)는 기준 줄 자리를 가리키는 이름표라 그대로 둔다.
 * 이 친구들도 친구 목록에 들어가므로 목록 맨 위 9줄·'ㅇ' 칸 맨 위 12줄(seed/friends.ts) 사이에 오지 않는 이름이어야 한다(테스트가 확인).
 */
export const CHAT_FRIENDS: FriendSeed[] = [
  { id: FRIEND_ID.general, name: '하늘', avatar: tone('blue') },
  { id: FRIEND_ID.directA, name: '윤재민', avatar: tone('mint') },
  { id: FRIEND_ID.directB, name: '박세아', avatar: tone('mint') },
  { id: FRIEND_ID.directC, name: '이수진', avatar: tone('blue') },
  { id: FRIEND_ID.directD, name: '최유나', avatar: tone('mint') },
  { id: FRIEND_ID.teacherA, name: '민서 엄마', avatar: tone('purple') },
  { id: FRIEND_ID.teacherB, name: '피아노 학원', avatar: tone('mint') },
]

/** 영상(video1·video2, 6:57)의 상태로 심을 때 바뀌는 안 읽은 수. 맨 위 방을 읽기 전(배지 128) */
export const VIDEO_UNREAD: Record<string, number> = { [ROOM_ID.top]: 4 }

export const ROOMS: RoomSeed[] = [
  // ── chats.jpg ──────────────────────────────────────────────
  // 1번 줄: 기준은 알림톡 방이지만 알림톡은 만들지 않는다. 같은 꼴(1줄+…, 오후 2:03, 0 / 영상 4)의 일반 더미 방
  {
    id: ROOM_ID.top, kind: 'channel', title: '새봄도서관', avatar: photo(160), unread: 0,
    last: { at: when(0, '14:03'), text: '[새봄도서관] 예약 도서 대출 안내\n\n예약하신 도서가 도착했습니다.' }, // 오후 2:03 · 1줄+…
  },
  {
    id: 'direct-a', kind: 'direct', friendId: FRIEND_ID.directA, unread: 2,
    last: { at: when(0, '08:43'), text: '내일 저녁 7시에 밥 먹을래?' }, // 오전 8:43 · 1줄
  },
  {
    id: 'gift', kind: 'channel', title: '카카오톡 선물하기', avatar: logo('gift'), unread: 6,
    last: { at: when(0, '08:42'), text: '(광고)멜리멜로 세정티슈 180매 2+1개입' }, // 오전 8:42 · 1줄
  },
  {
    id: 'kfc', kind: 'channel', title: 'KFC', avatar: logo('kfc'), unread: 3,
    last: { at: when(0, '08:00'), text: '(광고)드디어 친구가 됐네요🙌\n앞으로 맛있는 소식만 골라 전할게요!\n채널 소식을 가장 먼저 받아 보세요.' }, // 2줄
  },
  // 어제 · 0 · 이모티콘 미리보기 (대화는 seed/room.ts)
  { id: ROOM_ID.general, kind: 'direct', friendId: FRIEND_ID.general, unread: 0 },
  {
    id: 'wallet', kind: 'channel', title: '카카오톡 지갑', avatar: logo('wallet'), unread: 0,
    last: { at: when(1, '20:30'), text: '인증이 완료되었습니다.' }, // 어제 · 1줄
  },
  {
    // 이름: 2차 개인정보 재점검(2026-12-10)에서 다시 지었다(앞선 값이 기준 모임 이름의 짜임을 따랐다).
    // 제목 + 멤버 수가 검사의 가림 칸(chats.json "7번 줄 제목+멤버 수", x 140..460) 안에 들 것. 잰 값: 잉크 x 144..416(chats-top 캡처, 2026-12-10).
    id: 'group-club', kind: 'group', title: '주말 보드게임 모임', memberCount: 24,
    avatar: group(tone('mint'), tone('blue'), tone('mint'), tone('blue')), unread: 4,
    last: {
      at: when(1, '19:10'), text: '모임 장소가 카페로 바뀌었어요.\n\n자세한 위치는 공지에 올려 둘게요.', // 어제 · 1줄+…
      from: { name: '송다인', avatar: tone('blue') },
    },
  },
  {
    id: 'direct-b', kind: 'direct', friendId: FRIEND_ID.directB, unread: 0,
    last: { at: when(2, '22:10'), text: '오' }, // 12월 7일 · 1줄(1자)
  },
  // ── video1 t074~t078 ───────────────────────────────────────
  {
    // 이름: 2차 개인정보 재점검(2026-12-10)에서 다시 지었다(앞선 값이 기준 모임 이름의 짜임을 따랐다).
    // 제목 + 멤버 수 + 알림 끔이 검사의 가림 칸(chats.json "팀채팅 방 제목+멤버 수+알림 끔", x 182..462) 안에 들 것. 잰 값: 잉크 x 184..428(chats-unread 캡처, 2026-12-10).
    id: 'team-1', kind: 'team', title: '배드민턴 번개', memberCount: 15, muted: true,
    avatar: group(tone('mint'), tone('purple'), tone('purple'), tone('blue')), unread: 7,
    last: { at: when(2, '20:05'), text: '굿', from: { name: '이도윤', avatar: tone('purple') } }, // 12월 7일 · 1줄(1자)
  },
  {
    id: 'direct-c', kind: 'direct', friendId: FRIEND_ID.directC, unread: 0,
    last: { at: when(2, '18:30'), text: '사진 잘 받았어!' },
  },
  {
    id: 'direct-d', kind: 'direct', friendId: FRIEND_ID.directD, unread: 0,
    last: { at: when(2, '16:45'), text: '고마워' },
  },
  {
    id: 'burgerking', kind: 'channel', title: '버거킹', avatar: photo(20), unread: 6,
    last: { at: when(2, '11:00'), text: '(광고)연말 모임 다음날엔 해장와퍼!' }, // 1줄
  },
  {
    id: 'baemin-gift', kind: 'channel', title: '배달의민족 선물하기', avatar: photo(175), unread: 1,
    last: {
      at: when(3, '19:00'), // 12월 6일 · 2줄
      text: '지수님께 보낼 선물을 구매 완료했어요.\n받는 분이 등록할 수 있도록 선물 링크를\n보내 드렸어요. 기한 안에 꼭 등록해 주세요.',
    },
  },
  {
    id: 'kakaopay', kind: 'channel', title: '카카오페이', avatar: photo(50), unread: 2,
    last: { at: when(3, '10:00'), text: '6일 후, 매장 결제 리워드가 소멸될\n예정이에요.\n소멸 전에 결제할 때 사용해 보세요.' }, // 2줄
  },
  {
    id: 'orzo', kind: 'channel', title: '오르조', avatar: photo(265), unread: 1,
    last: { at: when(5, '20:00'), text: '(광고)오르조 연말 특별 할인 진행 중! 🎄\n\n지금 바로 확인해 보세요.' }, // 12월 4일 · 1줄+…
  },
  {
    id: 'kakaobank', kind: 'channel', title: '카카오뱅크', avatar: photo(45), unread: 4,
    last: { at: when(5, '18:00'), text: '(광고)이제 편의점에서도 Apple Pay\n\n자세한 내용을 확인해 보세요.' }, // 1줄+…
  },
  {
    id: 'moneytree', kind: 'channel', title: '머니트리', avatar: photo(120), unread: 1,
    last: { at: when(5, '15:00'), text: '[머니트리] 개인정보 이용·제공 내역 안내\n\n자세한 내용은 앱에서 확인하세요.' }, // 1줄+…
  },
  {
    // 셋째 줄의 "남"은 통합 검색 "남"의 채팅방 결과·메시지 결과에 쓰인다(seed/search.ts, 테스트가 확인)
    id: 'hanamoney', kind: 'channel', title: '하나머니', avatar: photo(160), unread: 3,
    last: { at: when(5, '12:00'), text: '김*수님의 소중한 하나머니가 잠자고\n있어요. (12월 03일 기준)\n남은 포인트를 확인해 보세요.' }, // 2줄
  },
  {
    id: 'teacher-a', kind: 'direct', friendId: FRIEND_ID.teacherA, unread: 0, // 기준 t077·t078 에 배지 없음(chats 요청 5)
    last: { at: when(5, '09:00'), text: '내일 준비물 다시 알려주세요' }, // 1줄
  },
  {
    // 이름 끝 그림 문자: 🛍(U+1F6CD)는 기본이 흑백 글자로 그려져서 \uFE0F 를 붙여 색 그림 문자로 그리게 한다
    id: 'store-sale', kind: 'channel', title: '오늘의 추천 상품 한 번 보세요🛍\uFE0F', avatar: tone('blue'), unread: 0,
    last: { at: when(6, '17:00'), text: '이번 주 새 상품 안내드려요\n편하실 때 둘러보세요' }, // 12월 3일 · 2줄
  },
  {
    id: 'unipass', kind: 'channel', title: '관세청유니패스', avatar: photo(210), unread: 1,
    last: { at: when(6, '10:00'), text: '개인통관고유부호 갱신 안내\n\n자세한 내용은 누리집에서 확인하세요.' }, // 1줄+…
  },
  {
    id: 'teacher-b', kind: 'direct', friendId: FRIEND_ID.teacherB, unread: 1,
    last: { at: when(7, '21:00'), text: '고생 많으셨어요!' }, // 12월 2일 · 1줄
  },
  {
    id: 'meritz', kind: 'channel', title: '메리츠화재안내', avatar: photo(0), unread: 1,
    last: {
      at: when(7, '18:00'), // 2줄
      text: '[메리츠화재] 본 문자는 메리츠화재에서\n제공해드리는 계약안내 서비스입니다\n계약 내용은 앱에서 확인해 주세요.',
    },
  },
  {
    id: 'smokylab', kind: 'channel', title: '스모키랩', avatar: photo(300), unread: 1,
    last: { at: when(7, '15:00'), text: '[스모키랩]\n\n이번 주 새 소식을 전해 드려요.' }, // 1줄+…
  },
  {
    id: 'team-2', kind: 'team', title: '주말 아침 풋살 축구 동호회 연락방', memberCount: 18,
    avatar: group(tone('mint'), tone('purple'), tone('purple'), tone('blue')), unread: 4,
    last: { at: when(7, '12:00'), text: '구장 예약했어요', from: { name: '박하린', avatar: tone('blue') } }, // 1줄
  },
  {
    id: 'iwinv', kind: 'channel', title: 'iwinv', avatar: photo(230), unread: 4,
    last: { at: when(7, '09:00'), text: '[홍길동님] 2026년 12월 서버 이용료\n3,300원이 결제되었습니다.\n이용해 주셔서 감사합니다.' }, // 2줄
  },
  // ── 기준 화면 밖: 안 읽은 수 합 124 를 맞추는 방(12+9+8+7+7+6+6+5+6+6 = 72) ──
  {
    id: 'extra-1', kind: 'channel', title: '동네 반찬가게', avatar: photo(80), unread: 12,
    last: { at: when(10, '18:00'), text: '오늘의 반찬이 나왔어요.' },
  },
  {
    id: 'extra-2', kind: 'group', title: '우리반 학부모', memberCount: 21,
    avatar: group(tone('mint'), photo(300), tone('blue'), tone('purple')), unread: 9,
    last: { at: when(12, '21:30'), text: '내일 체험학습 준비물 공유드려요.', from: { name: '정미경', avatar: tone('mint') } },
  },
  {
    id: 'extra-3', kind: 'channel', title: '헬스장 PT', avatar: photo(130), unread: 8,
    last: { at: when(13, '07:30'), text: '이번 주 수업 일정 안내드립니다.' },
  },
  {
    id: 'extra-4', kind: 'group', title: '사진 동호회', memberCount: 9,
    avatar: group(photo(60), tone('blue'), tone('mint')), unread: 7,
    last: { at: when(15, '22:00'), text: '이번 출사 사진 올렸어요!', from: { name: '오지환', avatar: tone('blue') } },
  },
  {
    id: 'extra-5', kind: 'channel', title: '책방 소식', avatar: photo(35), unread: 7,
    last: { at: when(17, '11:00'), text: '이달의 새 책을 소개합니다.' },
  },
  {
    id: 'extra-6', kind: 'group', title: '등산 모임', memberCount: 12,
    avatar: group(tone('purple'), tone('blue'), photo(110), tone('mint')), unread: 6,
    last: { at: when(19, '20:15'), text: '다음 산행은 토요일 아침입니다.', from: { name: '한상우', avatar: tone('purple') } },
  },
  {
    id: 'extra-7', kind: 'channel', title: '중고거래 알림', avatar: photo(260), unread: 6,
    last: { at: when(21, '14:00'), text: '관심 상품의 가격이 내려갔어요.' },
  },
  {
    id: 'extra-8', kind: 'group', title: '여행 준비방', memberCount: 4,
    avatar: group(tone('mint'), tone('blue'), photo(330), tone('purple')), unread: 5,
    last: { at: when(24, '23:00'), text: '숙소 예약 끝났어요!', from: { name: '서지우', avatar: tone('mint') } },
  },
  {
    id: 'extra-9', kind: 'channel', title: '꽃집 플로라', avatar: photo(320), unread: 6,
    last: { at: when(27, '10:30'), text: '겨울 꽃다발 예약을 받습니다.' },
  },
  {
    id: 'extra-10', kind: 'channel', title: '동물병원 안내', avatar: photo(140), unread: 6,
    last: { at: when(30, '16:00'), text: '예방접종 날짜가 다가왔어요.' },
  },
]
