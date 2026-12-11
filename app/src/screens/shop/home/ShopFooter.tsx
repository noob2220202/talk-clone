import { Pressable } from "@/components/ui/Pressable";

/*
 * 쇼핑 홈 맨 아래 회사 정보(영상3 f2384·f2386, 480p 라 값은 ±2). 바탕 #f7f7f7. 글자는 화면 그대로(회사의 고정 문구).
 *   f2385~f2387 에서 목록이 끝까지 내려가 멈췄다: 바닥글 위 끝 629.5(x 360 · 700 에서 629 가 흰색과 #f8 의 가운데 #fb), 끝 = 하단 탭 위 1466.5.
 *   링크 줄 22.75u #606060(개인정보처리방침만 굵기 600), 사이에 옅은 세로줄. 잉크 무게중심 702.6 · 747.6(f2385~f2387 같음)
 *     → 줄 간격 45(잉크 위 끝 692 → 737, 아래 끝 713 → 758 도 45).
 *   고침(검수 2026-12-11): 전에는 줄 상자 가운데를 잰 잉크 가운데(위 + 72.8)에 두고 줄 간격 43.75 로 두어, 이 글꼴의 잉크가 줄 상자보다
 *     1.8 위에 그려지는 만큼 위 여백이 모자랐다(우리 바닥글 위 끝 631, 둘째 링크 줄 잉크 745.9). 줄 간격 45 · 안내 글 위 20.25 · 위 여백 52.5 로
 *     잉크 702.5 · 747.5 · 바닥글 위 끝 629.25 가 된다(목록 끝까지 내리면 바닥글 아래 끝이 하단 탭에 붙어 있어 아래에서부터 쌓인다).
 *   안내 글 21.5u #636363, 줄 간격 33.25, 네 줄. 줄 바뀜이 f2386 과 같도록 오른쪽 3.5 를 비운다(첫 줄 "…포함" 까지, 둘째 줄 "…통신중"). "ⓒ Kakao Corp." 22.75u 굵기 500.
 *   표 20.75u #636363: 이름 칸 잉크 x 33, 값 칸 x 232. 칸 사이 37.5(f2386 가운데 1036.5 · 1074 · … · 1261.5),
 *     한 칸 안의 둘째·셋째 줄은 33.5 간격(1262.5 · 1295.5 · 1329.5). "등록정보확인" 은 밑줄.
 *   안내 글 첫 줄 가운데 807.5 · "ⓒ Kakao Corp." 979.5.
 * 마지막 줄 "(※ 점심시간 12:00~13:00)"(가운데 1328.9) 아래로 바닥글이 137 더 이어지고 목록이 끝난다 → 아래 여백 118.75.
 *   "※" 는 480p 에서 여덟 갈래 별처럼 보여 ※ 로 읽었다.
 * 링크를 누른 장면은 기준에 없다 → 눌림 표시만.
 */
const LINKS = [
  { label: "고객센터", strong: false },
  { label: "이용약관", strong: false },
  { label: "개인정보처리방침", strong: true },
  { label: "지식재산권보호센터", strong: false },
  { label: "안전거래센터", strong: false },
] as const;

const DISCLAIMER =
  "(주)카카오에서 판매하는 상품 중에는 개별 판매자가 판매하는 상품이 포함되어 있습니다. 개별 판매자가 판매하는 상품에 대해 (주)카카오는 통신중개 판매업자로서 통신판매의 당사자가 아니며 상품의 주문, 배송 및 환불 등과 관련한 의무와 책임은 각 판매자에게 있습니다.";

const ROWS: { label: string; lines: string[]; link?: string }[] = [
  { label: "대표이사", lines: ["정신아"] },
  { label: "주소", lines: ["제주특별자치도 제주시 첨단로 242"] },
  { label: "사업자등록번호", lines: ["120-81-47521"], link: "등록정보확인" },
  { label: "통신판매업신고번호", lines: ["제2015 - 제주아라 - 0032호"] },
  { label: "호스팅서비스사업자", lines: ["(주)카카오"] },
  { label: "이메일", lines: ["cs.shopping@kakaocorp.com"] },
  {
    label: "고객센터",
    lines: [
      "1544-0996 (통화료 발생)",
      "운영 시간 : 평일 09:00 ~ 18:00",
      "(※ 점심시간 12:00~13:00)",
    ],
  },
];

export function ShopFooter() {
  return (
    <footer
      data-testid="shop-home-footer"
      className="bg-[#f7f7f7] px-31 pt-52.5 pb-118.75 text-[#636363]"
    >
      {/* 세로줄은 앞 링크에 붙는다: 줄이 바뀌면 윗줄 끝에 세로줄이 남고 아랫줄은 링크로 시작한다(f2386 "지식재산권보호센터 |") */}
      <div className="flex flex-wrap items-center fs-22.75 leading-45 text-[#606060]">
        {LINKS.map((link, i) => (
          <span key={link.label} className="flex items-center">
            <Pressable
              shape="rect"
              className={link.strong ? "font-semibold" : ""}
            >
              {link.label}
            </Pressable>
            {i < LINKS.length - 1 && (
              <span
                aria-hidden="true"
                className="mx-15.5 h-20 w-1 bg-[#dcdcdc]"
              />
            )}
          </span>
        ))}
      </div>
      {/* 글자 단위로 줄을 바꾼다(f2386 "통신중 / 개 판매업자로서", "등 / 과 관련한") */}
      <p className="mt-20.25 pr-3.5 fs-21.5 leading-33.25 break-all">{DISCLAIMER}</p>
      <p className="mt-37.5 fs-22.75 leading-36 font-medium text-[#444444]">
        ⓒ Kakao Corp.
      </p>
      {/* 줄 사이: 칸과 칸 37.5, 한 칸 안의 여러 줄 33.5 → 줄 높이 33.5 + 위아래 2 */}
      <dl className="mt-20.25 fs-20.75 leading-33.5">
        {ROWS.map((row) => (
          <div key={row.label} className="flex py-2">
            <dt className="w-201 shrink-0">{row.label}</dt>
            <dd className="flex flex-col">
              {row.lines.map((line, i) => (
                <span key={line}>
                  {line}
                  {i === 0 && row.link && (
                    <span className="ml-8 underline">{row.link}</span>
                  )}
                </span>
              ))}
            </dd>
          </div>
        ))}
      </dl>
    </footer>
  );
}
