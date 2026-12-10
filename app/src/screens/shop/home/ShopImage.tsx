import type { CSSProperties } from "react";
import { useImageSrc } from "@/data/images";

/*
 * 쇼핑 홈의 상품 사진 한 장. src 는 자산 경로 또는 편집에서 고른 사진('img:<id>').
 * 비었거나 아직 못 읽었으면 같은 자리에 회색 자리(placeholder 색)를 그린다 — 기준 영상의 "사진 불러오는 중" 모습과 같다
 * (영상3 f1457 최근 본 상품 #e9e9e9, f2366 추천 딜 #f7f7f7).
 * skeleton 이면 사진이 있어도 회색 자리만(shopPhase=skeleton 플래그, COMMON 4.4).
 */
type ShopImageProps = {
  src: string;
  className: string;
  /** 회색 자리의 바탕색 클래스(예 'bg-[#f7f7f7]') */
  placeholder: string;
  alt?: string;
  skeleton?: boolean;
  /** 내용에서 오는 크기(예: 잘린 카드의 그림 폭)만 style 로 */
  style?: CSSProperties;
};

export function ShopImage({
  src,
  className,
  placeholder,
  alt = "",
  skeleton = false,
  style,
}: ShopImageProps) {
  const resolved = useImageSrc(src || undefined);
  if (!resolved || skeleton)
    return (
      <span
        aria-hidden="true"
        data-testid="shop-image-placeholder"
        className={`block ${placeholder} ${className}`}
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
