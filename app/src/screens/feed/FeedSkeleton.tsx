import { u } from '@/lib/u'

/*
 * 소식을 처음 불러오는 동안의 뼈대(docs/spec/feed.md 1.L, video1@5.37). 아주 옅은 회색 상자들.
 * 진짜 서버가 없으니 기본으로는 나오지 않고, 플래그 feedLoading=true 일 때만 그린다(COMMON 4.4).
 *
 * 잰 자리(화면 y, 가장자리는 색이 절반 바뀐 곳):
 *   프로필 39,499,66,66  — 가장자리 모양이 아바타 같은 초타원(y 515 에서 41..101, 552 에서 43.5..101.5) → 모서리 29 인 둥근 사각이 가장 가깝다
 *   이름 막대 123.5,502,104.5,29 · 부제 막대 123.5,541.5,194.5,22 — 모서리 약 6(윗줄 1 아래에서 4 들어감)
 *   사진 30,590,660,628 — 모서리 22(행별 시작 x 590→48, 594→39, 596→36.5, 610→30.5. 진짜 사진과 같음)
 *   다음 한 벌은 783 아래(프로필 1282, 이름 1285, 부제 1323, 사진 1372 — 화면 밖까지 이어진다)
 * 색 #f6f6f6(같은 프레임 흰 바탕 #fdfdfd). 실제 아바타·사진과 자리가 다르다(프로필이 9 오른쪽, 사진이 13 아래).
 * 뼈대가 옅게 나타나는 움직임(5.23~5.30초)과 정확한 색·모서리는 미확인.
 */

const COLOR = '#f6f6f6'
/** 배너 아래 끝(449) → 첫 뼈대 프로필 윗변(499) */
const FIRST_TOP = 50
/** 뼈대 한 벌의 간격(499 → 1282) */
const PITCH = 783

/** 한 벌 안의 상자: [왼쪽, 위(프로필 윗변에서), 폭, 높이, 모서리] */
const BLOCKS: [number, number, number, number, number][] = [
  [39, 0, 66, 66, 29],
  [123.5, 3, 104.5, 29, 6],
  [123.5, 42.5, 194.5, 22, 6],
  [30, 91, 660, 628, 22],
]

/** 화면을 넘칠 만큼만 그린다(두 벌이면 하단 탭 위까지 찬다) */
const SETS = 2

export function FeedSkeleton() {
  return (
    <div className="relative" style={{ marginTop: u(FIRST_TOP), height: u(PITCH * SETS) }} aria-hidden="true">
      {Array.from({ length: SETS }, (_, set) =>
        BLOCKS.map(([left, top, width, height, radius], i) => (
          <div
            key={`${set}-${i}`}
            className="absolute"
            style={{
              left: u(left),
              top: u(set * PITCH + top),
              width: u(width),
              height: u(height),
              borderRadius: u(radius),
              backgroundColor: COLOR,
            }}
          />
        )),
      )}
    </div>
  )
}
