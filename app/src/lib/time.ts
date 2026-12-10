/**
 * 시각 표기 함수. 기준 화면에서 실제로 본 표기 종류만 만든다.
 *
 * 본 표기(근거):
 *  - 오늘          "오후 2:03", "오전 8:43"      chats.jpg 채팅 목록
 *  - 어제          "어제"                        chats.jpg
 *  - 올해의 그 전  "12월 7일", "8월 6일"          chats.jpg, video1 t074~t078(채팅), t112~t115(오픈채팅 목록)
 *  - 작년 이전     "2025.12.15", "2025.07.10"    video1 t115, t124(오픈채팅 목록)
 *      → 2025.12.15 는 캡처일(2026-12-09)로부터 1년이 안 됐는데도 연도 표기다. 그래서 경계는 "12개월"이 아니라 "달력의 해"다.
 *  - 말풍선 옆     "오후 9:57", "오전 11:22"     video2 t006~t032, video1 t121
 *  - 날짜 칩       "2026. 12. 08. 화"            video2 t010, t022 (스크롤할 때 뜨는 칩)
 *  - 날짜 구분줄   "2026년 7월 15일 수요일"       video1 t121 (오픈채팅방 맨 위)
 *  - 소식 게시물   "3일 전", "11월 27일"          video1 t006, t022·t023 (formatPostTime)
 *
 * 모든 계산은 기기(브라우저)의 현지 시각으로 한다. 캡처 도구는 Asia/Seoul 로 띄운다.
 * '지금'(now 인자)을 주지 않으면 앱의 시계(@/lib/clock 의 now())를 쓴다 — 편집 모드에서 시계를 바꾸면 "어제"·"오후 2:03" 도 따라간다.
 * 화면은 useNow() 로 받은 값을 넘기면 시계가 바뀔 때·시간이 흐를 때 다시 그려진다.
 */
import { now as clockNow } from '@/lib/clock'

const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토']

function pad2(n: number): string {
  return String(n).padStart(2, '0')
}

/** 그날 0시(현지 시각)의 타임스탬프 */
export function startOfDay(ts: number): number {
  const d = new Date(ts)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/** ts 가 now 보다 달력으로 며칠 전인지(같은 날 0, 어제 1). 미래면 음수. */
export function daysBefore(ts: number, now: number): number {
  // 하루 길이가 24시간이 아닌 날(서머타임)이 있어도 맞도록 반올림한다.
  return Math.round((startOfDay(now) - startOfDay(ts)) / 86_400_000)
}

/**
 * "오전 8:43" / "오후 9:57". 시는 앞에 0을 붙이지 않고, 분은 두 자리.
 * 정오·자정을 "12" 로 쓸지 "0" 으로 쓸지는 기준에서 보지 못했다(미확인). 여기서는 12 로 쓴다.
 */
export function formatClock(ts: number): string {
  const d = new Date(ts)
  const h = d.getHours()
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h < 12 ? '오전' : '오후'} ${h12}:${pad2(d.getMinutes())}`
}

/** 채팅 목록·검색 결과의 오른쪽 시각 */
export function formatListTime(ts: number, now: number = clockNow()): string {
  const days = daysBefore(ts, now)
  // 미래 시각(기기 시계가 바뀐 경우 등)은 기준에 없다. 오늘처럼 시각만 보여 준다.
  if (days <= 0) return formatClock(ts)
  if (days === 1) return '어제'
  const d = new Date(ts)
  if (d.getFullYear() === new Date(now).getFullYear()) return `${d.getMonth() + 1}월 ${d.getDate()}일`
  return `${d.getFullYear()}.${pad2(d.getMonth() + 1)}.${pad2(d.getDate())}`
}

/** 소식 게시물에서 "N일 전"으로 쓰는 가장 큰 N(정한 값, formatPostTime) */
const POST_RELATIVE_DAYS_MAX = 6

/**
 * 소식 게시물 머리의 시각. 기준에서 본 것: 3일 전 글 "3일 전"(t006), 12일·15일 전 글 "11월 27일"·"11월 24일"(t022·t023).
 * 상대 표기가 며칠까지인지(4~11일 사이), 오늘 올린 글을 어떻게 쓰는지는 보지 못했다(미확인 — docs/spec/feed.md 7절). 아래 경계는 정한 값이다
 * (소식 화면이 먼저 정해 쓰던 값을 이리로 옮겼다. 정한 값의 기록은 docs/api/data.md 7절):
 *  - 오늘(또는 미래)  → 채팅 목록과 같은 시각 "오후 2:03"
 *  - 1일 ~ 6일 전     → "N일 전"
 *  - 7일 이상 전      → 채팅 목록과 같은 날짜 "11월 27일" / 작년 이전 "2025.12.15"
 */
export function formatPostTime(ts: number, now: number = clockNow()): string {
  const days = daysBefore(ts, now)
  if (days <= 0) return formatClock(ts)
  if (days <= POST_RELATIVE_DAYS_MAX) return `${days}일 전`
  return formatListTime(ts, now)
}

/** 채팅방에서 스크롤할 때 뜨는 날짜 칩: "2026. 12. 08. 화" */
export function formatDateChip(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}. ${pad2(d.getMonth() + 1)}. ${pad2(d.getDate())}. ${WEEKDAYS[d.getDay()]}`
}

/** 채팅방 안의 날짜 구분줄: "2026년 7월 15일 수요일" */
export function formatDateDivider(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEKDAYS[d.getDay()]}요일`
}

/** 두 시각이 같은 날(현지 시각)인가 */
export function isSameDay(a: number, b: number): boolean {
  return startOfDay(a) === startOfDay(b)
}

/** 'MM-DD'. 해와 상관없는 날짜(생일) 비교용 */
export function monthDayKey(ts: number): string {
  const d = new Date(ts)
  return `${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`
}
