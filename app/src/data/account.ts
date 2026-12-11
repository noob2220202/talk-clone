/**
 * 계정 전체 바꾸기: 예시 데이터 불러오기, 모두 지우기(빈 계정). docs/EDITING.md 1절 "빈 계정"·"예시 데이터", 2.4절.
 * 둘 다 한 트랜잭션이라 중간에 실패하면 아무것도 바뀌지 않는다. 확인 대화상자는 부르는 쪽(편집 메뉴)이 띄운다.
 */
import { db } from '@/data/db'
import type { SeedState } from '@/data/seed'
import { seedIfNeeded } from '@/data/seeding'
import { SETTING_KEYS, writeDataset } from '@/data/settings'
import { ME_ID, type Me } from '@/data/types'
import { setClockState, type ClockState } from '@/lib/clock'

/**
 * 빈 계정의 나: 이름 "나", 기본 그림, 상태 메시지 없음, 카톡 아이디·전화번호·이메일 빈칸(EDITING 1절).
 * 기본 그림의 색은 예시 데이터의 나와 같은 민트(friends.jpg 상단바의 기본 프로필).
 * 전화번호·이메일은 칸을 빈 글로 둔다: 칸이 없는 나는 설정 화면이 옛 화면 내용 값을 쓰므로(Me.phone), "비어 있음"을 칸으로 적어 둔다.
 */
export const EMPTY_ME: Me = { id: ME_ID, name: '나', talkId: '', avatar: { kind: 'default', tone: 'mint' }, phone: '', email: '' }

const REAL_CLOCK: ClockState = { mode: 'real' }

/**
 * 모든 표(설정·기록 포함)를 비우고 빈 계정을 만든다: 나 = EMPTY_ME, 데이터 종류 'empty', 시계는 실제 시각.
 * 트랜잭션 안에서 부른다(그 트랜잭션에 db.tables 전부가 있어야 한다). 메모리 시계는 부르는 쪽이 트랜잭션 뒤에 맞춘다.
 */
export async function writeEmptyAccount(): Promise<void> {
  await Promise.all(db.tables.map((table) => table.clear()))
  await db.me.add(EMPTY_ME)
  await writeDataset('empty')
  await db.settings.put({ key: SETTING_KEYS.clock, value: REAL_CLOCK })
}

/**
 * 예시 데이터(지금의 더미, 홍길동)를 불러온다. 지금 내용은 모두 사라진다(사진·화면 내용 덮어쓰기 포함). 데이터 종류 'sample'.
 * 시계는 그대로 둔다: 예시 데이터는 시계의 '지금' 기준 "며칠 전 몇 시"로 만들어지므로 어느 시각에서든 기준 화면과 같은 표기가 된다.
 * state: 'screenshot'(기본, 채팅 배지 124) · 'video'(영상 상태, 128)
 */
export async function loadSampleData(state: SeedState = 'screenshot'): Promise<void> {
  await seedIfNeeded({ state, force: true })
}

/** 모두 지우고 빈 계정으로(친구·방·메시지·게시물·최근 검색어·화면 내용·사진 0, 시계는 실제 시각) */
export async function clearAllData(): Promise<void> {
  await db.transaction('rw', db.tables, writeEmptyAccount)
  setClockState(REAL_CLOCK)
}
