import { motion } from "motion/react";
import { useEffect, useState, type Ref } from "react";
import { Pressable } from "@/components/ui/Pressable";
import { formatCount, formatWon } from "@/screens/shop/format";
import {
  COUPON_TEXT,
  DISCOUNT_TEXT,
  MAX_BENEFIT_TEXT,
  GRAY_TEXT,
  ORIGINAL_PRICE_TEXT,
  SOCIAL_COUNT_TEXT,
  SOCIAL_TEXT,
  TALKDEAL_TEXT,
} from "@/screens/shop/home/colors";
import type { ShopDeal } from "@/screens/shop/home/content";
import { ShopImage } from "@/screens/shop/home/ShopImage";
import {
  BoltIcon,
  CouponPercentIcon,
  HeartOutlineIcon,
  PlayTriangleIcon,
  ShareCoinIcon,
  ShareIcon,
} from "@/screens/shop/icons";

/*
 * "나를 위한 추천 딜" 의 상품 카드 하나(docs/spec/shop.md 2.6). 스크린샷3 #25·#26 의 네 장에서 잰 값(B = 그림 아랫변):
 *   그림 660x371, 반지름 29(모서리 맞추기 28.5~29) · 이름 줄 가운데 B+39.6(38~40.9) · 값 줄 B+90.6 ·
 *   최대혜택가 줄 = 값 줄 + 41.5 · 사회적 증거 줄 B+144.6(최대혜택가 없음) / 최대혜택가 + 45.8 ·
 *   다음 카드 그림 윗변 = 사회적 증거 줄 + 69.1(없음, 세 장 68~70) / + 73.1(있음, #25 첫 카드)
 * 줄마다 높이를 정해 두고(이름 36 · 값 44 · 최대혜택가 38 · 사회적 증거 40) 그 사이 여백으로 위 간격을 만든다.
 * 이름 25.75u #191919: 네 카드 잉크 폭(565 · 494 · 542 · 487)이 26u 로 그린 폭의 0.991~0.994 배, 잉크 왼쪽 x 33.
 * 꼬리표(해외배송 등)·LIVE 혜택·재생 단추·공유 말풍선은 영상3 카드에서 본 것(꼬리표 자리는 video1 "서울" 꼬리표와 같은 값).
 * 톡딜위크 원 표(영상3 f1775 · f2428): 지름 102, 그림 오른쪽 28 · 아래 29.25 안쪽. 그림은 영상에서만 봐서 회색 자리(편집으로 넣기).
 * 카드·공유·하트를 누른 장면은 기준에 없다 → 눌림 표시만.
 */
type DealCardProps = {
  deal: ShopDeal;
  /** 톡딜위크 원 표 그림(빈 글자면 회색 자리) */
  badgeImage?: string;
  /** 재생 단추가 있는 카드면 그림 상자를 넘겨받아 "화면에 다 들어왔는지" 본다(토스트) */
  mediaRef?: Ref<HTMLSpanElement>;
  /** 사진 자리만 회색, 톡딜위크 원 표 없음(shopPhase=skeleton · shopNextDeals=skeleton) */
  skeleton?: boolean;
};

export function DealCard({
  deal,
  badgeImage = "",
  mediaRef,
  skeleton = false,
}: DealCardProps) {
  const hasMax = deal.maxBenefit > 0;
  return (
    // 다음 카드까지: 최대혜택가 줄이 있으면 53, 없으면 49(사회적 증거 줄 아래 끝에서)
    <article
      data-testid={`shop-deal-${deal.id}`}
      className={`relative flex flex-col ${hasMax ? "pb-53" : "pb-49"}`}
    >
      <Pressable
        shape="rect"
        className="flex flex-col text-left"
        aria-label={deal.name}
      >
        <span
          ref={mediaRef}
          className="relative block h-371 w-full overflow-hidden r-29"
        >
          <ShopImage
            src={deal.image}
            skeleton={skeleton}
            className="size-full"
            placeholder="bg-[#f7f7f7]"
          />
          {deal.live && <LiveTag />}
          {!deal.live && deal.cornerLabel && (
            <CornerLabel text={deal.cornerLabel} />
          )}
          {deal.play && <PlayBadge />}
          {/* 사진을 불러오는 동안에는 원 표도 없다: 쪽갈비 f2388~f2426 은 원 표 자리까지 #f7f7f7(f2400 에서 잼), f2427 에 사진과 함께 나타남.
              (셋째 LIVE 카드는 f2427 에 사진이 아직 회색인데 원 표만 먼저 나타났다 — 원 표는 사진과 따로 들어온다. skeleton 은
              f2388~f2426 의 모습이라 원 표를 감춘다.) LIVE 혜택 표는 그동안에도 보인다(f2404~f2426 셋째 카드) */}
          {deal.badge && !skeleton && (
            <ShopImage
              src={badgeImage}
              className="absolute right-28 bottom-29.25 size-102 rounded-full"
              placeholder="bg-[#e7e7e7]"
            />
          )}
        </span>
        {deal.tag && <DealTag text={deal.tag} dark={deal.tagDark} />}
        <span
          className={`${deal.tag ? "mt-13.5" : "mt-21.5"} block h-36 truncate pl-2 fs-25.75 leading-36 text-ink`}
        >
          {deal.name}
        </span>
        <PriceRow deal={deal} />
        {hasMax && (
          <MaxBenefitRow amount={deal.maxBenefit} label={deal.benefitLabel} />
        )}
      </Pressable>
      <SocialRow deal={deal} afterMax={hasMax} />
    </article>
  );
}

/** 이름 위 꼬리표: 그림 아래 16, 높이 36, 회색 바탕 #f2f2f4 · 글자 20u #4a484b(video1 "서울", 영상3 "해외배송"·"단독" 같은 모양) */
function DealTag({ text, dark }: { text: string; dark: boolean }) {
  if (dark) return <DarkDealTag text={text} />;
  return (
    <span className="mt-16 ml-2 flex h-36 w-fit items-center r-4 bg-[#f2f2f4] px-9.25 fs-20 font-medium text-[#4a484b]">
      {text}
    </span>
  );
}

/**
 * 짙은 꼬리표("내일출발 12/11(금) 발송", 영상3 f2007 헤드스파): x 31.75..284.6 · y 870.4..908.6(높이 38), 그림 아랫변(855.6) + 14.75,
 * 바탕 #191829, 반지름은 480p 라 8 로 둠(미확인). 초록 번개(잉크 44..59) → 첫 낱말 굵은 기울임 22u(잉크 65..147, 굵기 700) →
 * 나머지 19.25u 굵기 600(잉크 155..275). 우리 캡처 잉크 45..58 · 65..146 · 155..275, 이름 줄 928..950(기준 928..951).
 * 첫 낱말과 나머지는 글자의 첫 빈칸에서 나눈다(편집으로 바꾼 글자도 같은 규칙).
 */
function DarkDealTag({ text }: { text: string }) {
  const cut = text.indexOf(" ");
  const head = cut < 0 ? text : text.slice(0, cut);
  const rest = cut < 0 ? "" : text.slice(cut + 1);
  return (
    <span className="mt-14.75 ml-1.75 flex h-38 w-fit items-center r-8 bg-[#191829] pr-8.5 pl-12 whitespace-nowrap text-white">
      <BoltIcon className="h-24 w-16 shrink-0" />
      <span className="ml-3 fs-22 font-bold italic">{head}</span>
      {rest && <span className="ml-10.5 fs-19.25 font-semibold">{rest}</span>}
    </span>
  );
}

/** "LIVE 혜택"(#26 다섯째 카드): 그림 왼쪽 위 14.25 · 15.5, 122x44.25, 반지름 12, #ff0334, 흰 굵은 글자 */
function LiveTag() {
  return (
    <span className="absolute top-15.5 left-14.25 flex h-44.25 w-122 items-center justify-center r-12 bg-[#ff0334] fs-25 font-bold text-white">
      LIVE 혜택
    </span>
  );
}

/**
 * 그림 왼쪽 위 흰 꼬리표("단독", 영상3 f2363 에브리타임): 그림 + 15.5 · + 17, 60x39.5, 반투명 흰 바탕(뒤 사진 색이 비침),
 * 글자 22u 굵기 600 짙은 색(480p 라 #191919 로 둠), 좌우 여백 12.5. 반지름은 잴 수 없어 10(미확인).
 */
function CornerLabel({ text }: { text: string }) {
  return (
    <span className="absolute top-17 left-15.5 flex h-39.5 items-center r-10 bg-white/85 px-12.5 fs-22 font-semibold whitespace-nowrap text-ink">
      {text}
    </span>
  );
}

/**
 * 재생 단추(#26 다섯째 카드): 지름 94 의 반투명 검은 원, 그림 가운데.
 *   원: y 1436 에서 x 312.5..406.5(가운데 359.5), x 360 에서 윗변 1389(가운데 y 1436). 영상3 f2081 포트레도 93~95.
 *   검정 50%: 원 안 #55666d 뒤의 사진 #abcdd7(85/171), #6a696e 뒤 #d1d1d9(106/209) → 둘 다 약 0.5.
 *   흰 세모(PlayTriangleIcon 33x37.5)의 상자 가운데는 원 가운데보다 5.5 오른쪽(x 365) → 가운데 맞춤 + 왼쪽 여백 11.
 */
function PlayBadge() {
  return (
    <span className="absolute top-1/2 left-1/2 flex size-94 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-black/50">
      <PlayTriangleIcon className="ml-11 h-37.5 w-33 shrink-0 text-white" />
    </span>
  );
}

/**
 * 값 줄. 크기가 다른 글자들의 줄 가운데를 맞춘다(#25·#26).
 *   할인형: 할인율 33.5u 굵게 #ec2305 · 값 33.75u 굵게 #191919 · 원가 22u #767676 취소선
 *     (#25 아웃백 잉크 33..93 · 100..250 · 260..358 → 사이 7 · 10)
 *   값만: 값 33.75u 굵게(#25 치즈 케이크 33..165)
 *   톡딜형: "톡딜가" 28.5u 굵게 #0360d6, 값 37.5u(영상3 f1775·f1816 의 글자 높이로 잼, 스크린샷에 없음)
 *   "· 무료배송" 21.25u 굵기 600 #767676: 앞 글자 끝 + 12(#25 165 → 177)
 */
function PriceRow({ deal }: { deal: ShopDeal }) {
  return (
    <span className="mt-11 flex h-44 items-center pl-3 leading-44 whitespace-nowrap">
      {deal.kind === "talkdeal" ? (
        <>
          <span className={`fs-28.5 font-bold ${TALKDEAL_TEXT}`}>톡딜가</span>
          <span className="fs-37.5 font-semibold text-ink">
            {formatWon(deal.price)}
          </span>
          {deal.from && (
            <span className="ml-1.5 fs-37.5 font-semibold text-ink">~</span>
          )}
        </>
      ) : (
        <>
          {deal.kind === "discount" && (
            <span className={`mr-2 fs-33.5 font-bold ${DISCOUNT_TEXT}`}>
              {deal.rate}%
            </span>
          )}
          <span className="fs-33.75 font-bold text-ink">
            {formatWon(deal.price)}
          </span>
          {deal.from && (
            <span className="ml-1.5 fs-33.75 font-bold text-ink">~</span>
          )}
        </>
      )}
      {deal.original > 0 && (
        <span className={`ml-7 fs-22 line-through ${ORIGINAL_PRICE_TEXT}`}>
          {formatWon(deal.original)}
        </span>
      )}
      {deal.freeShipping && (
        <span className={`ml-8 fs-21.25 font-semibold ${GRAY_TEXT}`}>
          · 무료배송
        </span>
      )}
    </span>
  );
}

/**
 * 최대혜택가 줄: "최대혜택가 32,319원" 26.25u 굵게 #ec2305 → % 표(26x22, #ec2305) → 글자 21.75u 굵기 600 #ec2305.
 * #25 치즈 케이크 잉크: 글자 33..262 · 표 279..304 · "쿠폰·페이할인" 311..435(사이 17 · 7).
 */
function MaxBenefitRow({ amount, label }: { amount: number; label: string }) {
  return (
    <span className="mt-0.5 flex h-38 items-center pl-3 leading-38 whitespace-nowrap">
      <span className={`fs-26.25 font-bold ${MAX_BENEFIT_TEXT}`}>
        최대혜택가 {formatWon(amount)}
      </span>
      <CouponPercentIcon className="ml-14 h-22 w-26 shrink-0" />
      {label && (
        <span className={`ml-5.5 fs-21.75 font-semibold ${COUPON_TEXT}`}>
          {label}
        </span>
      )}
    </span>
  );
}

/**
 * 사회적 증거 줄 + 공유·하트.
 *   주문형: 작은 사진 3장(x 32..106) + "2,961개 주문 중이에요"(시작 x 115, #25). 사진은 누가 올린 것인지 알 수 없어 #e7e7e7 자리표시.
 *   구경형: 눈 그림 자리(눈 둘, 잉크 x 33..52 · 55..75 · y 648..669, 영상3 f2201 → 자리표시) + "N명 구경 중이에요"(시작 x 86)
 *   판매형: 쇼핑백 그림 자리(잉크 x 35..64 · y 603..633, 영상3 f1890 → 자리표시) + "지금까지 총 N개 팔렸어요"(시작 x 75)
 *   글자 23u / 400 #848484, 수 부분은 굵기 500 #6a6a6a(#25 "2,961").
 * 공유(x 573..610)·하트(x 647..687)는 글자 줄이 아니라 다음 카드 그림 윗변에서 75 위에 가운데가 있다
 *   (#25 798 ↔ 873 · #26 591 ↔ 666 · 1175 ↔ 1251 · 영상3 f2081 171.5 ↔ 246) → 최대혜택가 줄이 있으면 줄 가운데 − 0.75, 없으면 − 5.
 * 글자 줄 높이: 스크린샷(#25·#26 주문형 네 장)이 우리와 1 안에서 같다(#25 첫 카드: 최대혜택가 줄 윗변 741 → 글자 윗변 789, 48).
 *   영상3 은 모양과 상관없이 4 아래다(도가니 구경형 f1756 · 판매형 f1890 · 주문형 f1936 모두 52, 한우 구경형 f2201 도 같음)
 *   → 기준 순서대로 스크린샷을 따른다(영상 쪽 차이는 docs/spec/shop.md 미확인 목록).
 * 영상3 에서 이 줄의 모양이 바뀐다(도가니: 구경형 → 판매형 f1758 → 주문형 f1898, 사이 2.55초. 위로 올라가며 0.1~0.18초에 사라지고
 *   0.03~0.1초 비었다가 아래에서 올라오며 0.3초에 나타남). 같은 때 다른 카드 줄은 그대로인 경우가 있어(삼겹살 f1898~f1938, 가습기 f2208~f2240)
 *   무엇이 바꾸는지·카드마다 어떤 차례인지 모른다 → 만들지 않고 한 모양으로 둔다(미확인, docs/spec/shop.md 4절).
 * 수가 0 이면 글자를 쓰지 않는다(영상에서 수가 읽히지 않은 카드).
 */
function SocialRow({ deal, afterMax }: { deal: ShopDeal; afterMax: boolean }) {
  const [row, setRow] = useState<HTMLDivElement | null>(null);
  const phase = useShareRewardPhase(row, deal.shareReward > 0);
  return (
    <div
      ref={setRow}
      className={`relative flex h-40 items-center pr-2.5 ${afterMax ? "mt-6.75" : "mt-12"}`}
    >
      {deal.count > 0 && <SocialText deal={deal} />}
      <span
        className={`relative z-10 ml-auto flex items-center gap-35 ${afterMax ? "-translate-y-0.75" : "-translate-y-5"}`}
      >
        <Pressable
          shape="circle"
          circleSize={64}
          aria-label="공유"
          className="flex size-40 items-center justify-center text-ink"
        >
          <span className="relative block size-40">
            <ShareIcon
              className={`size-40 transition-opacity ${shareIconFade(phase)}`}
            />
            {(phase === "coin" || phase === "bubble") && <SpinningCoin />}
          </span>
        </Pressable>
        <Pressable
          shape="circle"
          circleSize={64}
          aria-label="찜"
          className="flex h-38 w-42 items-center justify-center text-ink"
        >
          <HeartOutlineIcon className="h-38 w-42" />
        </Pressable>
        {deal.shareReward > 0 && (
          <ShareRewardBubble
            amount={deal.shareReward}
            shown={phase === "bubble" || phase === "settled"}
          />
        )}
      </span>
    </div>
  );
}

type SharePhase = "share" | "coin" | "bubble" | "settled";
/**
 * 줄이 화면에 다 들어온 뒤 공유 단추가 흐려지기 시작할 때까지(근사). 영상3 세 번: 도가니 74.35초 · 삼겹살 76.70초 · 가습기 82.45초 —
 * 모두 스크롤이 멈추고 0.49 · 0.72 · 0.53초 뒤(73.86 · 75.98 · 81.91초), 줄은 그보다 조금 앞서 다 들어와 있었다 → 0.7초.
 * 삼겹살·가습기는 다른 카드의 아래 줄이 바뀐 바로 그 프레임(f1898 · f2208)에 시작해 같은 박자를 쓰는 듯하나, 박자의 기준은 미확인.
 */
const COIN_AFTER_VISIBLE_MS = 700;
/** 공유 단추가 흐려지기 시작해 동전이 다 보이고 말풍선이 나타나기 시작할 때까지(도가니 0.43초 f1770 → f1796 · 삼겹살 0.42 · 가습기 0.40) */
const BUBBLE_AFTER_COIN_MS = 430;
/** 공유 단추가 흐려지기 시작해 동전이 사라지기 시작할 때까지(도가니 1.68초 f1770 → f1858 · 삼겹살 1.59초 76.70 → 78.29초) */
const SETTLE_AFTER_COIN_MS = 1640;

/**
 * 공유하면 보상이 있는 카드의 한 번뿐인 움직임(영상3 도가니 f1768~f1876 · 삼겹살 f1898~f1942 · 가습기 f2208~f2240 이 같은 차례):
 *   공유 단추가 0.13초에 사라지고(f1770 → f1778) 노란 동전이 0.3초에 걸쳐 나타나 돈다(f1778 → f1796, f1792 옆모습).
 *   말풍선은 동전이 다 나타날 때 0.2초에 걸쳐 나타나(f1796 → f1808) 계속 남는다(f1945 77.48초에도 있음).
 *   동전은 1.2초쯤 더 돌다 사라지고(f1858 → f1862) 공유 단추가 0.2초에 걸쳐 돌아온다(f1862 → f1874).
 */
function useShareRewardPhase(
  target: HTMLElement | null,
  enabled: boolean,
): SharePhase {
  const [phase, setPhase] = useState<SharePhase>("share");
  useEffect(() => {
    if (!enabled || !target) return;
    const timers: ReturnType<typeof setTimeout>[] = [];
    const at = (ms: number, next: SharePhase) =>
      timers.push(setTimeout(() => setPhase(next), COIN_AFTER_VISIBLE_MS + ms));
    // 뿌리(root)를 주지 않으면 화면 기준이고, 본문 스크롤 상자가 잘라 낸 부분은 안 보이는 것으로 친다
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.intersectionRatio >= 1)) return;
        observer.disconnect();
        at(0, "coin");
        at(BUBBLE_AFTER_COIN_MS, "bubble");
        at(SETTLE_AFTER_COIN_MS, "settled");
      },
      { threshold: 1 },
    );
    observer.observe(target);
    return () => {
      observer.disconnect();
      timers.forEach(clearTimeout);
    };
  }, [enabled, target]);
  return phase;
}

/** 공유 단추 그림의 보임: 사라질 때 0.13초, 동전이 사라진 뒤 돌아올 때 0.07초 쉬고 0.2초(f1858 → f1862 → f1874) */
function shareIconFade(phase: SharePhase) {
  if (phase === "share") return "opacity-100";
  if (phase === "settled") return "opacity-100 delay-70 duration-200";
  return "opacity-0 duration-130";
}

/**
 * 도는 동전(지름 44, 공유 단추 가운데에 겹침). 옆모습(가장 좁음)이 f1792 74.71초 · f1816 75.14초 → 0.43초마다 → 한 바퀴 0.85초.
 * 0.13초 쉬고 0.3초에 걸쳐 흐린 데서 진해진다(f1778 → f1796).
 */
function SpinningCoin() {
  return (
    <motion.span
      aria-hidden="true"
      className="absolute -top-2 -left-2 block size-44"
      initial={{ opacity: 0, rotateY: 0 }}
      animate={{ opacity: 1, rotateY: 360 }}
      transition={{
        opacity: { duration: 0.3, delay: 0.13 },
        rotateY: { duration: 0.85, ease: "linear", repeat: Infinity },
      }}
    >
      <ShareCoinIcon className="size-44" />
    </motion.span>
  );
}

function SocialText({ deal }: { deal: ShopDeal }) {
  const count = (
    <span className={`font-medium ${SOCIAL_COUNT_TEXT}`}>
      {formatCount(deal.count)}
    </span>
  );
  if (deal.social === "orders") {
    return (
      <>
        <OrderPhotosPlaceholder />
        <span className={`ml-10 fs-23 leading-40 ${SOCIAL_TEXT}`}>
          {count}개 주문 중이에요
        </span>
      </>
    );
  }
  if (deal.social === "viewers") {
    // 눈 둘(각 20x21, 사이 2.5) 자리: 영상3 f2201 잉크 x 33..52 · 55..75, 글자는 x 86 부터
    return (
      <>
        <span aria-hidden="true" className="ml-3 flex shrink-0 gap-2.5">
          <span className="h-21 w-20 rounded-full bg-[#e7e7e7]" />
          <span className="h-21 w-20 rounded-full bg-[#e7e7e7]" />
        </span>
        <span className={`ml-9.5 fs-23 leading-40 ${SOCIAL_TEXT}`}>
          {count}명 구경 중이에요
        </span>
      </>
    );
  }
  // 쇼핑백(30x31) 자리: 영상3 f1890 잉크 x 35..64 · y 603..633, 글자는 x 75 부터(삼겹살 카드 76)
  return (
    <>
      <span
        aria-hidden="true"
        className="ml-5 h-31 w-30 shrink-0 r-6 bg-[#e7e7e7]"
      />
      <span className={`ml-9.5 fs-23 leading-40 ${SOCIAL_TEXT}`}>
        지금까지 총 {count}개 팔렸어요
      </span>
    </>
  );
}

/** 주문한 사람들의 작은 사진 3장(겹침) 자리. x 32..106, 높이 30. 겹친 곳은 흰 테두리로 나눈다 */
function OrderPhotosPlaceholder() {
  return (
    <span aria-hidden="true" className="ml-2 flex shrink-0">
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          className={`size-30 r-6 bw-1.5 border-white bg-[#e7e7e7] ${i > 0 ? "-ml-8" : ""}`}
        />
      ))}
    </span>
  );
}

/**
 * "공유하면 최대 567원" 말풍선(영상3 f1890 도가니): x 432.5..630.5 · y 651.3..696.5(높이 45), 끝이 반원(모서리를 반지름 22.5 원에 맞춤),
 * 바탕 #424242(f1890 · f1931 · f1945 가운데 색), 글자 19u 굵기 600 흰색(잉크 451..612 · 664..681, 좌우 여백 17.5), 금액은 노랑.
 * 꼬리: 끝 (591.5, 642.8) · 높이 8.5 · 몸통에 닿는 폭 20(y 645 · 647 · 649 에서 폭 7.5 · 11 · 15) → 공유 단추 가운데를 가리킨다.
 * 자리는 공유·하트 묶음 기준: 윗변 = 아이콘 가운데(614) + 37.25, 오른쪽 끝 = 묶음 오른쪽 끝(687) − 56.5.
 * 다음 카드 그림 위로 겹쳐 그려진다(f1890 아랫변 696.5 > 다음 그림 윗변 688) → 묶음에 z-10.
 */
function ShareRewardBubble({
  amount,
  shown,
}: {
  amount: number;
  shown: boolean;
}) {
  return (
    <span
      className={`pointer-events-none absolute top-57.25 right-56.5 z-10 flex h-45 items-center rounded-full bg-[#424242] px-17.5 fs-19 font-semibold whitespace-nowrap text-white transition-opacity duration-200 ${shown ? "opacity-100" : "opacity-0"}`}
    >
      <svg
        viewBox="0 0 20 9"
        aria-hidden="true"
        className="absolute -top-8.5 right-29 h-9 w-20 text-[#424242]"
      >
        <path d="M0 9 L8.6 0.9 Q10 -0.3 11.4 0.9 L20 9 Z" fill="currentColor" />
      </svg>
      공유하면 최대&nbsp;
      <span className="text-[#ffe14a]">{formatWon(amount)}</span>
    </span>
  );
}
