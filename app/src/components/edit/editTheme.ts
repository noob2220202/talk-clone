import { u } from '@/lib/u'

/*
 * 편집 부품의 모양 값(u). 편집 부품은 기준 자료에 없는 우리 화면이라 잰 값이 아니라 정한 값이다(docs/EDITING.md 3절 끝).
 * 정한 원칙: 흰 시트, 카톡 노랑 주 단추, 글자는 u 단위, 손가락으로 누르기 쉽게 누르는 자리 높이 96 이상, 단순하고 한결같게.
 * 여러 편집 부품이 같은 값을 쓰도록 여기 모았다.
 */

/** 주 단추(저장·고르기) 바탕: 카톡 노랑 */
export const EDIT_YELLOW = '#FEE500'
/** 편집 표시(점선 테두리·연필 단추·알약)의 색. 흰 바탕과 노랑 바탕 어디서나 잘 보이는 파랑으로 정했다. 점선은 editable.css 에 같은 값 */
export const EDIT_ACCENT = '#2f7cf6'
/** 본문 글자색 = 앱 글자색(index.css 의 --color-ink, 클래스로는 text-ink). style 로 줄 때 쓴다 */
export const EDIT_INK = 'var(--color-ink)'
/** 지우기·삭제 글자 색 */
export const EDIT_DANGER = '#e5372a'
/** 보조 글자(필드 이름, 설명) */
export const EDIT_SUB = '#767676'
/** 입력칸 테두리 */
export const EDIT_LINE = '#d9d9d9'
/** 보조 단추·고르지 않은 칩 바탕 */
export const EDIT_GRAY_BG = '#f2f2f2'

/**
 * 편집 숫자 칸의 위 끝(정한 값). 숫자가 아주 커서 줄·배지가 깨지는 것만 막는다 — 배지를 몇부터 "999+"·"300+" 로 줄이는지는
 * 그리는 쪽(탭 틀·목록 배지)이 정한다. 탭 배지·방·게시물·광고 시트가 모두 이 값을 쓴다.
 */
export const EDIT_COUNT_MAX = 99_999

/** 누르는 자리의 최소 높이(u). 손가락 끝(약 9mm)이 화면 폭 720u 의 폰에서 대략 이만큼이다 */
export const TOUCH_MIN = 96

/**
 * 아래쪽 떠 있는 것(알약·"+")의 자리. 하단 탭(105)과 채팅방 입력줄(알약 89 + 아래 19 = 108) 가운데 큰 것 위에 띄운다.
 * 둘 다 제스처 바(--inset-bottom) 위에 있으므로 그 값을 더해서 쓴다.
 */
export const BOTTOM_BAR_H = 108
/**
 * 하단 탭 위 안내 말풍선(PromoTooltip: 높이 60.5 + 탭과 사이 10.5 = 71, 오른쪽 절반 x 354.5~)을 비켜 가는 높이.
 * 알약(가운데)과 "+"(오른쪽)가 말풍선과 겹치지 않게 늘 그 위에 둔다(말풍선이 없는 화면에서는 그만큼 더 높이 뜬다)
 */
export const TOOLTIP_CLEAR = 71
/** 말풍선 윗변과 떠 있는 것 사이 */
export const FLOAT_GAP = 14
/** 떠 있는 줄의 아래 끝(u, 제스처 바 위로부터): "+" 의 아래 끝 */
export const FLOAT_BOTTOM = BOTTOM_BAR_H + TOOLTIP_CLEAR + FLOAT_GAP
/** "+" 단추 지름 */
export const ADD_BUTTON_SIZE = 104
/** 편집 중 알약의 보이는 높이(누르는 자리는 TOUCH_MIN) */
export const PILL_H = 64

/**
 * 글자·숫자·날짜 입력칸의 모양(둥근 테두리, 글자 30).
 * scroll-mt/mb: 키보드가 올라와 시트가 줄어든 뒤 입력칸을 보이게 굴릴 때(EditSheet), 위에 붙은 머리줄(96)과
 * 아래에 붙은 단추 줄(약 136 + 제스처 바) 밑으로 숨지 않게 띄울 거리
 */
export const INPUT_CLASS = 'block w-full min-w-0 scroll-mt-120 scroll-mb-200 r-16 bw-2 bg-white px-24 fs-30 leading-44 text-ink outline-none'
/** 입력칸 테두리 색과 높이(INPUT_CLASS 와 함께 style 로 준다: 이 색을 가리키는 클래스 이름이 없다) */
export const INPUT_STYLE = { borderColor: EDIT_LINE, minHeight: u(TOUCH_MIN) } as const

/**
 * 편집 시트를 끝까지 펼쳐 여는 "반쯤 높이"(u). BottomSheet 는 반쯤 위치를 max(0, 시트 높이 − 반쯤 높이)로 잡으므로
 * 어떤 화면보다 큰 값을 주면 반쯤 위치가 0(끝까지 펼침)이 된다. 편집 시트는 입력칸이 많아 처음부터 끝까지 펼친다.
 */
export const FULL_SHEET = 100_000
/** 키보드가 다 올라와 화면 틀이 줄어들기를 기다리는 시간(ms). 그 뒤 고르던 입력칸을 보이게 굴린다(맞춤값) */
export const KEYBOARD_SETTLE_MS = 350
