import type { CSSProperties } from "react";
import { useImageSrc } from "@/data/images";

/*
 * 쇼핑 홈의 상품 사진 한 장. src 는 자산 경로 또는 편집에서 고른 사진('img:<id>').
 * 비었거나 아직 못 읽었으면 같은 자리에 회색 자리(placeholder 색)를 그린다 — 기준 영상의 "사진 불러오는 중" 모습과 같다
 * (영상3 f1457 최근 본 상품 #e9e9e9, f2366 · f2400 추천 딜 #f7f7f7).
 * skeleton 이면 사진이 있어도 회색 자리만(shopPhase=skeleton · shopNextDeals=skeleton 플래그, COMMON 4.4).
 * 흰 글자가 위에 얹히는 사진(For me 카드 · PICK 둘째 카드)은 underWhite: 사진이 없을 때 빈 자리를 #767676 으로 칠한다
 *   — 총괄 결정(2026-12-11, docs/STATUS.md "총괄이 정한 것"): 흰 글자와 명암 대비 4.5:1. 잰 색이 아니라 정한 색이다.
 *   skeleton(불러오는 중)일 때는 영상에서 잰 placeholder 색 그대로다(그때는 흰 글자가 없다 — For me f2366 · f2368).
 */
const UNDER_WHITE_PLACEHOLDER = "bg-[#767676]";

type ShopImageProps = {
  src: string;
  className: string;
  /** 회색 자리의 바탕색 클래스(예 'bg-[#f7f7f7]') */
  placeholder: string;
  alt?: string;
  skeleton?: boolean;
  /** 위에 흰 글자가 얹히는 사진이면 true — 사진이 없을 때(불러오는 중이 아닐 때) 빈 자리를 #767676 으로 */
  underWhite?: boolean;
  /** 내용에서 오는 크기(예: 잘린 카드의 그림 폭)만 style 로 */
  style?: CSSProperties;
};

export function ShopImage({
  src,
  className,
  placeholder,
  alt = "",
  skeleton = false,
  underWhite = false,
  style,
}: ShopImageProps) {
  const resolved = useImageSrc(src || undefined);
  if (!resolved || skeleton)
    return (
      <span
        aria-hidden="true"
        data-testid="shop-image-placeholder"
        className={`block ${underWhite && !skeleton ? UNDER_WHITE_PLACEHOLDER : placeholder} ${className}`}
        style={style}
      />
    );
  return (
    <img
      src={resolved}
      alt={alt}
      className={`block object-cover ${className}`}
      style={style}
      draggable={false}
    />
  );
}
