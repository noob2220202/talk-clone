import { useState, type ReactNode } from 'react'
import { EditAddButton } from '@/components/edit/EditAddButton'
import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { useRecentSearches } from '@/data/hooks'
import { isImageRef, useImageSrc } from '@/data/images'
import type { RecentSearch } from '@/data/types'
import { u } from '@/lib/u'
import type { EmoticonStyle, SearchAd } from '@/screens/search/content'
import { ArrowUpIcon, ChipCloseIcon } from '@/screens/search/icons'
import { openAdSheet, openEmoticonSheet, openRecentSearchSheet } from '@/screens/search/initialSheets'
import { CARD_LEFT, CARD_RADIUS, CARD_W, COLOR, SECTION_TITLE } from '@/screens/search/metrics'
import { useEmoticonStyles, useSearchAd, useSearchBottomAd } from '@/screens/search/useSearchContent'

/*
 * 검색어가 없을 때의 본문(명세 1.1절): 최근 검색 · 광고 · 추천 이모티콘 스타일 · 아래 광고(젝시믹스) 카드 + 맨 위로 단추.
 * 기준: screenshots3 #06(맨 위) · #07(25 내림) — 스크린샷이라 아래 값은 모두 여기서 잼. 칩이 있는 최근 검색은 video1 t089 · video3 k002.
 *   - 검색 머리(145 까지) 아래 13 의 띠(145..157)는 늘 화면 바탕색이고, 본문을 내리면 띠 맨 아래 줄(157)에 1 짜리 선 #d7d7d7 이 생긴다
 *     (#07 y 157 전체 폭 #d7d7d7, #06 은 #f5f5f5). 본문(스크롤)은 158 부터.
 *   - 첫 카드 위 172(#06 x 46: 172..347 흰색) = 본문 위 + 14. 카드 사이 25 · 25 · 24(#06: 348..372, 558..582, 954..977).
 *   - 카드 둘레에 아주 옅은 그림자: 카드 바로 밖 #f2 → 5~6 안에 바탕 #f5(#06 x 300 y 348..353, 369..372).
 *   - 맨 아래 광고 다음 57 아래에 맨 위로 단추(지름 84, #06 가운데 (360,1498)). 그 아래 56 까지 본문(#07 이 끝까지 내린 화면이라고 보고 정함 — 미확인).
 * 들어오면 키보드가 떠 있어(k002) 아래쪽은 키보드에 가린다. 키보드를 내리면(k003 f0177~f0188, 시스템 단추) 젝시믹스·맨 위로가 보인다.
 * 내용이 없는 카드는 그리지 않는다. 다만 최근 검색은 검색어가 없으면 "검색 내역이 없습니다." 카드(#06)를 그린다.
 * 칩·전체삭제·자동저장 끄기·광고·이모티콘 칸·맨 위로를 누르면 어떻게 되는지는 자료가 없다 → 눌림 표시만.
 *
 * 편집 모드(initialSheets.ts): 카드를 누르면 그 카드의 시트 — 최근 검색(칩 어디든) → 검색어 목록, 광고 → 그림, 이모티콘 → 칸 목록.
 *   "+"(최근 검색어 추가)는 맨 앞에 빈 칸을 하나 더한 최근 검색어 시트를 연다. 빈 계정처럼 최근 검색 카드가 없을 때 검색어를 처음 넣는 길이고,
 *   그 시트의 단추로 빼 버린 광고·이모티콘 카드도 다시 고칠 수 있다.
 */

/** 카드 앞 틈(#06). 앞 카드가 빠지면 다음 카드가 자기 틈을 그대로 쓴다 */
const GAP_BEFORE = { ad: 25, styles: 25, bottomAd: 24 } as const
/** 맨 아래 광고 아래 끝(1400) → 맨 위로 단추 위 끝(1456.5) */
const TOP_BUTTON_GAP = 56.5
/** 맨 위로 단추 아래 끝(1540.5) → 본문 끝. #07 의 내린 양(25)이 끝까지라고 보고 정함: 1571 + 25 − 1540.5 */
const BOTTOM_PAD = 56

export function InitialView() {
  const recents = useRecentSearches()
  const ad = useSearchAd()
  const bottomAd = useSearchBottomAd()
  const styles = useEmoticonStyles()
  const [scrolled, setScrolled] = useState(false)
  const editRecents = () => openRecentSearchSheet(recents.map((r) => r.query))
  const cards: { key: string; gap: number; node: ReactNode }[] = [
    { key: 'recent', gap: 0, node: recents.length > 0 ? <RecentSearchCard recents={recents} onEdit={editRecents} /> : <EmptyRecentCard onEdit={editRecents} /> },
    ...(ad ? [{ key: 'ad', gap: GAP_BEFORE.ad, node: <AdCard ad={ad} height={AD_CARD_H} onEdit={() => openAdSheet('top')} testId="search-ad" /> }] : []),
    ...(styles.length > 0 ? [{ key: 'styles', gap: GAP_BEFORE.styles, node: <EmoticonStyleCard styles={styles} /> }] : []),
    ...(bottomAd
      ? [{ key: 'bottomAd', gap: GAP_BEFORE.bottomAd, node: <AdCard ad={bottomAd} height={BOTTOM_AD_CARD_H} onEdit={() => openAdSheet('bottom')} testId="search-bottom-ad" /> }]
      : []),
  ]
  return (
    <>
      {/* 머리 아래 띠(145..157). 본문을 내렸을 때만 맨 아래 줄에 선 */}
      <div aria-hidden className="relative h-13 shrink-0" data-testid="search-initial-band">
        {scrolled && <span className="absolute inset-x-0 bottom-0 h-1 bg-[#d7d7d7]" data-testid="search-initial-divider" />}
      </div>
      <div
        data-scroll-root
        className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto"
        onScroll={(e) => setScrolled(e.currentTarget.scrollTop > 0)}
        data-testid="search-initial"
      >
        <div className="flex flex-col pt-14" style={{ paddingBottom: u(BOTTOM_PAD) }}>
          {cards.map((c, i) => (
            <div key={c.key} style={{ marginTop: i === 0 ? 0 : u(c.gap) }}>
              {c.node}
            </div>
          ))}
          <BackToTopButton />
        </div>
        {/* 새 검색어는 가장 최근 것이라 맨 앞(왼쪽 첫 칩) 자리에 빈 칸으로 */}
        <EditAddButton label="최근 검색어 추가" onPress={() => openRecentSearchSheet(['', ...recents.map((r) => r.query)])} testId="edit-add-search-recent" />
      </div>
    </>
  )
}

/** 카드 상자. 그림자는 #06 카드 둘레의 옅은 띠(#f2 → #f5, 5~6)에 맞춘 값 */
const cardBox = {
  marginLeft: u(CARD_LEFT),
  width: u(CARD_W),
  borderRadius: u(CARD_RADIUS),
  boxShadow: `0 ${u(1)} ${u(6)} rgba(0,0,0,0.03)`,
}

function CardTitle({ children, semibold = false }: { children: string; semibold?: boolean }) {
  return (
    <h2
      className={`absolute fs-27.5 whitespace-nowrap ${semibold ? 'font-semibold' : 'font-bold'}`}
      style={{ top: u(SECTION_TITLE.top), left: u(SECTION_TITLE.left - CARD_LEFT), lineHeight: u(SECTION_TITLE.lineHeight), color: COLOR.title }}
    >
      {children}
    </h2>
  )
}

/*
 * 최근 검색(칩이 있을 때 172..352, 높이 180 — 위 끝은 #06 의 172, 높이는 video1 t089).
 *   제목 "최근 검색" 27.5u 700, 시작 56(#06 잉크 56..158, 줄중심 219.5 = 카드 위 + 47.5)
 *   오른쪽: "전체삭제"(잉크 397..485) · 세로 구분선 · "자동저장 끄기"(잉크 520..662), 25u, 줄중심 217~218(#06 textfit 217.9 · 217.1)
 *     글자 색 #585858(#06 "자동저장 끄기"의 가장 진한 화소. 옛 영상 값 #4a4a4a). 검색어가 없으면 "전체삭제"만 #acacac(#06).
 *     → 오른쪽 끝 663(카드 오른쪽 끝에서 33.5), 글 → 구분선 17, 구분선 → 글 13(글자 옆 여백 1 을 뺀 값)
 *     구분선: #06 x 504..505(2 줄), #e0e0e0, y 207.6..229.6(위아래 끝 줄이 반쯤) → 높이 22, 위 = 카드 위 + 35.5
 *   칩: 위 262(카드 위 + 89), 높이 60, 완전히 둥근 알약 #f1f1f1. 첫 칩 x 56, 칩 사이 22
 *     칩 안: 왼쪽 17.5 · 글(23.5u #121212) · 12 · ×(17 x 17, #8c8c8c) · 22 (잉크 기준 18 · 14 · 23)
 *     4번 칩이 카드 오른쪽 끝을 넘어 그려졌다 → 칩 줄은 카드에 잘리지 않는다. 화면 폭 전체의 가로 줄로 두고, 넘치면 가로로 민다(영상에 없음)
 *   카드 아래 끝 = 칩 아래 + 31
 */
function RecentSearchCard({ recents, onEdit }: { recents: RecentSearch[]; onEdit: () => void }) {
  return (
    <Editable onEdit={onEdit}>
      <section className="relative h-180 bg-white" style={cardBox} data-testid="search-recent">
        <CardTitle>최근 검색</CardTitle>
        <RecentActions empty={false} />
        <div className="absolute flex gap-22 overflow-x-auto" style={{ top: u(89), left: u(-CARD_LEFT), width: u(720), paddingLeft: u(56), paddingRight: u(CARD_LEFT) }}>
          {recents.map((r, i) => (
            <div key={r.id} className="flex h-60 shrink-0 items-center overflow-hidden rounded-full bg-[#f1f1f1]">
              <Pressable shape="rect" data-testid={`search-recent-chip-${i}`} className="h-60 pl-17.5 fs-23.5 leading-60 whitespace-nowrap text-[#121212]">
                {r.query}
              </Pressable>
              <Pressable
                shape="rect"
                aria-label={`${r.query} 지우기`}
                data-testid={`search-recent-remove-${i}`}
                className="flex h-60 items-center pr-22 pl-12 text-[#8c8c8c]"
              >
                <ChipCloseIcon />
              </Pressable>
            </div>
          ))}
        </div>
      </section>
    </Editable>
  )
}

/** "전체삭제 | 자동저장 끄기". empty(검색어 없음)면 "전체삭제"만 옅은 색(#06, 눌리는지는 미확인 → 눌림 표시는 그대로) */
function RecentActions({ empty }: { empty: boolean }) {
  return (
    <div className="absolute flex h-40 items-center fs-25 text-[#585858]" style={{ top: u(45 - 20), right: u(33.5) }}>
      <Pressable shape="rect" data-testid="search-recent-clear" className={`h-40 leading-40 whitespace-nowrap ${empty ? 'text-[#acacac]' : ''}`}>
        전체삭제
      </Pressable>
      <span aria-hidden className="mt-3 h-22 w-2 shrink-0 bg-[#e0e0e0]" style={{ marginLeft: u(17), marginRight: u(13) }} />
      <Pressable shape="rect" data-testid="search-recent-autosave" className="h-40 leading-40 whitespace-nowrap">
        자동저장 끄기
      </Pressable>
    </div>
  )
}

/*
 * 최근 검색어가 없을 때(#06: 172..347, 높이 176).
 *   "검색 내역이 없습니다." 27u 400 #767676(textfit 27.1, 가장 진한 화소 #757575), 카드 가운데(잉크 239..480 → 359.5),
 *   줄중심 292(textfit 291.9) = 카드 위 + 120 → 줄 상자(40) 위 = 카드 위 + 100.
 * 편집 모드에서 누르면 최근 검색어 시트(검색어를 처음 넣는 길).
 */
function EmptyRecentCard({ onEdit }: { onEdit: () => void }) {
  return (
    <Editable onEdit={onEdit}>
      <section className="relative h-176 bg-white" style={cardBox} data-testid="search-recent-empty">
        <CardTitle>최근 검색</CardTitle>
        <RecentActions empty />
        <p className="absolute inset-x-0 top-100 text-center fs-27 leading-40 text-[#767676]">검색 내역이 없습니다.</p>
      </section>
    </Editable>
  )
}

/**
 * 광고 카드: 그림 한 장(AD 표시 포함)을 카드 바탕으로 깐다. 모서리는 다른 카드와 같이 20.
 * 그림을 자식으로 넣으면 누름 표시가 그림 밑에 깔려 안 보이므로 바탕 그림으로 둔다.
 * 카드 높이: 위 광고 185(#06 373..557 · video1 t089 376.5..561.5 와 같음), 아래 광고 422(#06 978..1399).
 * 기준 그림은 카드 자리를 통째로 잘라 왔다(#06 24,373 · 24,978) → 카드 왼쪽 위에 제 크기로 깐다.
 */
const AD_CARD_H = 185
const BOTTOM_AD_CARD_H = 422

function AdCard({ ad, height, onEdit, testId }: { ad: SearchAd; height: number; onEdit: () => void; testId: string }) {
  // 편집에서 고른 사진('img:<id>')은 주소로 바꿔 읽는다. 읽는 동안·지워진 사진이면 흰 카드만(그림 없음)
  const src = useImageSrc(ad.src)
  // 잰 크기가 있으면(기준에서 잘라 온 그림) 카드 왼쪽 위에 제 크기로 둔다. 없으면(편집에서 고른 사진) 카드를 꽉 채워 가운데를 보인다
  const sized = ad.width !== undefined && ad.height !== undefined
  return (
    <Editable onEdit={onEdit}>
      <Pressable
        shape="rect"
        data-testid={testId}
        className="block overflow-hidden bg-white bg-no-repeat"
        style={{
          ...cardBox,
          height: u(height),
          backgroundImage: src ? `url(${src})` : undefined,
          backgroundSize: sized ? `${u(ad.width ?? 0)} ${u(ad.height ?? 0)}` : 'cover',
          backgroundPosition: sized ? '0 0' : 'center',
        }}
      >
        <span className="sr-only">{ad.label}</span>
      </Pressable>
    </Editable>
  )
}

/*
 * 추천 이모티콘 스타일(#06: 583..953, 높이 371).
 *   제목 27.5u 600(명세), 시작 55, 줄중심 카드 위 + 47(#06 629.9)
 *   칸: 위 = 카드 위 + 90(673), 169 x 168(그림에 칸 바탕 #f7f7f7·모서리 10 이 들어 있다), x 54 + 184k(#06 y 700: 54..222, 238..406, 422..590)
 *   이름: 25.5u 400(#06 textfit 25.4, 진하기 0.23 ↔ 400 의 0.24) #191919(가장 진한 화소 #181818), 칸 가운데 정렬(잉크 67..210 → 138.5 = 칸 가운데),
 *     줄중심 871(textfit 871.1) = 칸 아래(841) + 13 + 34/2, 둘째 줄 "콘" 잉크 894..915
 *     이름 상자 폭 = 칸 간격 184: 기준 4번 "MD추천 이모티"가 한 줄에 들어가고 "콘"이 다음 줄로 갔다
 *   카드 아래 끝 = 둘째 줄 아래 + 32(#06 953 이 마지막 흰 줄 → 954).
 *   4번 칸이 카드 오른쪽 끝에서 잘린다 → 카드가 칸 줄을 자른다. 가로로 미는지는 미확인이라 밀리지 않게 두었다
 *     (4번 칸 그림이 보인 만큼만 있어 밀면 빈 곳이 드러난다)
 */
const TILE_PITCH = 184
const TILE_W = 169
const TILE_H = 168

/** 그림이 없는 칸(편집에서 그림을 뺀 칸, 사진을 읽는 동안)의 회색 자리. 기준에 없는 모습이라 정한 값(결과 사진 자리표시와 같은 색) */
const TILE_EMPTY_BG = '#e5e5e5'

function EmoticonStyleCard({ styles }: { styles: EmoticonStyle[] }) {
  return (
    <Editable onEdit={openEmoticonSheet}>
      <section className="relative overflow-hidden bg-white pt-90 pb-32" style={cardBox} data-testid="search-emoticon-styles">
        <CardTitle semibold>추천 이모티콘 스타일</CardTitle>
        <div className="flex" style={{ marginLeft: u(54 - CARD_LEFT - (TILE_PITCH - TILE_W) / 2) }}>
          {styles.map((s) => (
            <Pressable key={s.key} shape="rect" data-testid={`search-emoticon-${s.key}`} className="flex shrink-0 flex-col" style={{ width: u(TILE_PITCH) }}>
              <TileImage image={s.image} imageWidth={s.imageWidth} />
              <span className="mt-13 block text-center fs-25.5 leading-34 text-ink">{s.label}</span>
            </Pressable>
          ))}
        </div>
      </section>
    </Editable>
  )
}

/**
 * 칸 그림. 기준에서 잘라 온 그림(자산 경로)은 제 폭(imageWidth, 없으면 칸 폭)으로 그대로 — 평소 화면이 기준과 같게.
 * 편집에서 고른 사진('img:<id>')은 칸(169 x 168)을 꽉 채워 자른다(사진의 비율은 제각각이라).
 */
function TileImage({ image, imageWidth }: { image: string; imageWidth?: number }) {
  const src = useImageSrc(image || undefined)
  const picked = isImageRef(image)
  return (
    <span className="mx-auto block overflow-hidden r-10" style={{ width: u(TILE_W), height: u(TILE_H), backgroundColor: src ? undefined : TILE_EMPTY_BG }}>
      {src && (
        <img
          src={src}
          alt=""
          draggable={false}
          className={`block max-w-none ${picked ? 'object-cover' : ''}`}
          style={{ width: u(picked ? TILE_W : (imageWidth ?? TILE_W)), height: u(TILE_H) }}
        />
      )}
    </span>
  )
}

/*
 * 맨 위로 단추(#06): 흰 원 지름 84(x 318..402, y 1456.1..1541), 가운데 (360, 1498.5) — 화면에 붙어 있지 않고 본문과 함께 움직인다
 * (#07 에서 25 위). 그림자 없음(#06 원 바로 밖이 바탕 #f5f5f5). 안의 ↑ 는 icons.tsx ArrowUpIcon(#767676).
 * 누른 결과(맨 위로 올라가는지)는 기준에 없다 → 눌림 표시만.
 */
function BackToTopButton() {
  return (
    <Pressable
      shape="circle"
      circleSize={84}
      aria-label="맨 위로"
      data-testid="search-back-to-top"
      className="mx-auto flex size-84 shrink-0 items-center justify-center rounded-full bg-white text-[#767676]"
      style={{ marginTop: u(TOP_BUTTON_GAP) }}
    >
      <ArrowUpIcon />
    </Pressable>
  )
}
