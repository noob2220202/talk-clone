import { openEditSheet } from "@/components/edit/editSheets";
import { EDIT_COUNT_MAX } from "@/components/edit/editTheme";
import type { Field } from "@/components/edit/editTypes";
import { resetContentAction } from "@/components/edit/resetContentAction";
import { readContent } from "@/data/content";
import { resetContent, setContent } from "@/data/edit";
import { newId } from "@/data/newId";
import {
  SHOP_BRAND_KEY,
  SHOP_CHIPS_KEY,
  SHOP_DEALS_KEY,
  SHOP_FORME_KEY,
  SHOP_ICONS_KEY,
  SHOP_PICK_KEY,
  SHOP_RECENT_KEY,
  SHOP_TODAY_KEY,
  SHOP_WISH_KEY,
  coerceLike,
  sanitizeBrand,
  sanitizeDeals,
  sanitizeToday,
  type ShopBrand,
  type ShopChips,
  type ShopDeal,
  type ShopDeals,
  type ShopForMe,
  type ShopIcons,
  type ShopPick,
  type ShopRecent,
  type ShopToday,
  type ShopWish,
} from "@/screens/shop/home/content";
import {
  SHOP_BRAND,
  SHOP_CHIPS,
  SHOP_DEALS,
  SHOP_FORME,
  SHOP_ICONS,
  SHOP_PICK,
  SHOP_RECENT,
  SHOP_TODAY,
  SHOP_WISH,
} from "@/screens/shop/home/defaults";

/*
 * 쇼핑 홈 편집 시트(docs/EDITING.md 1절 "화면 내용", docs/api/shop.md). 편집 모드에서 각 구역을 누르면 열린다.
 * 기본값은 defaults.ts, 바꾼 값만 저장소 content 표에 둔다(setContent). "기본값으로" 는 그 값을 지운다. "숨기기" 는 null 저장.
 * 그림 칸은 시트 안에서 "지우기" 하면 undefined → 저장할 때 빈 글자(= 회색 자리).
 */
const WON = { kind: "number", min: 0, max: 99_999_999 } as const;
const COUNT = { kind: "number", min: 0, max: EDIT_COUNT_MAX } as const;

/** 시트 값의 그림 칸: 빈 글자 ↔ undefined */
type Viewed<T> = {
  [K in keyof T]: T[K] extends string ? T[K] | undefined : T[K];
};
const toView = <T extends object>(v: T) =>
  Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, x === "" ? undefined : x]),
  ) as Viewed<T>;
const fromView = <T extends object>(v: Viewed<T>) =>
  Object.fromEntries(
    Object.entries(v).map(([k, x]) => [k, x === undefined ? "" : x]),
  ) as T;

function hideAction(key: string) {
  return { label: "이 구역 숨기기", onPress: () => void setContent(key, null) };
}

export function openRecentSheet(): void {
  const current = coerceLike(
    readContent<ShopRecent | null>(SHOP_RECENT_KEY, SHOP_RECENT),
    SHOP_RECENT,
  );
  openEditSheet<Viewed<ShopRecent>>({
    title: "최근 본 상품",
    value: toView(current),
    fields: [1, 2, 3].map((n): Field => ({
      kind: "image",
      key: `image${n}`,
      label: `사진 ${n}`,
      shape: "rounded",
      help: "90 × 90 자리에 꽉 채워 보입니다.",
    })),
    onSave: (v) => setContent(SHOP_RECENT_KEY, fromView<ShopRecent>(v)),
    actions: [resetContentAction(SHOP_RECENT_KEY)],
    testId: "edit-sheet-shop-recent",
  });
}

export function openWishSheet(): void {
  const current = coerceLike(
    readContent<ShopWish | null>(SHOP_WISH_KEY, SHOP_WISH),
    SHOP_WISH,
  );
  openEditSheet<Viewed<ShopWish>>({
    title: "찜한 상품",
    value: toView(current),
    fields: [
      { kind: "image", key: "image", label: "사진", shape: "rounded" },
      { kind: "text", key: "name", label: "이름", help: "두 줄까지 보입니다." },
      { ...COUNT, key: "rate", label: "할인율(%)", max: 99 },
      { ...WON, key: "price", label: "값(원)" },
    ],
    onSave: (v) => setContent(SHOP_WISH_KEY, fromView<ShopWish>(v)),
    actions: [resetContentAction(SHOP_WISH_KEY), hideAction(SHOP_WISH_KEY)],
    testId: "edit-sheet-shop-wish",
  });
}

export function openPickSheet(): void {
  const current = coerceLike(
    { ...SHOP_PICK, ...readContent<ShopPick | null>(SHOP_PICK_KEY, SHOP_PICK) },
    SHOP_PICK,
  );
  openEditSheet<Viewed<ShopPick>>({
    title: "오늘의 PICK",
    value: toView(current),
    fields: [
      {
        kind: "image",
        key: "image",
        label: "첫 카드 사진",
        shape: "rect",
        help: "465 × 427 자리에 꽉 채워 보입니다.",
      },
      { kind: "text", key: "label", label: "값 앞 글자" },
      {
        ...WON,
        key: "original",
        label: "원가(원)",
        help: "0 이면 흰 알약이 없어집니다.",
      },
      { ...WON, key: "price", label: "값(원)" },
      {
        ...WON,
        key: "maxBenefit",
        label: "최대혜택가(원)",
        help: "0 이면 노란 줄이 없어집니다.",
      },
      { kind: "text", key: "name", label: "이름" },
      {
        kind: "image",
        key: "nextImage",
        label: "둘째 카드 사진",
        shape: "rect",
        help: "화면 끝에서 잘려 보이는 210 × 648 자리입니다.",
      },
      {
        kind: "text",
        key: "nextBadge",
        label: "둘째 카드 위 알약",
        help: "비우면 알약이 없어집니다. 주문한 사람 사진 자리는 회색입니다.",
      },
      {
        kind: "text",
        key: "nextTag",
        label: "둘째 카드 말풍선",
        help: "비우면 말풍선이 없어집니다.",
      },
      { kind: "text", key: "nextName", label: "둘째 카드 이름" },
      {
        kind: "text",
        key: "nextMaxBenefit",
        label: "둘째 카드 최대혜택가",
        help: "빨간 알약 뒤 큰 글자. 비우면 줄이 없어집니다.",
      },
      { kind: "text", key: "nextLabel", label: "둘째 카드 값 앞 글자" },
      {
        ...WON,
        key: "nextPrice",
        label: "둘째 카드 값(원)",
        help: "0 이면 값이 없어집니다.",
      },
      {
        kind: "text",
        key: "nextOriginal",
        label: "둘째 카드 원가",
        help: "값 뒤 · 다음 취소선 글자. 비우면 없어집니다.",
      },
    ],
    onSave: (v) => setContent(SHOP_PICK_KEY, fromView<ShopPick>(v)),
    actions: [resetContentAction(SHOP_PICK_KEY), hideAction(SHOP_PICK_KEY)],
    testId: "edit-sheet-shop-pick",
  });
}

const TODAY_FIELDS: Field[] = [
  { kind: "image", key: "image", label: "사진", shape: "rect" },
  {
    ...COUNT,
    key: "imageWidth",
    label: "사진 폭(0 = 카드 전체 495)",
    max: 495,
  },
  {
    ...COUNT,
    key: "limit",
    label: "한정 수량(개)",
    help: "0 이면 회색 띠가 없어집니다.",
  },
  { kind: "text", key: "name", label: "이름" },
  { kind: "text", key: "status", label: "상태 글자" },
  { ...COUNT, key: "watching", label: "보고 있는 사람 수" },
  {
    kind: "text",
    key: "perPerson",
    label: "꼬리표",
    help: "비우면 꼬리표가 없어집니다.",
  },
];

export function openTodaySheet(): void {
  const current = sanitizeToday(
    readContent<ShopToday | null>(SHOP_TODAY_KEY, SHOP_TODAY) ?? SHOP_TODAY,
  );
  openEditSheet<
    Omit<ShopToday, "items"> & { items: Viewed<ShopToday["items"][number]>[] }
  >({
    title: "오늘특가",
    value: { ...current, items: current.items.map(toView) },
    fields: [
      { kind: "text", key: "firstDate", label: "첫 날짜" },
      { kind: "text", key: "secondDate", label: "둘째 날짜" },
      {
        kind: "list",
        key: "items",
        label: "상품",
        item: TODAY_FIELDS,
        newItem: () =>
          toView({
            ...SHOP_TODAY.items[0],
            id: newId("today"),
            image: "",
            name: "",
            limit: 0,
            watching: 0,
          }),
      },
    ],
    onSave: (v) =>
      setContent(
        SHOP_TODAY_KEY,
        sanitizeToday({ ...v, items: v.items.map((i) => fromView(i)) }),
      ),
    actions: [resetContentAction(SHOP_TODAY_KEY), hideAction(SHOP_TODAY_KEY)],
    testId: "edit-sheet-shop-today",
  });
}

const BRAND_ITEM_FIELDS: Field[] = [
  {
    kind: "image",
    key: "image",
    label: "사진",
    shape: "rounded",
    help: "240 × 240 자리에 꽉 채워 보입니다.",
  },
  {
    kind: "text",
    key: "tag",
    label: "분홍 띠 글자",
    help: "비우면 띠가 없어집니다.",
  },
  { kind: "text", key: "name", label: "이름" },
  { ...WON, key: "original", label: "원가(원)" },
  { ...WON, key: "price", label: "톡딜가(원)" },
  { kind: "toggle", key: "from", label: '값 뒤 "~"' },
  { ...WON, key: "brandPrice", label: "브랜드특가(원)" },
  { kind: "toggle", key: "freeShipping", label: "무료배송 꼬리표" },
];

export function openBrandSheet(): void {
  const current = sanitizeBrand(
    readContent<ShopBrand | null>(SHOP_BRAND_KEY, SHOP_BRAND) ?? SHOP_BRAND,
  );
  openEditSheet<
    Omit<ShopBrand, "items"> & { items: Viewed<ShopBrand["items"][number]>[] }
  >({
    title: "Today's Brand",
    value: { ...current, items: current.items.map(toView) },
    fields: [
      { kind: "text", key: "coupon", label: "쿠폰 띠 글자" },
      {
        ...COUNT,
        key: "countdown",
        label: "남은 시간(초)",
        max: 359_999,
        help: "탭을 연 때부터 1초에 1씩 줄어듭니다.",
      },
      { kind: "text", key: "brand1", label: "첫 브랜드" },
      { kind: "text", key: "brand1Note", label: "첫 브랜드 아래 글자" },
      {
        kind: "text",
        key: "brand2",
        label: "둘째 브랜드",
        help: "비우면 둘째 칩이 없어집니다.",
      },
      { kind: "text", key: "brand2Note", label: "둘째 브랜드 아래 글자" },
      {
        kind: "list",
        key: "items",
        label: "상품",
        item: BRAND_ITEM_FIELDS,
        newItem: () =>
          toView({
            ...SHOP_BRAND.items[0],
            id: newId("brand"),
            name: "",
            tag: "",
          }),
      },
    ],
    onSave: (v) =>
      setContent(
        SHOP_BRAND_KEY,
        sanitizeBrand({ ...v, items: v.items.map((i) => fromView(i)) }),
      ),
    actions: [resetContentAction(SHOP_BRAND_KEY), hideAction(SHOP_BRAND_KEY)],
    testId: "edit-sheet-shop-brand",
  });
}

const DEAL_FIELDS: Field[] = [
  {
    kind: "image",
    key: "image",
    label: "사진",
    shape: "rect",
    help: "660 × 371 자리에 꽉 채워 보입니다.",
  },
  { kind: "toggle", key: "live", label: '"LIVE 혜택" 표' },
  {
    kind: "text",
    key: "cornerLabel",
    label: "그림 왼쪽 위 흰 꼬리표",
    help: '예: "단독". 비우면 없어집니다. "LIVE 혜택" 이 켜져 있으면 보이지 않습니다.',
  },
  { kind: "toggle", key: "badge", label: "그림 오른쪽 아래 톡딜위크 원 표" },
  {
    kind: "toggle",
    key: "play",
    label: "재생 단추(처음 다 보이면 데이터 안내 토스트)",
  },
  {
    kind: "text",
    key: "tag",
    label: "이름 위 꼬리표",
    help: "비우면 없어집니다.",
  },
  { kind: "toggle", key: "tagDark", label: "꼬리표 검은 바탕" },
  { kind: "text", key: "name", label: "이름" },
  {
    kind: "select",
    key: "kind",
    label: "값 모양",
    options: [
      { value: "plain", label: "값만" },
      { value: "discount", label: "할인율" },
      { value: "talkdeal", label: "톡딜가" },
    ],
  },
  { ...COUNT, key: "rate", label: "할인율(%)", max: 99 },
  { ...WON, key: "price", label: "값(원)" },
  { kind: "toggle", key: "from", label: '값 뒤 "~"' },
  { ...WON, key: "original", label: "원가(원)", help: "0 이면 없어집니다." },
  { kind: "toggle", key: "freeShipping", label: "· 무료배송" },
  {
    ...WON,
    key: "maxBenefit",
    label: "최대혜택가(원)",
    help: "0 이면 그 줄이 없어집니다.",
  },
  { kind: "text", key: "benefitLabel", label: "최대혜택가 뒤 글자" },
  {
    kind: "select",
    key: "social",
    label: "아래 줄",
    options: [
      { value: "orders", label: "주문 중" },
      { value: "viewers", label: "구경 중" },
      { value: "sold", label: "팔렸어요" },
    ],
  },
  {
    ...COUNT,
    key: "count",
    label: "아래 줄의 수",
    help: "0 이면 글자가 없어집니다.",
  },
  {
    ...WON,
    key: "shareReward",
    label: "공유하면 최대(원)",
    help: "0 이면 말풍선이 없어집니다.",
  },
];

const newDeal = (): Viewed<ShopDeal> =>
  toView<ShopDeal>({
    ...SHOP_DEALS.items[0],
    id: newId("deal"),
    image: "",
    name: "",
    price: 0,
    maxBenefit: 0,
    count: 0,
  });

export function openDealsSheet(): void {
  const current = sanitizeDeals(
    readContent<ShopDeals | null>(SHOP_DEALS_KEY, SHOP_DEALS) ?? SHOP_DEALS,
  );
  openEditSheet<{ badgeImage?: string; items: Viewed<ShopDeal>[] }>({
    title: "나를 위한 추천 딜",
    value: {
      badgeImage: current.badgeImage || undefined,
      items: current.items.map(toView),
    },
    fields: [
      {
        kind: "image",
        key: "badgeImage",
        label: "톡딜위크 원 표 그림",
        shape: "circle",
        help: "표를 켠 카드 모두에 102 × 102 원으로 보입니다. 비우면 회색 자리.",
      },
      {
        kind: "list",
        key: "items",
        label: "상품",
        item: DEAL_FIELDS,
        newItem: newDeal,
      },
    ],
    onSave: (v) =>
      setContent(
        SHOP_DEALS_KEY,
        sanitizeDeals({
          badgeImage: v.badgeImage ?? "",
          items: v.items.map((i) => fromView(i)),
        }),
      ),
    actions: [
      resetContentAction(SHOP_DEALS_KEY),
      { label: "For me 고치기", onPress: () => openForMeSheet() },
    ],
    testId: "edit-sheet-shop-deals",
  });
}

export function openForMeSheet(): void {
  const current = coerceLike(
    { ...SHOP_FORME, ...readContent<ShopForMe | null>(SHOP_FORME_KEY, SHOP_FORME) },
    SHOP_FORME,
  );
  openEditSheet<Viewed<ShopForMe>>({
    title: "For me",
    value: toView(current),
    fields: [
      { ...COUNT, key: "position", label: "추천 딜 몇 개 뒤", max: 999 },
      { kind: "text", key: "chip1Top", label: "첫 칩 위 줄(고른 칩)" },
      { kind: "text", key: "chip1", label: "첫 칩 이름" },
      { kind: "text", key: "chip2Top", label: "둘째 칩 위 줄" },
      { kind: "text", key: "chip2", label: "둘째 칩 이름" },
      { kind: "text", key: "chip3Top", label: "셋째 칩 위 줄" },
      { kind: "text", key: "chip3", label: "셋째 칩 이름" },
      {
        kind: "text",
        key: "label",
        label: "카드 왼쪽 위 꼬리표",
        help: "비우면 없어집니다.",
      },
      {
        kind: "image",
        key: "image1",
        label: "첫 카드 그림",
        shape: "rect",
        help: "465 × 559 자리에 꽉 채워 보입니다. 비우면 회색 빈 자리(꼬리표·제목·구매하기 단추는 그대로 보입니다).",
      },
      {
        kind: "text",
        key: "title1",
        label: "첫 카드 제목(그림 위 흰 글자)",
        help: "두 줄까지. 비우면 없어집니다.",
      },
      {
        kind: "image",
        key: "image2",
        label: "둘째 카드 그림",
        shape: "rect",
        help: "비우면 회색 빈 자리(꼬리표·제목·구매하기 단추는 그대로 보입니다).",
      },
      { kind: "text", key: "title2", label: "둘째 카드 제목" },
    ],
    onSave: (v) => setContent(SHOP_FORME_KEY, fromView<ShopForMe>(v)),
    actions: [resetContentAction(SHOP_FORME_KEY), hideAction(SHOP_FORME_KEY)],
    testId: "edit-sheet-shop-forme",
  });
}

/** 숨길 수 있는 구역(값이 null 이면 숨김) */
const SECTIONS = [
  {
    key: SHOP_WISH_KEY,
    field: "wish",
    label: "찜한 상품",
    value: () => readContent<ShopWish | null>(SHOP_WISH_KEY, SHOP_WISH),
  },
  {
    key: SHOP_PICK_KEY,
    field: "pick",
    label: "오늘의 PICK",
    value: () => readContent<ShopPick | null>(SHOP_PICK_KEY, SHOP_PICK),
  },
  {
    key: SHOP_TODAY_KEY,
    field: "today",
    label: "오늘특가",
    value: () => readContent<ShopToday | null>(SHOP_TODAY_KEY, SHOP_TODAY),
  },
  {
    key: SHOP_BRAND_KEY,
    field: "brand",
    label: "Today's Brand",
    value: () => readContent<ShopBrand | null>(SHOP_BRAND_KEY, SHOP_BRAND),
  },
  {
    key: SHOP_FORME_KEY,
    field: "forMe",
    label: "For me",
    value: () => readContent<ShopForMe | null>(SHOP_FORME_KEY, SHOP_FORME),
  },
] as const;

/** 편집 모드에서 아이콘 판을 누르면: 구역마다 보이기/숨기기. 숨긴 구역을 다시 켜면 기본값으로 돌아온다 */
export function openSectionsSheet(): void {
  const value = Object.fromEntries(
    SECTIONS.map((s) => [s.field, s.value() !== null]),
  ) as Record<string, boolean>;
  openEditSheet<Record<string, boolean>>({
    title: "쇼핑 홈 구역",
    value,
    fields: SECTIONS.map((s): Field => ({
      kind: "toggle",
      key: s.field,
      label: s.label,
    })),
    onSave: async (v) => {
      for (const s of SECTIONS) {
        if (v[s.field] === value[s.field]) continue;
        await (v[s.field] ? resetContent(s.key) : setContent(s.key, null));
      }
    },
    testId: "edit-sheet-shop-sections",
  });
}

/** 아이콘 판·칩 줄은 숨기기가 없다: null 이 저장돼 있어도 기본값으로 읽는다 */
export function readIcons(): ShopIcons {
  const stored = readContent<ShopIcons | null>(SHOP_ICONS_KEY, SHOP_ICONS);
  return coerceLike({ ...SHOP_ICONS, ...stored }, SHOP_ICONS);
}

const ICON_SLOTS = [
  ["gift", "첫째 칸"],
  ["talkdeal", "둘째 칸"],
  ["live", "셋째 칸"],
  ["grocery", "넷째 칸"],
  ["forme", "다섯째 칸"],
] as const;

/** 편집 모드에서 아이콘 판을 누르면: 칸 이름·그림, 말풍선. 구역 보이기/숨기기는 아래 단추로 */
export function openIconsSheet(): void {
  openEditSheet<Viewed<ShopIcons>>({
    title: "아이콘 판",
    value: toView(readIcons()),
    fields: [
      ...ICON_SLOTS.flatMap(([slot, name]): Field[] => [
        { kind: "text", key: `${slot}Label`, label: `${name} 이름` },
        {
          kind: "image",
          key: `${slot}Icon`,
          label: slot === "grocery" ? `${name} 그림 1` : `${name} 그림`,
          shape: "rect",
          help:
            slot === "grocery"
              ? "60 × 57 자리. 그림 2 와 1.4초마다 번갈아 보입니다."
              : "60 × 57 자리에 꽉 채워 보입니다. 비우면 빈칸.",
        },
        ...(slot === "grocery"
          ? [
              {
                kind: "image",
                key: "groceryIcon2",
                label: `${name} 그림 2`,
                shape: "rect",
                help: "비우면 그림 1 만 보입니다.",
              } as const,
            ]
          : []),
      ]),
      {
        kind: "text",
        key: "tooltip",
        label: "둘째 칸 위 말풍선",
        help: "비우면 말풍선이 없어집니다.",
      },
    ],
    onSave: (v) => setContent(SHOP_ICONS_KEY, fromView<ShopIcons>(v)),
    actions: [
      resetContentAction(SHOP_ICONS_KEY),
      { label: "구역 보이기/숨기기", onPress: () => openSectionsSheet() },
    ],
    testId: "edit-sheet-shop-icons",
  });
}

export function readChips(): ShopChips {
  const stored = readContent<ShopChips | null>(SHOP_CHIPS_KEY, SHOP_CHIPS);
  return coerceLike({ ...SHOP_CHIPS, ...stored }, SHOP_CHIPS);
}

/** 칩 줄 이름. 칩이 하는 일(홈 ↔ 포미위크 바꾸기)은 그대로다 */
export function openChipsSheet(): void {
  openEditSheet<ShopChips>({
    title: "쇼핑 칩",
    value: readChips(),
    fields: [
      { kind: "text", key: "home", label: "첫째 칩", help: "홈 보기로 바꿉니다." },
      { kind: "text", key: "ranking", label: "둘째 칩" },
      { kind: "text", key: "pomi", label: "셋째 칩", help: "포미위크 보기로 바꿉니다." },
      { kind: "text", key: "talkdeal", label: "넷째 칩" },
      {
        kind: "text",
        key: "talkdealBadge",
        label: "넷째 칩 뒤 노란 표",
        help: "비우면 표가 없어집니다.",
      },
      { kind: "text", key: "gift", label: "다섯째 칩" },
    ],
    onSave: (v) => setContent(SHOP_CHIPS_KEY, coerceLike(v, SHOP_CHIPS)),
    actions: [resetContentAction(SHOP_CHIPS_KEY)],
    testId: "edit-sheet-shop-chips",
  });
}
