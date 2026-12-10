import { useLayoutEffect, useRef } from 'react'
import { Editable } from '@/components/edit/Editable'
import { useImageSrc } from '@/data/images'
import { u } from '@/lib/u'
import type { EmojiContent, PhotoSlot } from '@/screens/room-extras/content'
import { editEmojiContent } from '@/screens/room-extras/editSheets'
import { CircleArrowIcon, LockIcon, MiniRowIcon, PlusIcon, RefreshIcon, ReturnIcon, SearchIcon, TinyChevron } from '@/screens/room-extras/emojiIcons'

/*
 * 이모티콘 패널의 네 탭 내용. 좌표는 탭 내용 칸(패널 위 110 부터) 기준 u = 패널 좌표 − 110 (video2, ±2u).
 * 이모티콘·캐릭터 그림은 선명한 근거가 없어 회색 자리표시로 두고, 편집 모드에서 사진을 넣을 수 있다.
 */

type TabProps = { content: EmojiContent }

/** 그림 한 칸: 넣은 그림이 있으면 그 그림(비율 유지), 없으면 회색 둥근 자리표시 */
function Slot({ slot, size, radius = 16 }: { slot?: PhotoSlot; size: number; radius?: number }) {
  const src = useImageSrc(slot?.image)
  return src ? (
    <img src={src} alt="" className="object-contain" style={{ width: u(size), height: u(size) }} draggable={false} />
  ) : (
    <span className="block bg-[#efefef]" style={{ width: u(size), height: u(size), borderRadius: u(radius) }} aria-hidden />
  )
}

/**
 * E1 묶음 줄(@24.3, 탭 내용 기준 9.5..83.5): 칸 78x74 간격 90, 고른 칸 #f4f4f4 모서리 16, 묶음 뒤 "+"(간격 88.5).
 * 기준은 고른 묶음(다섯째)이 가운데 x 372 에 오게 가로로 밀려 있다: 맨 앞 칸은 반쯤 잘리고(가운데 12), "+"(640.5) 뒤에 칸이 하나 더 잘려 보인다.
 * 그 칸이 무엇인지는 미확인이라 그리지 않고, 그만큼(한 칸 90) 빈 자리만 둬서 같은 만큼 밀 수 있게 한다
 * (빈 자리가 없으면 내용이 줄보다 좁아 밀리지 않고 모든 칸이 27 오른쪽에 섰다).
 */
function PackRow({ content }: TabProps) {
  const rowRef = useRef<HTMLDivElement>(null)
  const { selectedPack } = content
  useLayoutEffect(() => {
    const el = rowRef.current
    if (!el) return
    el.scrollLeft = (Math.max(0, 39 + 90 * selectedPack - 372) * el.clientWidth) / 720
  }, [selectedPack])
  return (
    <div ref={rowRef} className="absolute inset-x-0 top-9.5 flex h-74 overflow-x-auto pr-90">
      {content.packs.map((p, i) => (
        <span key={i} className={`relative mr-12 flex h-74 w-78 shrink-0 items-center justify-center r-16 ${i === selectedPack ? 'bg-[#f4f4f4]' : ''}`}>
          <Slot slot={p} size={56} />
          {i === 0 && content.newPackDot && <span className="absolute top-16 left-57 size-8 rounded-full bg-[#ee4508]" aria-hidden />}
        </span>
      ))}
      <span className="-ml-1.5 flex h-74 w-78 shrink-0 items-center justify-center" aria-label="이모티콘 추가" role="img">
        <PlusIcon />
      </span>
    </div>
  )
}

/** E1 이모티콘(@24.3): 묶음 줄 · 이름 줄(크기 22, 잉크 31·205 — textfit) · 격자 4칸 180 x 135.5 */
export function EmoticonTab({ content }: TabProps) {
  return (
    <Editable label="이모티콘 탭" testId="room-extras-emoji-edit" onEdit={() => editEmojiContent(content, 'emoticon')}>
      <div className="absolute inset-0 overflow-y-auto" data-testid="room-extras-emoji-emoticon">
        <PackRow content={content} />
        {/* @24.3 잉크: 이름 31..195, 만든 곳 205..263, > 270..278 x 1163..1176 */}
        <div className="absolute top-133.5 left-30 flex h-0 items-center gap-6 whitespace-nowrap">
          <span className="fs-22 font-semibold text-[#171717]">{content.packTitle}</span>
          <span className="flex items-center gap-6 fs-22 text-[#626262]">
            {content.packMaker}
            <TinyChevron color="#626262" w={9} h={14} />
          </span>
        </div>
        <div className="absolute top-164.75 left-0 grid w-720 grid-cols-4 pb-40">
          {content.emoticons.map((e, i) => (
            <span key={i} className="flex h-135.5 items-center justify-center">
              <Slot slot={e} size={112} radius={20} />
            </span>
          ))}
        </div>
      </div>
    </Editable>
  )
}

const CHIP_TEXT = 'fs-24.5 text-[#1a1a1a]'

/** E2 검색(@29.0): 띠 29.5..602.5 x 26.5..98.5 · 검색 동그라미 지름 71 · 키워드 칩 높이 46 · 미리보기 카드 30..690 x 255.5..391.5 */
export function SearchTab({ content }: TabProps) {
  return (
    <Editable label="검색 탭" testId="room-extras-emoji-edit" onEdit={() => editEmojiContent(content, 'search')}>
      <div className="absolute inset-0 overflow-y-auto" data-testid="room-extras-emoji-search">
        {/* 띠(@28.4~30.0 같은 값): 테두리 바깥 29.5..602.5 x 1064..1136, 둥근 끝 반지름 36(1075 줄에서 40/593) */}
        <div className="absolute top-26.5 left-29.5 h-72 w-573 r-36 bw-1.5 border-[#e0e2e4] bg-[#ecf7fe]" />
        <span className="absolute top-45.5 left-65">
          <LockIcon />
        </span>
        {/* 글자 잉크(@29.0): 띠 글 103..372 x 1089..1112 · 자주 사용하는 키워드 60..247 x 1166..1189 · 많이 검색하는 이모티콘 60..271 x 1482..1505 */}
        <span className="absolute top-65 left-102 flex h-0 items-center fs-25 font-bold whitespace-nowrap text-[#1a1a1a]">{content.searchPromo}</span>
        <span className="absolute top-56.5 left-569">
          <TinyChevron color="#717a85" />
        </span>
        <span className="absolute top-26.5 left-618 flex size-71 items-center justify-center rounded-full bw-1.5 border-[#e0e0e0] bg-white" aria-label="검색" role="img">
          <SearchIcon />
        </span>
        <span className="absolute top-142 left-31 flex h-0 items-center fs-25 font-bold whitespace-nowrap text-[#1a1a1a]">자주 사용하는 키워드</span>
        <div className="absolute top-184.5 left-0 flex h-46 w-620 gap-12 overflow-x-auto pl-30">
          {content.keywords.map((k, i) => (
            <span
              key={i}
              className={`flex h-46 shrink-0 items-center r-23 bw-1.5 px-21.5 whitespace-nowrap ${CHIP_TEXT} ${i === 0 ? 'border-[#9d9d9d]' : 'border-[#e2e2e2]'}`}
            >
              {k}
            </span>
          ))}
        </div>
        <span className="absolute top-184.5 left-580 h-46 w-40 bg-linear-to-r from-transparent to-[#fdfdfd]" aria-hidden />
        <span className="absolute top-177.5 left-629.5 flex size-60 items-center justify-center rounded-full bw-1.5 border-[#e0e0e0] bg-white" aria-label="키워드 새로 고침" role="img">
          <RefreshIcon />
        </span>
        <div className="absolute top-255.5 left-30 h-136 w-660 r-20 bg-[#f5f5f5]">
          {[132, 245, 360, 487].map((cx, i) => (
            <span key={cx} className="absolute top-25" style={{ left: u(cx - 30 - 42) }}>
              <Slot slot={content.previews[i]} size={84} radius={12} />
            </span>
          ))}
          {/* 더보기(@29.0): 동그라미 선 가운데 지름 34, 가운데 (594,1347) · 글자 잉크 566..621 x 1369..1388 */}
          <span className="absolute top-35 left-545">
            <CircleArrowIcon />
          </span>
          <span className="absolute top-86 left-514 flex h-0 w-100 items-center justify-center fs-22 whitespace-nowrap text-[#505052]">더보기</span>
        </div>
        <span className="absolute top-458 left-32 flex h-0 items-center fs-25 font-bold whitespace-nowrap text-[#1a1a1a]">많이 검색하는 이모티콘</span>
        <div className="absolute top-498.5 left-30 h-136 w-660 r-20 bg-[#f4f4f4]" />
        <div className="absolute top-634.5 h-40 w-1" aria-hidden />
      </div>
    </Editable>
  )
}

const MINI_ROW: { x: number; icon: 'recent' | 'sparkle' | 'gift' | 'settings' | 'delete' | 'face' | 'plus' }[] = [
  { x: 55.5, icon: 'recent' },
  { x: 145.5, icon: 'sparkle' },
  { x: 236, icon: 'face' },
  { x: 326, icon: 'face' },
  { x: 418, icon: 'gift' }, // 선물 칸 52 폭(392..444, 빨간 점 포함) — 상자 가운데 416
  { x: 505.5, icon: 'plus' },
  { x: 595, icon: 'settings' },
  { x: 672.5, icon: 'delete' },
]
/**
 * 미니 탭 조합 카드 자리(왼쪽, 위, 높이) — 왼쪽 열 30..351, 오른쪽 열 369..690.
 * @26.5 x 560·60 세로 밝기 반값: 위 1210.0 · 1326.5 · 1443.9 · 1561.5(넷째는 아래가 잘림), 아래 1311.9 · 1428.5 · 1546.2 → 높이 102
 */
const MINI_CARDS: [number, number, number][] = [
  [30, 172.5, 102],
  [369, 172.5, 102],
  [30, 289, 330],
  [369, 289, 102],
  [369, 406.5, 102],
  [369, 524, 102],
]

/** E3 미니(@26.5): 아이콘 줄 가운데 47 · "추천 미니 조합" 130.5 · 조합 카드 · 아래 전체|조합 토글 · ↵ */
export function MiniTab({ content }: TabProps) {
  return (
    <Editable label="미니 탭" testId="room-extras-emoji-edit" onEdit={() => editEmojiContent(content, 'mini')}>
      <div className="absolute inset-0" data-testid="room-extras-emoji-mini">
        <div className="absolute inset-0 overflow-y-auto">
          <span className="absolute top-10.5 left-108 h-72 w-76 r-16 bg-[#f4f4f4]" aria-hidden />
          {MINI_ROW.map(({ x, icon }) => (
            <span key={x} className="absolute top-47 flex h-0 w-0 items-center justify-center" style={{ left: u(x) }} aria-hidden>
              {icon === 'face' ? (
                <span className="block size-44 shrink-0 rounded-full bg-[#e6e6e6]" />
              ) : icon === 'plus' ? (
                <span className="shrink-0">
                  <PlusIcon size={42} />
                </span>
              ) : (
                <span className="shrink-0">
                  <MiniRowIcon name={icon} />
                </span>
              )}
            </span>
          ))}
          <span className="absolute top-130.5 left-30 flex h-0 items-center fs-22 font-semibold whitespace-nowrap text-[#1a1a1a]">추천 미니 조합</span>
          {MINI_CARDS.map(([x, y, h], i) => (
            <span key={i} className="absolute flex w-321 items-center justify-center r-20 bg-[#f5f5f5]" style={{ left: u(x), top: u(y), height: u(h) }}>
              {content.miniCombos[i]?.image && <Slot slot={content.miniCombos[i]} size={Math.min(h - 20, 280)} />}
            </span>
          ))}
          <div className="absolute top-621.5 h-40 w-1" aria-hidden />
        </div>
        {/*
          @26.5 토글(밝기): 테두리 선 가운데 위 1489.2 · 아래 1562.9(바깥 1488.5..1563.5), 오른쪽 484.5 → 234..485 · 높이 75.
          테두리 진하기(선을 가로질러 바탕보다 어두운 양)가 위 51 · 아래 58 로 ↵ 동그라미(#e8e8e8 1.5, 22)의 두 배 남짓 → #d5d5d5 1.5(맞춤값)
          "전체" 잉크 281..319(가운데 300) · 검은 알약 360.9..480.5 x 1494.9..1558.0(높이 63) · "조합" 잉크 399..440 → 글자 크기 23(textfit 22.9)
        */}
        <div className="absolute top-451 left-234 h-75 w-251 r-37.5 bw-1.5 border-[#d5d5d5] bg-white" aria-hidden />
        <span className="absolute top-489 left-237 flex h-0 w-128 items-center justify-center fs-23 text-[#1a1a1a]">전체</span>
        <span className="absolute top-457.5 left-361 flex h-63 w-119.5 items-center justify-center r-31.5 bg-[#1c1c1c] fs-23 text-white">조합</span>
        <span className="absolute top-451.5 left-629 flex size-74 items-center justify-center rounded-full bw-1.5 border-[#e8e8e8] bg-white" aria-label="보내기" role="img">
          <ReturnIcon />
        </span>
      </div>
    </Editable>
  )
}

/** E4 발견(@27.4): 칩 15.5..76.5(굿즈 고름) · 광고 그림 143..326 x 220.5..403.5 · 두 줄 글(크기 32) · 노란 단추 373.5..561.5 x 326.5..403.5 */
export function DiscoverTab({ content }: TabProps) {
  const art = useImageSrc(content.discoverImage)
  return (
    <Editable label="발견 탭" testId="room-extras-emoji-edit" onEdit={() => editEmojiContent(content, 'discover')}>
      <div className="absolute inset-0" data-testid="room-extras-emoji-discover">
        {/* @27.4 칩 바깥 가장자리(밝기 반값): 굿즈 29.8..156.2(진한 테두리 2.5) · 추천 167.3..258.3 · 랭킹 270.2..361.5 · 월요일 무료 373.5..539.4,
            글자 잉크 1073..1094(칩 가운데보다 0.5 아래) · 굿즈 글자 88..131, 나머지 칩은 바깥에서 잉크까지 약 24 */}
        <div className="absolute top-15.5 left-30 flex h-61 gap-11.5 whitespace-nowrap">
          {content.discoverChips.map((c, i) => (
            <span
              key={i}
              className={`relative flex h-61 shrink-0 items-center r-30.5 pt-3 fs-25 text-[#1a1a1a] ${i === 0 ? 'bw-2.5 border-[#1a1a1a] pr-21.25 pl-55' : 'bw-1.5 border-[#e0e0e0] px-21.5'}`}
            >
              {/* 굿즈 칩의 가방 그림(@27.4 44..76 x 1067..1099, 색 그림이라 선명한 근거 없음) → 회색 자리표시 */}
              {i === 0 && <span className="absolute top-11.5 left-11.5 size-32 r-6 bg-[#f3f3f3]" aria-hidden />}
              {c}
            </span>
          ))}
        </div>
        <span className="absolute top-220.5 left-143 block size-183 overflow-hidden r-20 bg-[#f3f3f3]">
          {art && <img src={art} alt="" className="size-full object-cover" draggable={false} />}
        </span>
        <span className="absolute top-239 left-373 flex h-0 items-center fs-32 font-bold whitespace-nowrap text-[#1a1a1a]">{content.discoverLine1}</span>
        <span className="absolute top-284 left-373 flex h-0 items-center fs-32 font-bold whitespace-nowrap text-[#1a1a1a]">{content.discoverLine2}</span>
        <span className="absolute top-326.5 left-373.5 flex h-77 w-188 items-center justify-center r-10 bg-[#ffe400] fs-25 text-[#1a1a1a]">
          {content.discoverButton}
        </span>
      </div>
    </Editable>
  )
}
