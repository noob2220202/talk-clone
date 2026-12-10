/*
 * 통합 검색 화면에 "내용으로" 그리는 것: 첫 화면의 광고·이모티콘 스타일, 결과의 프로필·채널·예약·쇼핑.
 * JSX 에 직접 쓰지 않고 형이 있는 자료로 모았다(ARCHITECTURE 10.1).
 * 사람이 만든 내용 — 최근 검색어, 결과의 채팅방·친구·메시지 — 은 여기가 아니라 데이터 층에서 읽는다
 * (useRecentSearches, useSearch). 메뉴 이름·버튼 글자·안내 문구 같은 앱 자체의 글자는 화면 코드에 그대로 둔다.
 *
 * 여기 값은 **기본값**이다(docs/EDITING.md 1절 "화면 내용"). 편집 모드에서 바꾼 값은 저장소 content 표에 아래 키로 들어가고,
 * 화면은 useContent(키, 기본값)로 읽는다 — 바꾼 값이 없으면 이 값 그대로라 평소 화면이 기준과 같다(docs/api/search.md "편집 모드").
 * 저장소에서 읽은 값은 contentGuards.ts 로 그릴 수 있는 꼴로 맞춘다(칸이 빠진 옛 백업 등).
 *
 * 기업·상점·상품 이름, 광고 문구, 가격, 채널 친구 수는 기준 화면에 보이는 그대로다(개인정보가 아니다, COMMON 1.2).
 * 사람(프로필)의 이름·상태 메시지·태그와 주소는 새로 지은 더미다(명세 4절).
 */
import type { AvatarSpec } from '@/data/avatar'
import { DEFAULT_FACE } from '@/screens/search/metrics'

/** 화면 내용 키: 첫 화면 광고 카드(값 = SearchAd | null, null 이면 카드 없음) */
export const SEARCH_AD_KEY = 'search.ad'
/** 화면 내용 키: 첫 화면 맨 아래 광고 카드(젝시믹스 자리. 값 = SearchAd | null, null 이면 카드 없음) */
export const SEARCH_BOTTOM_AD_KEY = 'search.bottomAd'
/** 화면 내용 키: 첫 화면 "추천 이모티콘 스타일"(값 = EmoticonStyle[], 빈 배열이면 카드 없음) */
export const EMOTICON_STYLES_KEY = 'search.emoticonStyles'
/** 화면 내용 키: 검색어별 고정 결과 — 프로필·채널·예약·쇼핑 카드(값 = FixedResults[]) */
export const FIXED_RESULTS_KEY = 'search.fixedResults'

/**
 * 첫 화면 광고 카드: 카드 전체가 그림 한 장(오른쪽 위 "AD" 표시 포함).
 * width·height: 그림을 깔 크기(u). 기준에서 잘라 온 그림은 카드 왼쪽 위에 제 크기로 깐다(InitialView AdCard).
 * 없으면(편집에서 고른 사진) 카드를 꽉 채워 자른다(사진의 비율은 제각각이라).
 * 광고는 들어올 때마다 바뀐다(video1 t089 영화 예고편, video3 k002 보험 정산, screenshots3 #06 드립백). 기본은 스크린샷이 있는 #06.
 */
export type SearchAd = { src: string; label: string; width?: number; height?: number }

/** null 이면 광고 카드를 그리지 않는다. screenshots3 #06 카드 24,373,672,185 를 통째로 */
export const SEARCH_AD: SearchAd | null = {
  src: '/assets/search/ad-card-dripbag.png',
  label: '광고: 갓 볶은 스페셜티 드립백이 이 가격?',
  width: 672,
  height: 185,
}

/**
 * 맨 아래 광고 카드(screenshots3 #06·#07, video3 k004): 로고·"젝시믹스"·AD·상품 그림·"매일 입을 겨울 슬랙스"·"구매하기 >" 가 모두 든
 * 카드 한 장(#06 24,978,672,422). 버튼만 따로 누른 장면이 없어 카드 전체가 그림이다.
 */
export const SEARCH_BOTTOM_AD: SearchAd | null = {
  src: '/assets/search/ad-card-xexymix.png',
  label: '광고: 젝시믹스 매일 입을 겨울 슬랙스',
  width: 672,
  height: 422,
}

/** 추천 이모티콘 스타일의 칸 하나 */
export type EmoticonStyle = {
  key: string
  label: string
  image: string
  /** 그림의 폭(u). 없으면 칸 폭 전체. 기준에서 일부만 보인 칸은 보인 만큼만 잘라 왔다 */
  imageWidth?: number
}

/**
 * 첫 화면 "추천 이모티콘 스타일"(t089 · screenshots3 #06 같은 네 칸). 빈 배열이면 카드를 그리지 않는다.
 * 그림은 #06 의 칸(169 x 168, x 54 / 238 / 422 / 606, y 673)을 칸 바탕·모서리째 잘라 왔다(옛 그림은 영상에서 잘라 흐렸다).
 */
export const EMOTICON_STYLES: EmoticonStyle[] = [
  { key: 'new', label: '신규 이모티콘', image: '/assets/search/emoticon-style-new.png' },
  { key: 'popular', label: '인기 이모티콘', image: '/assets/search/emoticon-style-popular.png' },
  { key: 'mini', label: '미니 이모티콘', image: '/assets/search/emoticon-style-mini.png' },
  // 기준에서 카드 오른쪽 끝(696)에 잘려 왼쪽 90 만 보였다 → 그림도 그만큼만 있다(나머지는 카드 밖이라 보이지 않는다)
  { key: 'md', label: 'MD추천 이모티콘', image: '/assets/search/emoticon-style-md-partial.png', imageWidth: 90 },
]

/** 프로필 결과 한 줄(친구가 아닌 사람). 이름·상태·태그는 사람이 만든 내용이라 모두 더미다 */
export type ProfileResult = {
  id: string
  name: string
  statusMessage?: string
  /** 이름 아래 회색 알약들 */
  tags: string[]
  avatar: AvatarSpec
}

/** 채널 결과 한 줄 */
export type ChannelResult = {
  id: string
  name: string
  logo: AvatarSpec
  /** 이름 뒤 파란 인증 표시 */
  verified: boolean
  /** "친구 9.2만" 의 숫자 부분. 기준에 보이는 글자 그대로 */
  friendsLabel: string
  /** 친구 수 뒤 "상담" */
  consult: boolean
  /** 셋째 줄 주소(있는 채널만) */
  address?: string
  /** 줄 아래 쿠폰 띠의 글자(있는 채널만) */
  coupon?: string
}

/** 예약 결과 한 줄 */
export type ReserveResult = {
  id: string
  name: string
  /** 가게 이름 아래 분류(있는 곳만) */
  category?: string
  /** 할인율 "40%"(있는 곳만, 주황) */
  discount?: string
  price: string
  address: string
  /** 영업시간(있는 곳만) */
  hours?: string
  /** 맨 아래 회색 알약(있는 곳만) */
  tag?: string
  /** 왼쪽 사진 주소. 없으면 같은 크기의 회색 자리표시 */
  photo?: string
}

/** 쇼핑 결과 하나 */
export type ShopResult = {
  id: string
  name: string
  price: string
  /** 배송 표시(트럭 아이콘 뒤 글자) */
  shipping?: string
  seller: string
  /** 판매처 뒤 구분선 다음 글자("톡딜") */
  sellerLabel?: string
  /** 왼쪽 사진 주소. 없으면 같은 크기의 회색 자리표시 */
  photo?: string
  /** 사진의 높이(u). 기준에서 화면 아래 끝에 잘려 위 165 만 보였다 */
  photoHeight: number
}

/**
 * 검색어 하나에 대한 고정 결과. 기준 앱은 서버가 돌려준 결과를 보여 준다. 이 앱에는 서버가 없으므로
 * 기준 화면에서 본 결과를 검색어와 함께 적어 두고, 입력한 검색어(앞뒤 빈칸 무시)가 같을 때만 보여 준다.
 * more: 기준 화면에서 그 카드에 "더보기" 바닥줄이 있었는지(서버에 결과가 더 있다는 뜻 — 그 뒤 항목은 보지 못했다).
 */
export type FixedResults = {
  query: string
  profiles: { items: ProfileResult[]; more: boolean }
  /** business 뒤에 "비즈니스 채널 전체 >" 줄이 온다(t096: 남유네·남도장터 다음) */
  channels: { business: ChannelResult[]; others: ChannelResult[]; more: boolean }
  reserve: { items: ReserveResult[]; more: boolean }
  shop: { items: ShopResult[]; more: boolean }
}

/** 더미 주소(지역명은 개인정보라 일반 지명으로, 명세 4절) */
const DUMMY_ADDRESS = '서울 중구 남대문로'

/**
 * 영상에만 있는 채널 로고 자리(같은 84 x 84 · Avatar 모양의 중립 색 면). 예약·쇼핑 사진도 같은 까닭으로 photo 를 비워 회색 자리다
 * (ResultPhoto). 영상 프레임에서 자른 그림은 흐려 쓰지 않는다 — 스크린샷이 생기면 거기서 잘라 넣는다(편집 모드에서도 바꿀 수 있다).
 */
const VIDEO_ONLY_LOGO: AvatarSpec = { kind: 'placeholder', hue: 210 }

export const FIXED_RESULTS: FixedResults[] = [
  {
    // video1 t090~t099 에서 입력한 검색어(명세 머리말: 사람·장소를 가리키지 않는 한 글자라 그대로 쓴다)
    query: '남',
    profiles: {
      // t093·t094. 0·3번은 사진이던 자리라 기본 그림으로, 1·2번은 원래 기본 그림.
      // 이름·상태·태그는 새로 지었다. 2차 개인정보 재점검(2026-12-10, data)에서 기준의 짜임(이름의 기호 배열·꼴,
      // 태그와 상태 메시지의 갈래)을 따르던 값을 다시 지었다.
      // 지킨 것: 프로필 4개, 줄마다 검색어 태그 '남', 상태 메시지가 있는 줄(0·3번 — 줄 높이가 달라진다). 글자는 검사에서 가려져 있다.
      items: [
        { id: 'profile-0', name: 'dodo7', statusMessage: '좋은 하루', tags: ['남', '여행'], avatar: DEFAULT_FACE },
        { id: 'profile-1', name: '빵순이', tags: ['남', '자전거'], avatar: DEFAULT_FACE },
        { id: 'profile-2', name: '박지훈', tags: ['남', '캠핑'], avatar: DEFAULT_FACE },
        {
          id: 'profile-3',
          name: '남산 국숫집',
          statusMessage: '비 오는 날엔 역시 국수지',
          tags: ['남', '산책'],
          avatar: DEFAULT_FACE,
        },
      ],
      more: true,
    },
    channels: {
      // t096·t097
      business: [
        {
          id: 'channel-namyune',
          name: '남유네',
          // 채널 로고는 영상(t096·t097)에만 있어 잘라 쓰지 않는다(흐린 그림 금지) → 같은 크기·모양의 자리표시. 편집에서 로고를 넣는다
          logo: VIDEO_ONLY_LOGO,
          verified: true,
          friendsLabel: '9.2만',
          consult: true,
          coupon: '10,000원 할인 쿠폰',
        },
        {
          id: 'channel-namdojangteo',
          name: '남도장터',
          logo: VIDEO_ONLY_LOGO,
          verified: true,
          friendsLabel: '10.1만',
          consult: false,
        },
      ],
      others: [
        {
          id: 'channel-marriage',
          name: '남북사랑결혼정보회사',
          // 로고에 사람 사진이 들어 있어 잘라 오지 않았다 → 자리표시
          logo: VIDEO_ONLY_LOGO,
          verified: true,
          friendsLabel: '7.8만',
          consult: true,
          address: DUMMY_ADDRESS,
        },
        {
          id: 'channel-namyangmall',
          name: '남양몰',
          logo: VIDEO_ONLY_LOGO,
          verified: true,
          friendsLabel: '5.2만',
          consult: false,
        },
        {
          id: 'channel-french-cafe',
          name: '남양 프렌치카페',
          logo: VIDEO_ONLY_LOGO,
          verified: false,
          friendsLabel: '15.9만',
          consult: false,
        },
      ],
      more: true,
    },
    reserve: {
      // t097~t099. 사진은 영상에만 있어 모두 회색 자리(VIDEO_ONLY_LOGO 설명)
      items: [
        {
          id: 'reserve-0',
          name: '고든 한남본점',
          category: '필라테스&자이로토닉',
          price: '78,000원~',
          address: DUMMY_ADDRESS,
          hours: '10:00~21:00',
          // 가게 사진에 사람(옆얼굴과 몸 전체)이 찍혀 있어 잘라 오지 않았다 → 자리표시(개인정보 점검 2026-12-10)
        },
        {
          id: 'reserve-1',
          name: '티보 에렘: 어느 마법 같은 하루',
          category: '그라운드시소 한남 신규 전시',
          discount: '40%',
          price: '12,000원~',
          address: DUMMY_ADDRESS,
          hours: '10:00~19:00',
          tag: '주차가능',
        },
        {
          id: 'reserve-2',
          name: '스미스앤월렌스키',
          price: '20,000원~',
          address: DUMMY_ADDRESS,
          tag: '쿠폰',
        },
        {
          id: 'reserve-3',
          name: '파리크라상 한남점',
          discount: '15%',
          price: '44,200원~',
          address: DUMMY_ADDRESS,
          hours: '07:00~23:00',
          tag: '쿠폰',
        },
      ],
      more: true,
    },
    shop: {
      // t098·t099. 둘째 상품과 바닥줄은 영상에 나오지 않았다(more 는 모름 → 그리지 않음). 사진은 영상에만 있어 회색 자리
      items: [
        {
          id: 'shop-0',
          name: '들기름 광천 도시락김 72봉. 고품질 남서해 원초',
          price: '25,900원',
          shipping: '무료',
          seller: '해달음광천김',
          sellerLabel: '톡딜',
          photoHeight: 165,
        },
      ],
      more: false,
    },
  },
]

/** 입력한 검색어(앞뒤 빈칸 무시)에 맞는 고정 결과. 없으면 undefined. list 는 지금 쓰는 목록(바꾼 값 또는 FIXED_RESULTS) */
export function fixedResultsFor(list: readonly FixedResults[], query: string): FixedResults | undefined {
  const q = query.trim()
  return q ? list.find((r) => r.query === q) : undefined
}
