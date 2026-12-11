import type {
  ShopBrand,
  ShopChips,
  ShopDeal,
  ShopDeals,
  ShopForMe,
  ShopIcons,
  ShopPick,
  ShopRecent,
  ShopToday,
  ShopWish,
} from "@/screens/shop/home/content";

/*
 * 쇼핑 홈 화면 내용의 기본값(content.ts 의 키마다 하나). 상품·기업 이름과 값은 기준 화면 그대로다(광고·상품 문구라 개인정보가 아니다).
 * 근거 순서: 스크린샷3 #23~#26 > 영상3(video3, 480p). 둘 다 보이는 칸이 다르면 스크린샷을 따른다
 * (예: 오늘특가 "보고있어요" 수는 영상 5,293·1,787 이 아니라 #24 의 5,362·1,803).
 * 그림: 스크린샷에서 자른 것만 자산(/assets/shop/…)이고, 영상에서만 본 상품 사진은 빈 글자(= 같은 크기·반지름의 회색 자리, 편집으로 넣기).
 */
const asset = (name: string) => `/assets/shop/${name}`;

/** #23 최근 본 상품: 54·151·249, 327 의 90x90 세 장 */
export const SHOP_RECENT: ShopRecent = {
  image1: asset("recent-1.png"),
  image2: asset("recent-2.png"),
  image3: asset("recent-3.png"),
};

/** #23 찜한 상품(이름 끝 "..." 까지 화면 그대로 — 뒷부분은 보이지 않아 모른다) */
export const SHOP_WISH: ShopWish = {
  image: asset("wish-1.png"),
  name: "[전라도청년] 100g당 12kcal 글루텐 프리...",
  rate: 15,
  price: 15900,
};

/**
 * #23 오늘의 PICK. 둘째 카드는 화면 끝(x 720)에서 잘려 보이는 부분(510..720)만 사진으로, 글자는 보이는 데까지만
 * ("3,922개 주문" · "장순필 가마솥 육" · "21" · "30" 뒤는 잘려 모른다)
 */
export const SHOP_PICK: ShopPick = {
  image: asset("pick-1.png"),
  label: "톡딜가",
  original: 409000,
  price: 43200,
  maxBenefit: 40200,
  name: "네파 여성 클라우드 스위치 튜브 다운자켓",
  nextImage: asset("pick-2-part.png"),
  nextBadge: "3,922개 주문",
  nextTag: "톡딜위크",
  nextName: "장순필 가마솥 육",
  nextMaxBenefit: "21",
  nextLabel: "톡딜가",
  nextPrice: 22900,
  nextOriginal: "30",
};

/** #24 오늘특가. 둘째 카드도 화면 끝에서 잘려 이름은 보이는 데까지("에이커즈 초슬림 7")만 */
export const SHOP_TODAY: ShopToday = {
  firstDate: "12.11.금",
  secondDate: "12.12.토",
  items: [
    {
      id: "today-1",
      image: asset("today-1.png"),
      imageWidth: 0,
      limit: 3333,
      name: "연육 85% 프리미엄 어묵탕 230g 2팩",
      status: "판매예정",
      watching: 5362,
      perPerson: "인당 1개 한정",
    },
    // 그림(띠 포함)은 보이는 폭 180 만 있다. 띠의 "N개 한정" 글자는 화면 밖이라 모른다 → 띠는 그림에 든 것 그대로, limit 0
    {
      id: "today-2",
      image: asset("today-2-part.png"),
      imageWidth: 180,
      limit: 0,
      name: "에이커즈 초슬림 7",
      status: "판매예정",
      watching: 1803,
      perPerson: "인당 1개 한정",
    },
  ],
};

/** 영상3 k041·k042(f1672·f1721)에서만 본 Today's Brand. 사진은 영상뿐이라 회색 자리 */
export const SHOP_BRAND: ShopBrand = {
  coupon: "선착순 1,000 원 할인 쿠폰",
  // 63.0초(f1458)에 처음 보인 값 18:06:08
  countdown: 18 * 3600 + 6 * 60 + 8,
  brand1: "정관장",
  brand1Note: "라이브 혜택 진행중",
  brand2: "더바디샵",
  brand2Note: "라이브 혜택 진행중",
  items: [
    {
      id: "brand-1",
      image: "",
      tag: "",
      name: "[정관장] 에너지 활기력샷 (20ml x 30병)",
      original: 105000,
      price: 42000,
      from: true,
      brandPrice: 35340,
      freeShipping: true,
    },
    {
      id: "brand-2",
      image: "",
      tag: "한달 내 최저가",
      name: "[정관장] 아이노 활기력샷 (20ml x 30병)",
      original: 105000,
      price: 42000,
      from: false,
      brandPrice: 35340,
      freeShipping: true,
    },
    // 화면 끝에서 잘려 이름 뒷부분은 모른다(보이는 데까지)
    {
      id: "brand-3",
      image: "",
      tag: "한달 내 최저가",
      name: "[정관장] 에브리타임 (20ml x20병)_하루",
      original: 61800,
      price: 45000,
      from: false,
      brandPrice: 38130,
      freeShipping: true,
    },
  ],
};

type DealInit = Partial<ShopDeal> &
  Pick<ShopDeal, "id" | "name" | "kind" | "price" | "social" | "count">;
const deal = (d: DealInit): ShopDeal => ({
  image: "",
  live: false,
  play: false,
  badge: false,
  cornerLabel: "",
  tag: "",
  tagDark: false,
  rate: 0,
  from: false,
  original: 0,
  freeShipping: false,
  maxBenefit: 0,
  benefitLabel: "쿠폰 할인",
  shareReward: 0,
  ...d,
});

/*
 * 나를 위한 추천 딜. 앞 네 장은 #25·#26(사진도 그 스크린샷에서 자름), 그 뒤는 영상3 에 나온 차례(사진은 회색 자리).
 * #26 맨 아래 다섯째 카드(LIVE 혜택 · 재생 단추)는 사진 윗부분만 보이고 이름·값이 보이지 않아 넣지 않았다(미확인).
 * "· 무료배송" 은 영상3 k045~k055 에서 카드마다 읽어 켰다(모든 영상 카드에 있음, 바닥 BBQ 만 없음).
 * 톡딜위크 원 표(badge): 버즈코어 · 삼겹살 · 헤드스파 · 가습기 · 베이글 · 쪽갈비에서 봄(도가니·포트레·한우·감귤·네블라이저·에브리타임·치이카와는 없음,
 *   플라이밀은 그림이 끝까지 회색이라 미확인 → 끔).
 */
export const SHOP_DEALS: ShopDeals = {
  // 톡딜위크 원 표는 영상3 에서만 봤다(스크린샷에 없음) → 그림 없이 회색 자리. 편집에서 그림을 넣을 수 있다
  badgeImage: "",
  items: [
    deal({
      id: "cheesecake",
      image: asset("deal-cheesecake.png"),
      name: "특별한 날을 위한 조선호텔 프리미엄 뉴욕 치즈 케이크",
      kind: "plain",
      price: 39900,
      freeShipping: true,
      maxBenefit: 32319,
      benefitLabel: "쿠폰·페이할인",
      social: "orders",
      count: 2961,
    }),
    deal({
      id: "outback",
      image: asset("deal-outback.png"),
      name: "아웃백 랍스테이크 블랙라벨 씨즐링 에디션 2인",
      kind: "discount",
      rate: 21,
      price: 144000,
      original: 184000,
      social: "orders",
      count: 848,
    }),
    deal({
      id: "berry-cake",
      image: asset("deal-berry-cake.png"),
      name: "눈과 입이 즐거운! 파리바게뜨 베리밤 와르르 케이크",
      kind: "discount",
      rate: 20,
      price: 32800,
      original: 41000,
      social: "orders",
      count: 16461,
    }),
    deal({
      id: "calendar",
      image: asset("deal-calendar.png"),
      name: "새해 계획을 위한 몬치치 2027 A4 탁상 캘린더",
      kind: "discount",
      rate: 25,
      price: 8900,
      original: 11900,
      freeShipping: true,
      social: "orders",
      count: 407,
    }),
    deal({
      id: "buds",
      badge: true,
      tag: "해외배송",
      name: "삼성 갤럭시 버즈코어 블루투스 이어폰. 노이즈 캔슬링",
      kind: "talkdeal",
      price: 45900,
      original: 62900,
      freeShipping: true,
      maxBenefit: 43900,
      social: "sold",
      count: 1210,
    }),
    deal({
      id: "dogani",
      name: "레이먼킴 도가니탕의 정석 500g 8팩. 쫄깃한 스지",
      kind: "talkdeal",
      price: 18900,
      original: 39900,
      freeShipping: true,
      maxBenefit: 18400,
      social: "sold",
      count: 55531,
      shareReward: 567,
    }),
    deal({
      id: "pork-belly",
      badge: true,
      name: "한입 사이즈 냉동 삼겹살 1kg",
      kind: "talkdeal",
      price: 10900,
      from: true,
      original: 40000,
      freeShipping: true,
      maxBenefit: 10800,
      social: "sold",
      count: 153,
      shareReward: 327,
    }),
    deal({
      id: "headspa",
      badge: true,
      tag: "내일출발 12/11(금) 발송",
      tagDark: true,
      name: "헤드스파7 프리미엄 트리트먼트 310ml 6개",
      kind: "talkdeal",
      price: 60000,
      original: 300000,
      freeShipping: true,
      maxBenefit: 49299,
      social: "sold",
      count: 49,
      shareReward: 1800,
    }),
    deal({
      id: "portre",
      freeShipping: true,
      live: true,
      play: true,
      name: "포트레 데일리 메이크업, 립밤/섀도우/톤업크림",
      kind: "discount",
      rate: 20,
      price: 49600,
      original: 62000,
      maxBenefit: 40640,
      benefitLabel: "쿠폰·페이할인",
      social: "viewers",
      count: 488,
    }),
    deal({
      id: "hanwoo",
      freeShipping: true,
      name: "횡성 감동한우 1+등급 구이용 세트 720g",
      kind: "discount",
      rate: 14,
      price: 109000,
      original: 127800,
      maxBenefit: 94100,
      benefitLabel: "쿠폰·페이할인",
      social: "viewers",
      count: 10426,
    }),
    deal({
      id: "humidifier",
      freeShipping: true,
      badge: true,
      live: true,
      name: "신일 27년형 가열식 가습기 3.8L+전기매트 증정",
      kind: "talkdeal",
      price: 126000,
      original: 289000,
      maxBenefit: 108977,
      benefitLabel: "쿠폰·페이할인",
      social: "viewers",
      count: 1863,
      shareReward: 3780,
    }),
    deal({
      id: "tangerine",
      freeShipping: true,
      name: "제주 서귀포 고당도 조생감귤 3kg/4.5kg",
      kind: "talkdeal",
      price: 8900,
      from: true,
      original: 25900,
      maxBenefit: 8800,
      social: "viewers",
      count: 14377,
      shareReward: 267,
    }),
    deal({
      id: "nebulizer",
      freeShipping: true,
      name: "에코숨쉼 케이넵 가정용 네블라이저. 효과적인 미세 분무",
      kind: "talkdeal",
      price: 100900,
      original: 200000,
      maxBenefit: 99900,
      social: "viewers",
      count: 1294,
    }),
    deal({
      id: "bagel",
      freeShipping: true,
      badge: true,
      name: "널담 고단백 베이글/포카치아 24개 골라담기",
      kind: "talkdeal",
      price: 26900,
      original: 78900,
      maxBenefit: 19232,
      benefitLabel: "쿠폰·페이할인",
      social: "viewers",
      count: 2013,
    }),
    deal({
      id: "everytime",
      // "단독" 은 이름 위 꼬리표가 아니라 그림 왼쪽 위 흰 꼬리표(영상3 f2357~f2365)
      cornerLabel: "단독",
      name: "건강을 위한 선택, 정관장 에브리타임 레귤러 30포",
      kind: "discount",
      rate: 19,
      price: 55500,
      original: 69000,
      freeShipping: true,
      social: "orders",
      count: 7232,
    }),
    deal({
      id: "flymeal",
      live: true,
      name: "플라이밀 단백질쉐이크 630g 2통. 리얼초코/그린 외",
      kind: "talkdeal",
      price: 50000,
      original: 85800,
      freeShipping: true,
      social: "orders",
      count: 221,
    }),
    deal({
      id: "ribs",
      badge: true,
      // 이름은 영상3 f2400 · f2428 에서 읽음("국대 왕 …" — 상품 문구 그대로)
      name: "국대 왕 쪽갈비 600g 3팩. 두툼하게 꽉 찬 살코기",
      kind: "talkdeal",
      price: 22900,
      from: true,
      original: 45900,
      freeShipping: true,
      social: "orders",
      count: 2939,
    }),
    deal({
      id: "chiikawa",
      name: "앙증맞은 매력! 치이카와 뉴 미니 파우치 5종 (택1)",
      kind: "plain",
      price: 8900,
      freeShipping: true,
      social: "orders",
      count: 2036,
    }),
    // 치이카와 다음 LIVE 혜택 카드는 이름·값이 화면 밖이라 넣지 않았다(영상3 f2412~f2428, 미확인).
    // 그 뒤 빠르게 넘긴 구간(f2432~f2458)은 목록이 하얗게 비어 있어 사이에 몇 장이 있었는지 모른다 → 다음 두 장은 "더 아래에 있었다" 는 것만 확실.
    deal({
      id: "haagen-dazs",
      name: "특별한 날 선물! 하겐다즈 리얼블랑 아이스크림 케이크",
      kind: "discount",
      rate: 9,
      price: 29900,
      original: 32900,
      freeShipping: true,
      social: "orders",
      count: 12828,
    }),
    deal({
      id: "bbq",
      name: "반반의 즐거움!, BBQ 황올반+양념반+콜라1.25L",
      kind: "discount",
      rate: 11,
      price: 23500,
      original: 26500,
      social: "orders",
      count: 33479,
    }),
  ],
};

/** For me 는 플라이밀(16번째) 뒤, 쪽갈비 앞(영상3 f2366~f2384: 플라이밀 → For me → 바닥글, 그 뒤 더 불러와 쪽갈비·치이카와) */
export const SHOP_FORME: ShopForMe = {
  position: 16,
  // 칩 글자는 영상3 f2366·f2370 에서 읽음. 셋째 칩은 화면 끝에서 잘려 보인 데까지만("12.11 금" · "레고®")
  chip1Top: "TODAY",
  chip1: "쓰리타임즈 ACC",
  chip2Top: "TODAY",
  chip2: "아이앱 스튜디오",
  chip3Top: "12.11 금",
  chip3: "레고®",
  label: "선공개",
  image1: "",
  title1: "쓰리타임즈 ACC 카카오 단독 제품 출시",
  image2: "",
  // 둘째 카드 제목은 화면 끝(x 720)에서 잘려 "아이앱 홀리데" 까지만 보였다. 뒤 글자는 지어내지 않는다(미확인)
  title2: "아이앱 홀리데",
};

/** 아이콘 판(#23): 그림은 #23 y 1267 에서 자른 60x57(장보기 "Z" 는 #24), 이름과 말풍선 글자는 화면 그대로 */
export const SHOP_ICONS: ShopIcons = {
  giftLabel: "선물하기",
  giftIcon: asset("icon-gift.png"),
  talkdealLabel: "톡딜",
  talkdealIcon: asset("icon-talkdeal.png"),
  liveLabel: "라이브쇼핑",
  liveIcon: asset("icon-live.png"),
  groceryLabel: "장보기",
  groceryIcon: asset("icon-grocery.png"),
  groceryIcon2: asset("icon-grocery-z.png"),
  formeLabel: "FOR ME",
  formeIcon: asset("icon-forme.png"),
  tooltip: "톡딜위크 쿠폰팩",
};

/** 칩 줄(#23): 홈 · 랭킹 · 포미위크 · 톡딜위크(+ "쿠폰" 표) · 나에게 선물 */
export const SHOP_CHIPS: ShopChips = {
  home: "홈",
  ranking: "랭킹",
  pomi: "포미위크",
  talkdeal: "톡딜위크",
  talkdealBadge: "쿠폰",
  gift: "나에게 선물",
};
