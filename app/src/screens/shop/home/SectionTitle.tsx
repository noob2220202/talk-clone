import { InfoIcon } from "@/screens/shop/icons";

/*
 * 구역 제목("오늘의 PICK" · "오늘특가, 카카오에서 깎아 드림" · "나를 위한 추천 딜"). 스크린샷3 #23·#24:
 *   글자 크기(textfit) 오늘의 PICK 32.0 · 오늘특가 31.8 · 추천 딜 31.8, 굵기 600, #191919 → 32. 잉크 왼쪽 x 31(오늘의·오늘특가) · 33(나를 —
 *   글자 모양의 왼쪽 여백이 글꼴마다 달라 우리 글꼴로는 31), 줄 상자 높이 44.
 *   ⓘ(26x26, #8b8b8b)는 제목 잉크 끝 + 5(#23 "K" 끝 198 → 203) · + 8(#24 "딜" 끝 256 → 264). 우리 글꼴의 글자 끝 여백까지 쳐서 ml-5.
 */
export function SectionTitle({
  title,
  info = false,
  testId,
}: {
  title: string;
  info?: boolean;
  testId?: string;
}) {
  return (
    <h2
      data-testid={testId}
      className="flex h-44 items-center px-29.5 fs-32 leading-44 font-semibold text-ink"
    >
      {title}
      {info && <InfoIcon className="ml-5 size-26 shrink-0 text-[#8b8b8b]" />}
    </h2>
  );
}
