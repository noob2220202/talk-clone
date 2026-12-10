import type { ReactNode } from 'react'
import { u } from '@/lib/u'
import { CalendarTool, FaceTool, MusicTool, StickerTool, TextTool, TouchTool } from '@/screens/profile/editIcons'
import { cy } from '@/screens/profile/layout'

/*
 * 프로필 편집(#05) 아래쪽.
 *   판: y 1050 부터 3칸(x 0..237 · 240..478 · 481..719, 사이 2u 는 바탕 #788490), 칸 면 #8d97a1(바탕 위 흰색 15.5%),
 *       첫 줄 1050..1408, 가로 사이 1409..1410, 둘째 줄 1411..
 *   어두워짐: 1265 에서 검정 0 → 1600 에서 검정 40%(칸 #8d97a1→#545b61, 사이 #788490→#484f57 이 같은 비율 0.6)
 *   도구 6개: 가운데 x 84.5 + 110k, y 1511.5(잉크 1486..1533), 각 오른쪽 위 빨간 점 지름 8(#fa632e, 가운데 x +21.5, y 1489.5)
 * 이 판이 무엇인지(꾸미기 자리?)와 도구를 눌렀을 때의 화면은 기준에 없다 → 그림만, 눌러도 아무 일 없음.
 */

const COLS: [number, number][] = [
  [0, 238],
  [240, 239],
  [481, 239],
]
const ROWS: [number, number][] = [
  [1050, 359],
  [1411, 359],
]

/** 읽기 이름은 그림의 모양 이름이다(도구가 무슨 기능인지는 기준에 없다 — 미확인) */
const TOOLS: { label: string; icon: ReactNode; box: [number, number] }[] = [
  { label: '스티커 그림', icon: <StickerTool />, box: [61, 1488] },
  { label: '손 그림', icon: <TouchTool />, box: [171, 1488] },
  { label: 'T 그림', icon: <TextTool />, box: [285, 1492] },
  { label: '달력 그림', icon: <CalendarTool />, box: [393, 1488] },
  { label: '음표 그림', icon: <MusicTool />, box: [503, 1489] },
  { label: '얼굴 그림', icon: <FaceTool />, box: [612, 1489] },
]
/** 판 칸의 면(#8d97a1 = 바탕 #788490 위 흰색 15.5%) */
const TILE = 'rgba(255,255,255,0.155)'
const DOT_X = [102.5, 212.5, 322.5, 433, 542.5, 653]

export function EditToolbar() {
  return (
    <div className="pointer-events-none absolute inset-0" data-testid="profile-edit-tools">
      <div className="absolute inset-0" style={{ top: 'var(--inset-top)' }}>
        {ROWS.map(([y, h]) =>
          COLS.map(([x, w]) => (
            <div key={`${x}-${y}`} className="absolute" style={{ left: u(x), top: u(cy(y)), width: u(w), height: u(h), backgroundColor: TILE }} />
          )),
        )}
      </div>
      <div
        className="absolute inset-x-0 bottom-0"
        style={{ top: `calc(var(--inset-top) + ${u(cy(1265))})`, backgroundImage: 'linear-gradient(to bottom, rgba(0,0,0,0), rgba(0,0,0,0.4))' }}
      />
      <div className="absolute inset-0" style={{ top: 'var(--inset-top)' }}>
        {TOOLS.map((t, i) => (
          <button
            key={t.label}
            type="button"
            aria-label={t.label}
            className="pointer-events-auto absolute text-white"
            style={{ left: u(t.box[0]), top: u(cy(t.box[1])) }}
          >
            {t.icon}
            <span className="absolute size-8 rounded-full bg-[#fa632e]" style={{ left: u(DOT_X[i] - t.box[0]), top: u(1485.5 - t.box[1]) }} />
          </button>
        ))}
      </div>
    </div>
  )
}
