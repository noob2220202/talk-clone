/*
 * 쇼핑 홈의 "화면 내용"(상품 사진·이름·가격·숫자). 기본값은 defaults.ts, 편집 모드에서 바꾼 값은 저장소 content 표에 아래 키로 들어간다
 * (화면은 useContent(키, 기본값)로 읽는다. docs/EDITING.md 1절 "화면 내용", docs/api/shop.md).
 * 저장소는 맨 위 꼴(객체인지)만 보므로 여기 sanitize 함수로 칸마다 다시 맞춘다(다른 판의 백업이 들어와도 화면이 죽지 않게).
 * null 은 "이 부분을 숨김"이다(저장소 규칙, docs/api/data.md E3).
 */

export const SHOP_RECENT_KEY = "shop.recent";
export const SHOP_WISH_KEY = "shop.wish";
export const SHOP_PICK_KEY = "shop.pick";
export const SHOP_TODAY_KEY = "shop.today";
export const SHOP_BRAND_KEY = "shop.todayBrand";
export const SHOP_DEALS_KEY = "shop.deals";
export const SHOP_FORME_KEY = "shop.forMe";
export const SHOP_ICONS_KEY = "shop.icons";
export const SHOP_CHIPS_KEY = "shop.chips";

/** 최근 본 상품 카드의 작은 사진 세 장(자산 경로 또는 'img:<id>', 빈 글자면 회색 자리) */
export type ShopRecent = { image1: string; image2: string; image3: string };

/** 찜한 상품 카드: 사진 · 이름(두 줄까지) · 할인율 · 값 */
export type ShopWish = {
  image: string;
  name: string;
  rate: number;
  price: number;
};

/** 오늘의 PICK 첫 카드(사진 + 글자)와 둘째 카드(화면 끝에서 잘림: 보이는 사진 210 x 648 + 글자) */
export type ShopPick = {
  image: string;
  /** "톡딜가" */
  label: string;
  /** 흰 알약 안 취소선 값. 0 이면 알약 없음 */
  original: number;
  price: number;
  /** 노란 "최대혜택가" 줄. 0 이면 줄 없음 */
  maxBenefit: number;
  name: string;
  nextImage: string;
  /** 둘째 카드 위 흰 알약 글자("3,922개 주문"). 빈 글자면 알약 없음 */
  nextBadge: string;
  /** 둘째 카드 사진 아래쪽 말풍선("톡딜위크"). 빈 글자면 없음 */
  nextTag: string;
  nextName: string;
  /** 빨간 "최대혜택가" 알약 뒤 큰 글자(보이는 데까지 "21"). 빈 글자면 줄 없음 */
  nextMaxBenefit: string;
  /** 값 줄 앞 글자("톡딜가") */
  nextLabel: string;
  /** 0 이면 값 없음 */
  nextPrice: number;
  /** 값 줄 " · " 뒤 취소선 글자(보이는 데까지 "30"). 빈 글자면 없음 */
  nextOriginal: string;
};

/** 오늘특가 카드 하나 */
export type ShopTodayItem = {
  id: string;
  image: string;
  /** 그림 폭(u). 0 이면 카드 폭 전체(495). 화면 끝에서 잘린 둘째 카드는 보이는 폭(180)만 그림이 있다 */
  imageWidth: number;
  /** "3,333개 한정" 띠의 수. 0 이면 띠 없음 */
  limit: number;
  name: string;
  /** "판매예정" */
  status: string;
  /** "5,362명이 보고있어요" 의 수 */
  watching: number;
  /** "인당 1개 한정" 꼬리표. 빈 글자면 없음 */
  perPerson: string;
};
export type ShopToday = {
  firstDate: string;
  secondDate: string;
  items: ShopTodayItem[];
};

/** Today's Brand 상품 카드 하나 */
export type ShopBrandItem = {
  id: string;
  image: string;
  /** 그림 아래 분홍 띠("한달 내 최저가"). 빈 글자면 없음 */
  tag: string;
  name: string;
  original: number;
  price: number;
  /** 값 뒤 "~" */
  from: boolean;
  brandPrice: number;
  freeShipping: boolean;
};
export type ShopBrand = {
  coupon: string;
  /** 띠의 남은 시간(초). 탭을 연 때부터 1초에 1씩 준다 */
  countdown: number;
  brand1: string;
  brand1Note: string;
  brand2: string;
  brand2Note: string;
  items: ShopBrandItem[];
};

export type DealKind = "plain" | "discount" | "talkdeal";
export type DealSocial = "orders" | "viewers" | "sold";

/** 나를 위한 추천 딜 카드 하나 */
export type ShopDeal = {
  id: string;
  image: string;
  /** 그림 왼쪽 위 "LIVE 혜택" */
  live: boolean;
  /** 그림 가운데 재생 단추(영상 상품). 이 카드가 처음 다 보이면 데이터 안내 토스트가 뜬다 */
  play: boolean;
  /** 그림 오른쪽 아래 빨간 원 "톡딜위크" 표(영상3 에서만 봄 — 그림은 ShopDeals.badgeImage) */
  badge: boolean;
  /** 그림 왼쪽 위 흰 꼬리표 글자("단독"). 빈 글자면 없음. LIVE 혜택이 켜져 있으면 그것이 먼저다 */
  cornerLabel: string;
  /** 이름 위 꼬리표(해외배송 · 단독 · 내일출발 …). 빈 글자면 없음 */
  tag: string;
  /** 꼬리표 모양: 회색 바탕(gray) / 검은 바탕(dark, "내일출발") */
  tagDark: boolean;
  name: string;
  kind: DealKind;
  /** 할인율(%). kind 가 discount 일 때만 보인다 */
  rate: number;
  price: number;
  from: boolean;
  /** 취소선 원가. 0 이면 없음 */
  original: number;
  freeShipping: boolean;
  /** 최대혜택가. 0 이면 그 줄이 없다 */
  maxBenefit: number;
  /** 최대혜택가 뒤 글자("쿠폰 할인" / "쿠폰·페이할인") */
  benefitLabel: string;
  social: DealSocial;
  count: number;
  /** "공유하면 최대 N원" 말풍선. 0 이면 없음 */
  shareReward: number;
};
export type ShopDeals = {
  items: ShopDeal[];
  /** 톡딜위크 원 표 그림(모든 카드가 같은 그림). 빈 글자면 회색 자리 */
  badgeImage: string;
};

/**
 * 매일 새로운 발견, For me: 추천 딜 몇 개 뒤에 끼우는지 + 칩 세 개(위 줄 작은 글자 · 이름) + 카드 두 장(그림 · 그림 위 제목).
 * label 은 두 카드 왼쪽 위 꼬리표("선공개"), 빈 글자면 없음.
 */
export type ShopForMe = {
  position: number;
  chip1Top: string;
  chip1: string;
  chip2Top: string;
  chip2: string;
  chip3Top: string;
  chip3: string;
  label: string;
  image1: string;
  title1: string;
  image2: string;
  title2: string;
};

/**
 * 아이콘 판 다섯 칸의 이름·그림(자산 경로 또는 'img:<id>', 빈 글자면 그림 자리만 비움)과 톡딜 칸 위 말풍선.
 * 장보기 칸은 두 그림이 번갈아 보인다(groceryIcon 바구니 ↔ groceryIcon2 "Z"). 말풍선이 빈 글자면 말풍선 없음.
 * 판은 늘 보인다(숨기기 없음, null 이 저장돼 있어도 기본값) — 숨긴 구역을 되돌리는 길이 이 판이라서.
 */
export type ShopIcons = {
  giftLabel: string;
  giftIcon: string;
  talkdealLabel: string;
  talkdealIcon: string;
  liveLabel: string;
  liveIcon: string;
  groceryLabel: string;
  groceryIcon: string;
  groceryIcon2: string;
  formeLabel: string;
  formeIcon: string;
  tooltip: string;
};

/**
 * 칩 줄의 이름. 칩 자리와 하는 일은 그대로다(홈·포미위크만 화면이 바뀐다). talkdealBadge 는 톡딜위크 칩 뒤 노란 표, 빈 글자면 표 없음.
 * 늘 보인다(숨기기 없음, null 이면 기본값).
 */
export type ShopChips = {
  home: string;
  ranking: string;
  pomi: string;
  talkdeal: string;
  talkdealBadge: string;
  gift: string;
};

type Shape = Record<string, string | number | boolean>;

/** 칸마다 기본 꼴(shape)과 같은 형이면 그 값, 아니면 빈 값(글자 '' · 수 0 · 참거짓 false). 수는 0 이상 정수로 맞춘다 */
export function coerceLike<T extends Shape>(value: unknown, shape: T): T {
  const src =
    typeof value === "object" && value !== null
      ? (value as Record<string, unknown>)
      : {};
  const out: Shape = {};
  for (const [key, def] of Object.entries(shape)) {
    const v = src[key];
    if (typeof def === "string") out[key] = typeof v === "string" ? v : "";
    else if (typeof def === "number")
      out[key] =
        typeof v === "number" && Number.isFinite(v)
          ? Math.max(0, Math.round(v))
          : 0;
    else out[key] = typeof v === "boolean" ? v : false;
  }
  return out as T;
}

/** 목록 항목을 맞추고 id 가 겹치거나 빠지면 자리 번호로 새로 짓는다(React key) */
function sanitizeList<T extends Shape & { id: string }>(
  value: unknown,
  shape: T,
  prefix: string,
): T[] {
  if (!Array.isArray(value)) return [];
  const used = new Set<string>();
  return value.flatMap((item: unknown, i) => {
    if (typeof item !== "object" || item === null) return [];
    const row = coerceLike(item, shape);
    let id = row.id && !used.has(row.id) ? row.id : `${prefix}-${i + 1}`;
    for (let n = 2; used.has(id); n++) id = `${prefix}-${i + 1}-${n}`;
    used.add(id);
    return [{ ...row, id }];
  });
}

const TODAY_ITEM_SHAPE: ShopTodayItem = {
  id: "",
  image: "",
  imageWidth: 0,
  limit: 0,
  name: "",
  status: "",
  watching: 0,
  perPerson: "",
};
const BRAND_ITEM_SHAPE: ShopBrandItem = {
  id: "",
  image: "",
  tag: "",
  name: "",
  original: 0,
  price: 0,
  from: false,
  brandPrice: 0,
  freeShipping: false,
};
const DEAL_SHAPE: Omit<ShopDeal, "kind" | "social"> & {
  kind: string;
  social: string;
} = {
  id: "",
  image: "",
  live: false,
  play: false,
  badge: false,
  cornerLabel: "",
  tag: "",
  tagDark: false,
  name: "",
  kind: "",
  rate: 0,
  price: 0,
  from: false,
  original: 0,
  freeShipping: false,
  maxBenefit: 0,
  benefitLabel: "",
  social: "",
  count: 0,
  shareReward: 0,
};

export function sanitizeToday(value: ShopToday): ShopToday {
  const head = coerceLike(value, { firstDate: "", secondDate: "" });
  return {
    ...head,
    items: sanitizeList(value.items, TODAY_ITEM_SHAPE, "today"),
  };
}

export function sanitizeBrand(value: ShopBrand): ShopBrand {
  const head = coerceLike(value, {
    coupon: "",
    countdown: 0,
    brand1: "",
    brand1Note: "",
    brand2: "",
    brand2Note: "",
  });
  return {
    ...head,
    items: sanitizeList(value.items, BRAND_ITEM_SHAPE, "brand"),
  };
}

export function sanitizeDeals(value: ShopDeals): ShopDeals {
  const items = sanitizeList(value.items, DEAL_SHAPE, "deal").map((d) => ({
    ...d,
    kind:
      (["plain", "discount", "talkdeal"] as const).find((k) => k === d.kind) ??
      "plain",
    social:
      (["orders", "viewers", "sold"] as const).find((k) => k === d.social) ??
      "orders",
  }));
  return {
    items,
    badgeImage: typeof value.badgeImage === "string" ? value.badgeImage : "",
  };
}
