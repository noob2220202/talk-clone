import { u } from '@/lib/u'
import { MENU_ICON_PATHS, TOOLBAR_ART_PATHS, type TracedMenuIcon } from '@/screens/room-extras/attachPaths'

/*
 * 첨부 시트·사진 고르기에 쓰는 그림(모두 SVG — 흐린 래스터 금지, COMMON 1.3절).
 * 메뉴 아이콘 14개: screenshots3 #11·#13·#14 의 아이콘 칸(왼쪽 36, 줄 위 +18, 48x48)에서 잰 꼴.
 *   사진·송금은 원·둥근 네모·선으로 잰 값(아래 주석), 나머지는 화면에서 딴 윤곽선(attachPaths.ts).
 */

export type MenuIconName = 'photo' | 'transfer' | TracedMenuIcon

/** 메뉴 줄 왼쪽 아이콘(48x48 칸) */
export function MenuIcon({ name }: { name: MenuIconName }) {
  return (
    <svg viewBox="0 0 48 48" className="size-48" aria-hidden>
      {name === 'photo' ? (
        // #11 사진: 둥근 네모 7.6..41.6 x 7.3..41.3(반지름 8), 해 (29.3,18.45) 반지름 2.75, 산 꺾은선 굵기 3.5
        <>
          <rect x={7.6} y={7.3} width={34} height={34} rx={8} fill="#01a952" />
          <circle cx={29.3} cy={18.45} r={2.75} fill="#fff" />
          <path d="M15.4 30.5L21.55 24.35L27.95 30.75L33.6 25.1" fill="none" stroke="#fff" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : name === 'transfer' ? (
        // #11 송금: 원 (24.35,24.1) 반지름 17.95, ₩ 꺾은선 굵기 3.3(위 끝 19.4, 아래 31.1), 가로줄 y 24.5 굵기 3
        <>
          <circle cx={24.35} cy={24.1} r={17.95} fill="#f9ab01" />
          <path d="M16 19.4L20.2 31.1L24.5 19.4L28.8 31.1L32.95 19.4" fill="none" stroke="#fff" strokeWidth={3.3} strokeLinecap="round" strokeLinejoin="round" />
          <path d="M14.4 24.5H34.6" stroke="#fff" strokeWidth={3} strokeLinecap="round" />
        </>
      ) : (
        <path d={MENU_ICON_PATHS[name].d} fill={MENU_ICON_PATHS[name].color} fillRule="evenodd" />
      )}
    </svg>
  )
}

/** 툴바 카드 오른쪽 그림(#14 548,1450 부터 116x62, 카드 바탕 #f5f5f5 위) */
export function ToolbarArt() {
  return (
    <svg viewBox="0 0 116 62" className="h-62 w-116" aria-hidden>
      {TOOLBAR_ART_PATHS.map((p) => (
        <path key={p.color} d={p.d} fill={p.color} fillRule="evenodd" />
      ))}
    </svg>
  )
}

/**
 * 카메라 그림(흰색). #11 카메라 칸(30..224 x 935..1129) 안: 몸통 57.5x48 모서리 11.5, 위 볼록 18→30 폭 사다리꼴 높이 7.1,
 * 렌즈 고리 바깥 반지름 13.75·안 8.5(고리는 칸 바탕색이 비친다). 칸 가운데에 놓인다.
 * 사진 고르기 첫 칸(video2 @20.8)은 같은 꼴이 1.2 배(잉크 69x67).
 */
export function CameraGlyph({ width, ring }: { width: number; ring: string }) {
  return (
    <svg viewBox="0 0 57.5 55.1" style={{ width: u(width), height: u((width * 55.1) / 57.5) }} aria-hidden>
      <path d="M21.4 0H36.1Q37.5 0 38.4 1.1L43.75 7.6H13.75L19.1 1.1Q20 0 21.4 0Z" fill="#fff" />
      <rect y={7.1} width={57.5} height={48} rx={11.5} fill="#fff" />
      <circle cx={28.75} cy={30.1} r={13.75} fill={ring} />
      <circle cx={28.75} cy={30.1} r={8.5} fill="#fff" />
    </svg>
  )
}

/**
 * 사진 칸 오른쪽 위 고르기 동그라미(#11·#13: 지름 44.5, 칸 오른쪽에서 11.5·위에서 11 안쪽).
 * 흰 60% 바탕 위에 굵기 3 의 테두리(검정 42%)로 맞았다.
 */
export function SelectRing({ size = 44.5 }: { size?: number }) {
  return (
    <span
      className="block rounded-full border-solid border-[rgba(0,0,0,0.42)] bg-[rgba(255,255,255,0.6)]"
      style={{ width: u(size), height: u(size), borderWidth: u(3) }}
      aria-hidden
    />
  )
}

/**
 * 사진 칸 왼쪽 아래 크게 보기 표시(#11: 30x30, 모서리 8, 흰 ㄱ자 두 개 굵기 3).
 * 바탕은 비치는 검정 0.6: 흰 바탕 위에서 #666(video2 @20.8 사진 고르기 #67~#69), 사진 위에서는 사진 따라 달라진다
 * (#11 첫 칸 #13181c·#1e1e1e, 둘째 칸 #455562·#63676a).
 */
export function ExpandBadge({ size = 30 }: { size?: number }) {
  return (
    <svg viewBox="0 0 30 30" style={{ width: u(size), height: u(size) }} aria-hidden>
      <rect width={30} height={30} rx={8} fill="#000" fillOpacity={0.6} />
      <path d="M14.5 6.2H23.8V15H20.8V9.2H14.5ZM6 14.5H9V21H14.8V24H6Z" fill="#fff" />
    </svg>
  )
}

/** 툴바 카드 "툴바 써보기" 뒤 > (#14 잉크 178..187 x 1497..1513, 굵기 2.3) — 카드 안 (148,71) 기준 10x17 칸 */
export function SmallChevron({ color = '#595959' }: { color?: string }) {
  return (
    <svg viewBox="0 0 10 17" className="h-17 w-10" aria-hidden>
      <path d="M1.6 1.3L8.6 8.5L1.6 15.7" fill="none" stroke={color} strokeWidth={2.3} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
