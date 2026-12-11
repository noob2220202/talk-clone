import { Editable } from '@/components/edit/Editable'
import { Pressable } from '@/components/ui/Pressable'
import { u } from '@/lib/u'
import type { GameBanner } from '@/screens/more/content'
import { GameSearchIcon, PlayersIcon, SectionChevronIcon } from '@/screens/more/gameIcons'
import { ImageSlot } from '@/screens/more/ImageSlot'
import { openGameSheet } from '@/screens/more/moreSheets'
import { useGame } from '@/screens/more/useMoreContent'

/*
 * 게임 칩(/more?tab=game). 기준: 영상3 f3013(k073, 스크린샷 없음 → ±2). 명세: docs/spec/more.md 4절.
 * 배너·게임 그림은 영상에만 있어 같은 크기·모서리의 빈 자리(편집 모드에서 그림을 넣는다). 글·장르는 content.ts.
 * 배너 빈 자리는 그 위 흰 이름·소개가 읽히게 #767676(총괄 결정 2026-12-11). 게임 아이콘·게임 카드 빈 자리는 #e9e9e9 그대로
 *   (아이콘 위에는 글자가 없고, 카드의 사람 수 표는 제 바탕 #6f6c64 위에 글자가 있다).
 * 배너를 옆으로 넘기는 모습은 자료에 없어 넘기지 않는다(쪽 표시만). 누른 결과도 자료에 없어 눌림 표시만 한다.
 *
 * 세로(본문 시작 251): 배너 251..952(높이 701, 폭 525, 모서리 22, 둘째 배너 x 571 부터 화면 끝에 걸침)
 *   → 쪽 표시 970.5..980.5 → 하늘색 칸 1011 부터: 제목 줄 가운데 1084.5 · 장르 줄 1134.5..1194.5 · 게임 카드 1224 부터
 *   (하단 탭 1467 아래로 이어진다 → 아래 모서리는 보이지 않으므로 둥글리지 않고 하단 탭 위에서 끝낸다)
 * 바탕: x 12 에서 잼 — 흰색 311 까지, 411 에서 #f7f7f7. 하늘색 칸은 1013 #d4eeff → 1226 #e5f2fa → 1394 #f6f6f6.
 */
const PAGE_BG = `linear-gradient(to bottom, #ffffff ${u(60)}, #f7f7f7 ${u(160)})`
const SECTION_BG = `linear-gradient(to bottom, #d4eeff ${u(2)}, #e5f2fa ${u(215)}, #f6f6f6 ${u(383)})`

/**
 * 도는 원이 사라진 뒤 그려지는 차례(영상3, 플래그 moreGameStage 로만 보인다. 기본은 다 그려진 모양).
 *   blank   f2998~f3001: 바탕(PAGE_BG)만, 본문 251..1467 을 채운다(f2998 y 300 #fdfdfd, y 800 #f6f6f6)
 *   partial f3002: 배너·쪽 표시·제목은 있고 배너의 게임 아이콘이 아직 없다(f3004 에 나타남).
 *           장르는 "전체" 하나뿐, 게임 카드는 그림이 아직 안 들어와 #f6f6f6 에 양옆 2 너비 #ededed 선
 *           (x 30..31, 689..690 — f3002 y 1400 에서 잼), 사람 수 표가 없다(f3007 에 칩과 함께 나타남).
 */
export type GameStage = 'blank' | 'partial'

export function GameView({ stage }: { stage?: GameStage }) {
  const game = useGame()
  if (stage === 'blank') return <div data-testid="more-game" data-stage="blank" className="h-1216" style={{ backgroundImage: PAGE_BG }} />
  const partial = stage === 'partial'
  return (
    <div data-testid="more-game" data-stage={stage} style={{ backgroundImage: PAGE_BG }}>
      {/* 배너를 모두 지우면 배너 줄과 쪽 표시를 그리지 않는다(데이터가 없는 구역, ARCHITECTURE 10.1). 시트는 아래 "인기 게임" 칸으로도 열린다 */}
      {game.banners.length > 0 && (
        <>
          <Editable onEdit={openGameSheet} label="게임 배너">
            <div data-testid="more-game-banners" className="flex gap-16 overflow-hidden pl-30">
              {game.banners.map((banner, i) => (
                <BannerCard key={i} banner={banner} hideIcon={partial} />
              ))}
            </div>
          </Editable>
          <BannerDots count={game.dotCount} />
        </>
      )}
      <Editable onEdit={openGameSheet} label="인기 게임">
        {/*
          제목까지의 52.5 는 칸의 안쪽 여백으로 둔다. 첫 자식의 바깥 여백(margin)으로 두면 칸의 여백(30.5)과 겹쳐
          (margin collapse) 하늘색 칸이 1011 이 아니라 1033 에서 시작했다.
        */}
        <section className="mt-30.5 pt-52.5" style={{ backgroundImage: SECTION_BG }} aria-label={game.sectionTitle}>
          {/* 잉크 32..421 × 1069..1098, 31 중간 굵기, 줄 가운데 1084.5. 꺾쇠 잉크 435(글자 끝에서 14) */}
          <Pressable shape="rect" className="ml-30 flex items-center text-left text-ink">
            <span className="flex items-center">
              <span className="fs-31 leading-42 font-medium">{game.sectionTitle}</span>
              <span className="ml-12">
                <SectionChevronIcon />
              </span>
            </span>
          </Pressable>
          <GenreChips genres={partial ? game.genres.slice(0, 1) : game.genres} />
          <div className="relative mx-30 mt-29.5 h-243 overflow-hidden rounded-t-22">
            {partial ? (
              <span className="absolute inset-0 border-x-2 border-[#ededed] bg-[#f6f6f6]" />
            ) : (
              <>
                <ImageSlot src={game.card.image} className="absolute inset-0 size-full" testId="more-game-card-image" />
                {/* 표: 50..256 × 1243.5..1278.5, 바탕은 그림 위에서 잰 색 #6f6c64(투명도 미확인이라 잰 색 그대로). 글을 비우면 표를 그리지 않는다 */}
                {game.card.players !== '' && (
                  <span className="absolute top-19.5 left-20 flex h-35 items-center rounded-full bg-[#6f6c64] pr-8.5 pl-12 text-[#fbfaf3]">
                    <PlayersIcon />
                    <span className="ml-5 fs-21 leading-28 font-semibold whitespace-nowrap">{game.card.players}</span>
                  </span>
                )}
              </>
            )}
          </div>
        </section>
      </Editable>
    </div>
  )
}

/**
 * 배너 한 장(카드 왼쪽 위 기준): BEST 표 (16,17) 65x37 #f3551b · 게임 아이콘 (30,548) 46x46 모서리 10
 *   · 이름 29 굵게 흰색(잉크 시작 +88, 대문자 잉크 810..830 → 아이콘과 가운데 맞춤)
 *   · 소개 27 굵기 600 흰색, 줄 간격 33.5, 첫 줄 가운데 +620.5(잉크 860..883) · "플레이" 단추 (378,609) 116x58 모서리 15,
 *     바탕은 그림 위에서 잰 색 #54595d, 글 23.5 굵기 600 흰색
 */
function BannerCard({ banner, hideIcon }: { banner: GameBanner; hideIcon: boolean }) {
  return (
    <div className="relative h-701 w-525 shrink-0 overflow-hidden r-22 text-white">
      {/* 그림 위에 흰 이름·소개가 얹힌다 → 그림이 없으면 빈 자리 #767676(총괄 결정, ImageSlot) */}
      <ImageSlot src={banner.image} className="absolute inset-0 size-full" underWhite />
      {banner.best && (
        <span className="absolute top-17 left-16 flex h-37 w-65 items-center justify-center rounded-full bg-[#f3551b] fs-19.5 leading-none font-semibold">
          BEST
        </span>
      )}
      <span className="absolute top-548 left-30 flex items-center">
        {hideIcon ? <span className="size-46 shrink-0" /> : <ImageSlot src={banner.icon} className="size-46 shrink-0 r-10" />}
        <span className="ml-10.5 max-w-300 truncate fs-29 leading-40 font-bold">{banner.title}</span>
      </span>
      <p className="absolute top-603.75 left-30.5 line-clamp-2 w-339.5 fs-27 leading-33.5 font-semibold whitespace-pre-line">{banner.description}</p>
      <Pressable shape="rect" className="absolute top-609 left-378 flex h-58 w-116 items-center justify-center r-15 bg-[#54595d] fs-23.5 leading-none font-semibold">
        플레이
      </Pressable>
    </div>
  )
}

/** 쪽 표시(970.5..980.5): 지금 쪽 26x10 알약 #191919, 나머지 지름 10 #949494, 사이 11 → 5개면 x 306..415 */
function BannerDots({ count }: { count: number }) {
  return (
    <span data-testid="more-game-dots" aria-hidden="true" className="mt-18.5 flex justify-center gap-11">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={`h-10 r-5 ${i === 0 ? 'w-26 bg-ink' : 'w-10 bg-[#949494]'}`} />
      ))}
    </span>
  )
}

/**
 * 장르 줄(1134.5..1194.5): 돋보기 흰 원 60 (x 31) → 10 띄고 칩(높이 60, 모서리 30, 사이 11).
 *   칩 폭: 검은 칩 "전체" 가 밝기 가운데 값에서 100.7..193.0(92.3), 흰 칩은 시작점 간격이 102.5~103.7(평균 102.9) → 폭 약 92 = 글자 46 + 여백 46.
 *   글자 잉크는 칩 왼쪽 끝에서 24.3, 오른쪽 끝까지 25 로 거의 가운데다. 이 앱 글꼴은 잉크가 글자 칸 안에서 1 오른쪽에 그려져 왼쪽 24·오른쪽 22 로 둔다.
 * 첫 칩이 선택된 모양(#191919 바탕 흰 글자 25 중간 굵기), 나머지는 흰 바탕 #191919 글자 25 보통 굵기. 글자는 칩 가운데보다 1.5 위.
 * 칩을 누른 결과는 자료에 없어 선택이 바뀌지 않는다.
 */
function GenreChips({ genres }: { genres: string[] }) {
  return (
    <div className="mt-29 flex items-center overflow-hidden pl-31">
      <Pressable shape="circle" circleSize={60} aria-label="게임 검색" className="size-60 shrink-0 rounded-full bg-white">
        <GameSearchIcon />
      </Pressable>
      <span className="ml-10 flex gap-11">
        {genres.map((genre, i) => (
          <Pressable
            key={i}
            shape="rect"
            className={`flex h-60 shrink-0 items-center r-30 pr-22 pb-3 pl-24 fs-25 leading-36 ${i === 0 ? 'bg-ink font-medium text-white' : 'bg-white text-ink'}`}
          >
            {genre}
          </Pressable>
        ))}
      </span>
    </div>
  )
}
