import { EditAddButton } from '@/components/edit/EditAddButton'
import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { useRecentSearches } from '@/data/hooks'
import { isImageRef, useImageSrc } from '@/data/images'
import type { RecentSearch } from '@/data/types'
import { u } from '@/lib/u'
import type { EmoticonStyle, SearchAd } from '@/screens/search/content'
import { ChipCloseIcon } from '@/screens/search/icons'
import { openAdSheet, openEmoticonSheet, openRecentSearchSheet } from '@/screens/search/initialSheets'
import { CARD_GAP, CARD_LEFT, CARD_RADIUS, CARD_W, COLOR, SECTION_TITLE } from '@/screens/search/metrics'
import { useEmoticonStyles, useSearchAd } from '@/screens/search/useSearchContent'

/*
 * 검색어가 없을 때의 본문(명세 1.1절, t089): 최근 검색 · 광고 · 추천 이모티콘 스타일 카드.
 * 첫 카드 위 = 입력줄 아래 28(173), 카드 사이 24. 내용이 없는 카드는 그리지 않는다(빈 카드의 모습은 자료가 없다).
 * 들어오면 늘 키보드가 떠 있어서 이모티콘 카드 아래 끝과 그 뒤는 영상에 없다(명세 7절) → 이모티콘 카드는 이름 아래 24 에서 끝낸다(정한 값).
 * 칩·전체삭제·자동저장 끄기·광고·이모티콘 칸을 누르면 어떻게 되는지는 자료가 없다 → 눌림 표시만.
 *
 * 편집 모드(initialSheets.ts): 카드를 누르면 그 카드의 시트 — 최근 검색(칩 어디든) → 검색어 목록, 광고 → 그림, 이모티콘 → 칸 목록.
 *   "+"(최근 검색어 추가)는 맨 앞에 빈 칸을 하나 더한 최근 검색어 시트를 연다. 빈 계정처럼 최근 검색 카드가 없을 때 검색어를 처음 넣는 길이고,
 *   그 시트의 단추로 빼 버린 광고·이모티콘 카드도 다시 고칠 수 있다.
 */

export function InitialView() {
  const recents = useRecentSearches()
  const ad = useSearchAd()
  const styles = useEmoticonStyles()
  const editRecents = () => openRecentSearchSheet(recents.map((r) => r.query))
  return (
    <div data-scroll-root className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto" data-testid="search-initial">
      <div className="flex flex-col pt-28" style={{ gap: u(CARD_GAP), paddingBottom: u(CARD_GAP) }}>
        {recents.length > 0 && <RecentSearchCard recents={recents} onEdit={editRecents} />}
        {ad && <AdCard ad={ad} />}
        {styles.length > 0 && <EmoticonStyleCard styles={styles} />}
      </div>
      {/* 새 검색어는 가장 최근 것이라 맨 앞(왼쪽 첫 칩) 자리에 빈 칸으로 */}
      <EditAddButton label="최근 검색어 추가" onPress={() => openRecentSearchSheet(['', ...recents.map((r) => r.query)])} testId="edit-add-search-recent" />
    </div>
  )
}

const cardBox = { marginLeft: u(CARD_LEFT), width: u(CARD_W), borderRadius: u(CARD_RADIUS) }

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
 * 최근 검색(173..353, 높이 180).
 *   제목 "최근 검색" 27.5u 700, 시작 56
 *   오른쪽: "전체삭제"(잉크 397..487) · 세로 구분선 · "자동저장 끄기"(잉크 520..662), 25u #4a4a4a, 줄중심 218
 *     → 오른쪽 끝 663(카드 오른쪽 끝에서 33.5), 글 → 구분선 17, 구분선 → 글 13(글자 옆 여백 1 을 뺀 값)
 *     구분선: x 505, 1 x 21, #e6e6e6, y 208..229. t089 x 505 의 밝기가 반쯤 바뀐 끝이 208.3 · 228.9(가운데 230~231)
 *     → 글 줄중심(218)보다 0.5 아래(처음 값 1 x 24 · 가운데 218 은 위 끝이 2.5 높았다)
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
        <div className="absolute flex h-40 items-center fs-25 text-[#4a4a4a]" style={{ top: u(45 - 20), right: u(33.5) }}>
          <Pressable shape="rect" data-testid="search-recent-clear" className="h-40 leading-40 whitespace-nowrap">
            전체삭제
          </Pressable>
          <span aria-hidden className="mt-1 h-21 w-1 shrink-0 bg-[#e6e6e6]" style={{ marginLeft: u(17), marginRight: u(13) }} />
          <Pressable shape="rect" data-testid="search-recent-autosave" className="h-40 leading-40 whitespace-nowrap">
            자동저장 끄기
          </Pressable>
        </div>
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

/**
 * 광고 카드: 그림 한 장(AD 표시 포함)을 카드 바탕으로 깐다. 모서리는 다른 카드와 같이 20.
 * 그림을 자식으로 넣으면 누름 표시가 그림 밑에 깔려 안 보이므로 바탕 그림으로 둔다.
 * 카드 높이 185: t089 x 300 에서 카드 위·아래 끝(반쯤 바뀐 곳)이 376.5 · 561.5. 그림(186)은 위아래 끝의 번진 줄을 반씩 담고 있어
 * 그림 위를 카드 위에 맞추고 남는 아래 1 줄은 잘라 낸다(이러면 다음 카드가 기준처럼 586 에서 시작한다).
 */
const AD_CARD_H = 185

function AdCard({ ad }: { ad: SearchAd }) {
  // 편집에서 고른 사진('img:<id>')은 주소로 바꿔 읽는다. 읽는 동안·지워진 사진이면 흰 카드만(그림 없음)
  const src = useImageSrc(ad.src)
  // 잰 크기가 있으면(기준에서 잘라 온 그림) 잘라 온 자리(x 25)에 제 크기(671 x 186)로 둔다: 카드 왼쪽 끝 24.5 에서 0.5 안.
  // 없으면(편집에서 고른 사진) 카드를 꽉 채워 가운데를 보인다
  const sized = ad.width !== undefined && ad.height !== undefined
  return (
    <Editable onEdit={openAdSheet}>
      <Pressable
        shape="rect"
        data-testid="search-ad"
        className="block overflow-hidden bg-white bg-no-repeat"
        style={{
          ...cardBox,
          height: u(AD_CARD_H),
          backgroundImage: src ? `url(${src})` : undefined,
          backgroundSize: sized ? `${u(ad.width ?? 0)} ${u(ad.height ?? 0)}` : 'cover',
          backgroundPosition: sized ? `${u(25 - CARD_LEFT)} 0` : 'center',
        }}
      >
        <span className="sr-only">{ad.label}</span>
      </Pressable>
    </Editable>
  )
}

/*
 * 추천 이모티콘 스타일(586 부터).
 *   제목 27.5u 600(명세), 시작 55, 줄중심 카드 위 + 47
 *   칸: 위 = 카드 위 + 92(678), 168 x 167, x 54.5 + 184k, 모서리 10(그림에 칸 바탕·모서리가 들어 있다)
 *   이름: 25.5u(textfit 25.6) #0a0a0a, 칸 가운데 정렬, 첫 줄 줄중심 = 칸 위 + 198(876), 줄 34(둘째 줄 잉크 898..920)
 *     이름 상자 폭 = 칸 간격 184: 기준 4번 "MD추천 이모티"(잉크 161)가 한 줄에 들어가고 "콘"이 다음 줄로 갔다
 *   4번 칸이 카드 오른쪽 끝에서 잘린다 → 카드가 칸 줄을 자른다. 가로로 미는지는 미확인이라 밀리지 않게 두었다
 *     (4번 칸 그림이 보인 만큼만 있어 밀면 빈 곳이 드러난다)
 */
const TILE_PITCH = 184
const TILE_W = 168

/** 그림이 없는 칸(편집에서 그림을 뺀 칸, 사진을 읽는 동안)의 회색 자리. 기준에 없는 모습이라 정한 값(결과 사진 자리표시와 같은 색) */
const TILE_EMPTY_BG = '#e5e5e5'

function EmoticonStyleCard({ styles }: { styles: EmoticonStyle[] }) {
  return (
    <Editable onEdit={openEmoticonSheet}>
      <section className="relative overflow-hidden bg-white pt-92 pb-24" style={cardBox} data-testid="search-emoticon-styles">
        <CardTitle semibold>추천 이모티콘 스타일</CardTitle>
        <div className="flex" style={{ marginLeft: u(54.5 - CARD_LEFT - (TILE_PITCH - TILE_W) / 2) }}>
          {styles.map((s) => (
            <Pressable key={s.key} shape="rect" data-testid={`search-emoticon-${s.key}`} className="flex shrink-0 flex-col" style={{ width: u(TILE_PITCH) }}>
              <TileImage image={s.image} imageWidth={s.imageWidth} />
              <span className="mt-14 block text-center fs-25.5 leading-34 text-[#0a0a0a]">{s.label}</span>
            </Pressable>
          ))}
        </div>
      </section>
    </Editable>
  )
}

/**
 * 칸 그림. 기준에서 잘라 온 그림(자산 경로)은 제 폭(imageWidth, 없으면 칸 폭)으로 그대로 — 평소 화면이 기준과 같게.
 * 편집에서 고른 사진('img:<id>')은 칸(168 x 167)을 꽉 채워 자른다(사진의 비율은 제각각이라).
 */
function TileImage({ image, imageWidth }: { image: string; imageWidth?: number }) {
  const src = useImageSrc(image || undefined)
  const picked = isImageRef(image)
  return (
    <span className="mx-auto block h-167 w-168 overflow-hidden r-10" style={src ? undefined : { backgroundColor: TILE_EMPTY_BG }}>
      {src && (
        <img
          src={src}
          alt=""
          draggable={false}
          className={`block h-167 max-w-none ${picked ? 'object-cover' : ''}`}
          style={{ width: u(picked ? TILE_W : (imageWidth ?? TILE_W)) }}
        />
      )}
    </span>
  )
}
