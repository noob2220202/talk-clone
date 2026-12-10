import { useEffect } from "react";
import { toast, useToastStore } from "@/components/overlay/toast";
import { readShopToastMode } from "@/screens/shop/shopFlags";

/*
 * 쇼핑 홈의 데이터 사용 안내 토스트(docs/spec/shop.md 4절).
 *
 * 영상3 에서 본 것(30fps 프레임 밝기로 잼):
 *   - 재생 단추가 있는 LIVE 상품(포트레) 그림이 화면에 다 들어오고(약 79.68초) 스크롤이 멈춘 뒤(79.78초),
 *     80.29초(f2093)부터 0.31초 동안 진해져 80.60초에 다 보였다 → "그림이 다 들어오고 0.6초 뒤 한 번".
 *   - 83.33초(f2261)까지 그대로였다가 0.18초 동안 옅어져 83.51초(f2272)에 사라졌다 → 띄운 때부터 걷기 시작까지 3.04초.
 *     사라질 때 옅어지는 움직임은 공용 토스트에 없다(바로 사라짐) → 요청(docs/requests/video3-shop.md).
 *   - 그 뒤 다른 LIVE 상품(신일 가습기, 재생 단추 없음)이 지나가도 다시 뜨지 않았다(f2300~f2470) → 화면을 열 때마다 한 번.
 *   - 토스트는 본문이 움직여도 제자리에 있다(공용 토스트 그대로).
 *   (video1 에서는 그림이 다 들어오고 1.3초 뒤였다. 새 기준인 영상3 을 따른다)
 * 탭을 떠나면 이 토스트를 걷는다. 검수용 플래그 shopToast: true = 처음부터 계속 떠 있음, false = 띄우지 않음.
 */
const DATA_TOAST_TEXT =
  "와이파이 환경이 아닌 경우\n데이터 사용료가 발생할 수 있습니다.";

/** 영상 상품 그림이 화면에 다 들어온 뒤 토스트까지(ms): 79.68초 → 80.29초 */
const DELAY_AFTER_VISIBLE_MS = 600;
/** 띄운 때부터 걷기 시작까지(ms): 80.29초 → 83.33초 */
const SHOW_MS = 3040;

/** setTimeout 이 받을 수 있는 가장 긴 시간(약 24.8일). "계속 떠 있음"(검수용)에 쓴다 */
const KEEP_SHOWING_MS = 2 ** 31 - 1;

/** 이 토스트가 떠 있으면 걷는다(다른 화면이 띄운 토스트는 건드리지 않는다) */
function hideDataToast() {
  const { current, hide } = useToastStore.getState();
  if (current?.text === DATA_TOAST_TEXT) hide(current.id);
}

/**
 * @param media 영상 상품의 그림 요소(없으면 아직 그려지지 않은 것)
 */
export function useVideoDataToast(media: HTMLElement | null) {
  const mode = readShopToastMode();

  useEffect(() => {
    if (mode !== "on") return;
    toast(DATA_TOAST_TEXT, KEEP_SHOWING_MS);
    return hideDataToast;
  }, [mode]);

  useEffect(() => {
    if (mode !== "auto" || !media) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    // 뿌리(root)를 주지 않으면 화면(뷰포트) 기준이고, 본문 스크롤 상자가 잘라 낸 부분은 안 보이는 것으로 친다
    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.intersectionRatio >= 1)) return;
        observer.disconnect();
        timer = setTimeout(
          () => toast(DATA_TOAST_TEXT, SHOW_MS),
          DELAY_AFTER_VISIBLE_MS,
        );
      },
      { threshold: 1 },
    );
    observer.observe(media);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
      hideDataToast();
    };
  }, [mode, media]);
}
