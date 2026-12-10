import { getFlag } from '@/app/flags'
import { INDEX_BAR_LABELS, indexKeyOf } from '@/lib/hangul'

/*
 * 오른쪽 색인 막대(ㄱ ㄴ … ㅎ A F O Z #)의 계산 부분. 그리기는 IndexBar.tsx (파일 이름이 대소문자만 다르면 윈도에서 같은 파일로 보여 이름을 indexLabels 로 했다).
 * 잰 값(video1 t012 원래 크기, 영상이라 ±2):
 *   막대 671,316,30,1088. 글자 19개의 줄중심 y = 365 + 54.86·i → 막대 위 끝에서 49 + 54.86·i.
 * screenshots3 #03(정확): 막대 화소 y 315..1402, ㄱ 잉크 359..369 · # 잉크 1345..1359.
 */

export const LABELS = INDEX_BAR_LABELS

/**
 * 막대 위 끝 → 첫 글자(ㄱ) 줄 상자 가운데. 우리 글꼴은 잉크 가운데가 줄 상자 가운데보다 약 1.5 위에 찍혀서,
 * 막대 위 끝(#03 315)에서 51 에 두면 잉크가 #03 자리(ㄱ 359..369)에 온다.
 * 전에는 막대 위 끝 316(영상) + 50 이었다 — 막대를 #03 의 315 로 올리며 1 늘림(화면에서 글자 · 끄는 칸 자리는 같다, 2026-12-11).
 */
export const FIRST_LABEL_CENTER = 51
/** 글자 줄중심 사이 간격(ㄱ 365.4 … # 1352.9 → 18칸 평균) */
export const LABEL_PITCH = 54.86

/**
 * 한글 색인 칸 14개(ㄱ~ㅎ). 글자 순서를 여기 다시 적지 않고 lib/hangul 의 INDEX_BAR_LABELS 앞 14개를 쓴다
 * (막대 글자·목록 정렬과 순서가 어긋나지 않게 — docs/audit/before-edit.json byPkg.friends).
 */
const HANGUL_KEYS: readonly string[] = INDEX_BAR_LABELS.slice(0, 14)

/**
 * 막대 위 끝에서 이 y(u)보다 위 = ㄱ 칸보다 위. 끌다가 여기까지 올라가면 목록 맨 위로 간다(IndexBar, docs/spec/friends.md 3절).
 * ㄱ 칸의 위 끝 = 첫 글자 줄중심 − 간격의 반.
 */
export const ABOVE_FIRST_LABEL_Y = FIRST_LABEL_CENTER - LABEL_PITCH / 2

/** 색인 칸의 순서 값: ㄱ~ㅎ 0~13, A~Z 14~39, # 40. 목록의 정렬(compareNames)과 같은 순서다 */
function rankOf(key: string): number {
  const hangul = HANGUL_KEYS.indexOf(key)
  if (hangul >= 0) return hangul
  if (/^[A-Z]$/.test(key)) return HANGUL_KEYS.length + key.charCodeAt(0) - 65
  return HANGUL_KEYS.length + 26
}

/**
 * 색인 글자마다 "그 글자를 누르면 맨 위에 올 줄"의 번호(이름 순으로 정렬된 목록에서).
 * 그 글자로 시작하는 친구가 없으면 다음 글자의 첫 친구로 간다. 막대에는 영문이 A F O Z 만 있으므로
 * F 를 누르면 F~N 으로 시작하는 첫 친구로 가게 된다. (영상에는 없는 글자를 누른 장면이 없다 → 정한 규칙)
 * 뒤에 아무도 없으면 마지막 줄.
 */
export function firstRowOfLabels(names: readonly string[]): number[] {
  const ranks = names.map((name) => rankOf(indexKeyOf(name)))
  return LABELS.map((label) => {
    const want = rankOf(label)
    const row = ranks.findIndex((r) => r >= want)
    return row >= 0 ? row : Math.max(0, names.length - 1)
  })
}

/** 막대 위 끝에서 y(u)가 ㄱ 칸보다 위인지(손가락이 막대 위 끝 너머로 나가도 그렇다) */
export function isAboveFirstLabel(y: number): boolean {
  return y < ABOVE_FIRST_LABEL_Y
}

/** 막대 위 끝에서 y(u) 떨어진 손가락의 자리를 글자 번호 단위의 연속값으로(0 = ㄱ 가운데, 18 = # 가운데. 막대 밖은 끝으로 맞춤) */
export function fingerPosAt(y: number): number {
  return Math.min(LABELS.length - 1, Math.max(0, (y - FIRST_LABEL_CENTER) / LABEL_PITCH))
}

/**
 * 끄는 중 이웃 글자의 진하기: 손가락 자리(fingerPosAt)에서 그 글자 가운데까지의 거리(글자 칸 단위, 연속값) → 0~1.
 * 잰 점(video1 14.6~19.0초를 60fps 로 뽑아 글자 칸마다 가장 어두운 밝기를 잼 → 진하기 = (막대 247 − 밝기) / (247 − 그 글자의 평소 밝기)):
 *   거리 0.5 → 0.02, 1.5 → 0.18, 2.5 → 0.43, 3.5 → 0.76~0.81, 4.5 → 1(평소와 같음).
 * 한 글자를 누르고 있는 동안에도 손가락이 칸 안에서 움직이면 이웃 진하기가 프레임마다 조금씩 바뀌고(위로 끌면 위 이웃은 옅어지고 아래 이웃은 진해짐),
 * 칸이 바뀌는 순간에도 끊기지 않는다 → 글자 번호의 차이(정수)가 아니라 손가락과의 거리로 정한다. 점 사이는 직선으로 잇는다.
 * (전에는 정수 거리 ±1 0, ±2 0.3, ±3 0.6 이었다. 손가락이 칸 가운데일 때는 거의 같은 값이 나온다. docs/spec/friends.md 1.D)
 */
const NEIGHBOR_FADE: readonly (readonly [number, number])[] = [
  [0.5, 0],
  [1.5, 0.18],
  [2.5, 0.43],
  [3.5, 0.78],
  [4.5, 1],
]

export function neighborOpacity(distance: number): number {
  const first = NEIGHBOR_FADE[0]
  const last = NEIGHBOR_FADE[NEIGHBOR_FADE.length - 1]
  if (distance <= first[0]) return first[1]
  if (distance >= last[0]) return last[1]
  for (let i = 1; i < NEIGHBOR_FADE.length; i++) {
    const [d1, o1] = NEIGHBOR_FADE[i]
    if (distance <= d1) {
      const [d0, o0] = NEIGHBOR_FADE[i - 1]
      return o0 + ((o1 - o0) * (distance - d0)) / (d1 - d0)
    }
  }
  return last[1]
}

/** 막대 위 끝에서 y(u) 떨어진 곳에 있는 글자 번호(가장 가까운 글자) */
export function labelIndexAt(y: number): number {
  const i = Math.round((y - FIRST_LABEL_CENTER) / LABEL_PITCH)
  return Math.min(LABELS.length - 1, Math.max(0, i))
}

/**
 * 검사용 플래그 friendsIndexHold: 값이 색인 글자(예 'ㅇ')면 처음부터 그 글자를 누르고 있는 상태로 그린다.
 * 기본값 ''(꺼짐). getFlag 는 기본값과 같은 타입만 받으므로 빈 문자열을 기본값으로 쓴다.
 */
export function heldLabelFromFlag(): number | null {
  const label = getFlag('friendsIndexHold', '')
  const i = (LABELS as readonly string[]).indexOf(label)
  return i >= 0 ? i : null
}

/** 검사용 플래그 friendsIndexBarPinned: true 면 스크롤이 멈춰도 색인 막대를 숨기지 않는다(영상 프레임은 스크롤 중의 모습이라) */
export function indexBarPinnedByFlag(): boolean {
  return getFlag('friendsIndexBarPinned', false)
}
