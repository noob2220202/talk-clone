import { Editable } from "@/components/edit/Editable";
import { Pressable } from "@/components/ui/Pressable";
import type { ShopForMe } from "@/screens/shop/home/content";
import { ShopImage } from "@/screens/shop/home/ShopImage";
import { openForMeSheet } from "@/screens/shop/home/shopSheets";
import { ChevronRightIcon } from "@/screens/shop/icons";

/*
 * "매일 새로운 발견, For me"(영상3 f2366~f2373 에서만 봄 — 480p 를 1.5배로 키워 잰 값이라 ±1.5).
 *   앞 구분 띠 8(#f7f7f7, f2366 y 1042..1049) → 제목 32u 굵기 600 #191919(띠 아래 + 70.5 에 줄 가운데, 잉크 왼쪽 x 33)
 *     + 오른쪽 "더보기 >"(잉크 598..684).
 *   칩 줄: 제목 줄 가운데 + 52 에서 시작, 높이 83. 칩 폭은 글자마다 다르다(f2370: 30.5..295.5 · 305.5..567.5 · 584.5..),
 *     바탕은 칩마다 다른 색(#c07186 고른 칩 · #ebe7e8 · #f7f2ed). 글자는 칩 왼쪽 + 80.5 에서 왼쪽 맞춤
 *     (위 줄 "TODAY" 19u 줄 가운데 칩 위 + 23 · 이름 22.75u 굵게 칩 위 + 55.5). 칩 왼쪽 빈 자리에 무엇이 오는지는 영상에서 비어 있었다(미확인).
 *   카드 465x559(칩 아래 22.5, 사이 15, f2370 x 30.5..495.5 · 510.5..): 그림 위에
 *     왼쪽 위 꼬리표 "선공개"(카드 + 30 · + 31, 81x42.5, 반투명 흰 바탕, 21.5u 굵기 500) ·
 *     제목 31.5u 굵게 흰색, 줄 간격 44, 아래 줄 가운데 = 카드 위 + 423.3(아래에 붙는다) ·
 *     노란 "구매하기" 단추(카드 + 30 · 아래 29, 404.5x60, #fee600, 23u 굵기 600).
 *   뒤 구분 띠 8(카드 아래 + 51.5, f2373).
 * 칩·더보기·카드를 누른 장면은 기준에 없다 → 눌림 표시만. 셋째 칩·둘째 카드는 화면 끝에서 잘려 보이는 글자까지만.
 * 카드 그림은 영상에서만 봤다 → 같은 크기·모서리의 빈 자리(편집으로 그림 넣기, COMMON 1.3).
 *   기본 모습은 f2370(다 불러온 뒤)에서 사진만 빈 자리로 바꾼 것: 꼬리표·제목·"구매하기" 단추는 그림이 비어도 그린다
 *   (DealCard 의 LIVE 혜택·재생 단추, 더보기 게임 배너의 흰 글자처럼 빈 자리 위에 그대로).
 *   빈 자리 색은 흰 제목이 읽히게 #767676(총괄 결정 2026-12-11, ShopImage underWhite). 불러오는 중(skeleton)의 회색 카드는 영상 색 #f4f4f4.
 * 불러오는 중 모습(영상3 f2366 · f2368: 회색 카드 + 꼬리표만, 제목·단추 없음 — f2370 에서 사진과 함께 나타남)은
 *   shopPhase=skeleton 플래그일 때만(COMMON 4.4 — 기본 동작으로 재현하지 않는다).
 * f2370 사진 아래쪽 제목 뒤에 색이 바뀌는 띠(카드 1 y 547 · 카드 2 y 597 부터 아래로 짙어짐)가 보이지만 사진과 섞여 있어
 *   띠의 색·투명도를 가려 잴 수 없다 → 만들지 않음(미확인).
 * 제목은 왼쪽 맞춤(f2370 두 카드 모두 카드 + 30 에서 시작). Pressable(button)의 가운데 맞춤을 물려받지 않게 text-left.
 */
const CHIP_TONES = [
  { width: "w-265", gap: "", tone: "bg-[#c07186] text-white" },
  { width: "w-262", gap: "ml-10", tone: "bg-[#ebe7e8] text-ink" },
  { width: "w-265", gap: "ml-17", tone: "bg-[#f7f2ed] text-ink" },
] as const;

export function ForMe({
  forMe,
  skeleton,
}: {
  forMe: ShopForMe;
  skeleton: boolean;
}) {
  const chips = [
    { top: forMe.chip1Top, name: forMe.chip1 },
    { top: forMe.chip2Top, name: forMe.chip2 },
    { top: forMe.chip3Top, name: forMe.chip3 },
  ];
  const cards = [
    { image: forMe.image1, title: forMe.title1 },
    { image: forMe.image2, title: forMe.title2 },
  ];
  return (
    <section data-testid="shop-home-forme">
      <div aria-hidden="true" className="h-8 bg-[#f7f7f7]" />
      <div className="mt-48.5 flex h-44 items-center pr-35 pl-29.5">
        <h2 className="fs-32 leading-44 font-semibold text-ink">
          매일 새로운 발견, For me
        </h2>
        {/* Pressable 은 내용을 span 하나로 감싼다 → 한 줄 배치는 안쪽 span 에서(f2366 "더보기" 잉크 598..661, 꺾쇠 674..684) */}
        <Pressable shape="rect" aria-label="더보기" className="ml-auto">
          <span className="flex items-center fs-22 whitespace-nowrap text-[#555555]">
            더보기
            <ChevronRightIcon className="ml-12 h-15 w-8" />
          </span>
        </Pressable>
      </div>
      <Editable onEdit={openForMeSheet} label="For me">
        <div>
          <div className="mt-30 flex h-83 overflow-hidden pl-30">
            {chips.map((chip, i) => (
              <Pressable
                key={i}
                shape="rect"
                aria-label={chip.name}
                className={`flex h-83 shrink-0 flex-col justify-start rounded-full pl-80.5 text-left ${CHIP_TONES[i].width} ${CHIP_TONES[i].gap} ${CHIP_TONES[i].tone}`}
              >
                <span className="mt-9.5 block h-27 fs-19 leading-27 whitespace-nowrap">
                  {chip.top}
                </span>
                <span className="mt-0.5 block h-38 fs-22.75 leading-38 font-bold whitespace-nowrap">
                  {chip.name}
                </span>
              </Pressable>
            ))}
          </div>
          <div className="mt-22.5 flex gap-15 overflow-hidden pl-30">
            {cards.map((card, i) => (
              <ForMeCard
                key={i}
                index={i}
                image={card.image}
                title={card.title}
                label={forMe.label}
                skeleton={skeleton}
              />
            ))}
          </div>
        </div>
      </Editable>
      <div aria-hidden="true" className="mt-51.5 h-8 bg-[#f7f7f7]" />
    </section>
  );
}

function ForMeCard({
  index,
  image,
  title,
  label,
  skeleton,
}: {
  index: number;
  image: string;
  title: string;
  label: string;
  skeleton: boolean;
}) {
  return (
    <Pressable
      shape="rect"
      aria-label={title || `For me ${index + 1}`}
      data-testid={`shop-forme-card-${index + 1}`}
      className="flex h-559 w-465 shrink-0 flex-col overflow-hidden r-20"
    >
      <span className="relative block h-559 w-465">
        <ShopImage
          src={image}
          skeleton={skeleton}
          className="h-559 w-465"
          placeholder="bg-[#f4f4f4]"
          underWhite
        />
        {label && (
          <span className="absolute top-31 left-30 flex h-42.5 items-center r-10 bg-white/85 px-12.5 fs-21.5 font-medium whitespace-nowrap text-ink">
            {label}
          </span>
        )}
        {!skeleton && title && (
          <span className="absolute right-30 bottom-113.75 left-30 line-clamp-2 fs-31.5 leading-44 font-bold text-left text-white">
            {title}
          </span>
        )}
        {!skeleton && (
          <span className="absolute right-30 bottom-29 left-30 flex h-60 items-center justify-center r-8 bg-[#fee600] fs-23 font-semibold text-ink">
            구매하기
          </span>
        )}
      </span>
    </Pressable>
  );
}
