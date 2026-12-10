/*
 * 지갑 칩의 카드 묶음(영상3 f2966, k071). 증명서·쿠폰이라 모양만 두고 편집 모드로도 바꾸지 않는다(COMMON 돈·증명서 규칙).
 * 좌표는 모두 카드 왼쪽 위 기준(u). 카드 윗변 462.5 + 150·순서, x 30..690(docs/spec/more.md 3절).
 * 그림(라이언·서류 표·노란 그림·봉투)은 영상에만 있어 같은 자리의 빈 자리로 둔다(보이는 부분의 잉크 상자).
 */
export type WalletIconKind = 'cert' | 'gov' | 'bubble' | 'channel' | 'envelope'

export type WalletArt = { left: number; top: number; width: number; height: number; round?: boolean }

export type WalletCard = {
  key: string
  title: string
  icon: WalletIconKind
  /** 제목 뒤 테두리 표(예 "2일 남음") */
  tag?: string
  /** 제목 뒤 빨간 점 */
  dot?: boolean
  /** 카드 바탕(잰 색. 가로로 색이 바뀌는 카드는 그라데이션) */
  background: string
  art: WalletArt[]
}

/** 영상3 f2966 의 공지 줄 글(서비스 안내 문구) */
export const WALLET_NOTICE = '톡사원증으로 만드는 오픈채팅방 오픈!'

export const WALLET_CARDS: WalletCard[] = [
  {
    key: 'cert',
    title: '인증서',
    icon: 'cert',
    dot: true,
    // x 40 #afecff · x 360 #a5e7f9 · x 680 #8fe5fc
    background: 'linear-gradient(to right, #afecff, #90e4fc)',
    // 라이언: 윗변 535(x 380), y 600 에서 x 263..487
    art: [{ left: 233, top: 72.5, width: 224, height: 160 }],
  },
  {
    key: 'driving',
    title: '운전경력증명서',
    icon: 'gov',
    tag: '2일 남음',
    background: '#eeedf5',
    // 서류 표: x 82..638, 윗변 721
    art: [{ left: 52, top: 108.5, width: 556, height: 160 }],
  },
  {
    key: 'school',
    title: '학교생활기록부 (초중고)',
    icon: 'gov',
    tag: '2일 남음',
    background: '#ecf3fb',
    // 서류 표 x 81..502, 사진 칸 x 519..636, 윗변 856
    art: [
      { left: 51, top: 93.5, width: 421, height: 160 },
      { left: 489, top: 93.5, width: 117, height: 160 },
    ],
  },
  {
    key: 'reservation',
    title: '예약하기',
    icon: 'bubble',
    // x 40 #fff2f1 · x 200 #fef5ee · x 680 #fcfddc
    background: 'linear-gradient(to right, #fff2f1, #fcfddc)',
    // 노란 그림: x 275..447, 윗변 1040
    art: [{ left: 245, top: 127.5, width: 172, height: 160 }],
  },
  {
    key: 'coupon',
    title: '채널 쿠폰',
    icon: 'channel',
    background: '#ffeece',
    // 노란 원: 윗변 1185, 20 아래에서 폭 120(x 300..420) → 지름 약 200, 가운데 x 360
    art: [{ left: 230, top: 122.5, width: 200, height: 200, round: true }],
  },
  {
    key: 'document',
    title: '전자문서',
    icon: 'envelope',
    background: '#eff3f9',
    // 정부 상징 원: y 1420 에서 x 313..415, x 400 에서 윗변 약 1391 → 지름 약 112, 가운데 (364, 1440).
    // 봉투 선(바탕보다 6 밝은 흰 선)은 너무 옅어 그리지 않았다(미확인)
    art: [{ left: 278, top: 171.5, width: 112, height: 112, round: true }],
  },
]
