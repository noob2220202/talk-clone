import { getFlag } from "@/app/flags";

/*
 * 쇼핑 탭의 검수용 플래그(docs/api/shop.md 4절).
 * 실제 앱(플래그 없음)은 늘 바로 내용을 보여 주고, 토스트는 영상의 때에 띄운다.
 */

/**
 * 화면을 그리는 단계.
 *   spinner:  하단 탭을 누른 직후. 제목만 있는 상단바 + 도는 원(영상3 f1389~f1446, 60.49~61.92초)
 *   blank:    상단바 아이콘·칩 줄은 있고 본문은 흰 빈칸(영상3 f1448~f1455, 62.17~62.80초. 바로 앞 f1447(61.95초)은 칩 줄만 있고
 *             아이콘은 f1448 부터 — 프레임마다 진한 화소를 센 값, docs/spec/chrome.md 4절. 그 한 장은 따로 만들지 않았다)
 *   skeleton: 내용은 있고 사진 자리만 회색(영상3 f1457~f1469: 최근 본 상품 사진 #e9e9e9, 아이콘 그림 없음)
 *   ready:    내용(기본값)
 * 영상3 에서는 spinner 1.47초 → (칩 줄만 0.22초) → blank 0.63초 → 사진 불러오는 중 → 내용 순서로 지나갔다. 진짜 서버가 없어 기다릴 것이 없으므로
 * 기본은 바로 ready 이고(COMMON 4.4), 앞의 두 단계는 플래그로만 볼 수 있다.
 */
export type ShopPhase = "spinner" | "blank" | "skeleton" | "ready";

export function readShopPhase(): ShopPhase {
  const value = getFlag<string>("shopPhase", "ready");
  return value === "spinner" || value === "blank" || value === "skeleton"
    ? value
    : "ready";
}

/**
 * 토스트 "와이파이 환경이 아닌 경우…" 를 띄우는 방식.
 *   on:   계속 떠 있다(플래그 shopToast=true, t144 와 겹쳐 보기용)
 *   off:  띄우지 않는다(shopToast=false, 토스트가 없는 프레임과 겹쳐 보기용)
 *   auto: 영상의 동작(플래그 없음). useVideoDataToast 참고
 */
export type ShopToastMode = "on" | "off" | "auto";

export function readShopToastMode(): ShopToastMode {
  // getFlag 는 기본값과 같은 타입의 값만 돌려준다. 기본값을 false 와 true 로 바꿔 두 번 물어서,
  // 둘이 같으면 플래그가 참/거짓으로 주어진 것이고, 다르면 주어지지 않은 것이다.
  const askedWithFalse = getFlag<boolean>("shopToast", false);
  const askedWithTrue = getFlag<boolean>("shopToast", true);
  if (askedWithFalse !== askedWithTrue) return "auto";
  return askedWithFalse ? "on" : "off";
}

/**
 * 장보기 아이콘. auto(기본): 바구니 ↔ "Z" 를 1.43초마다 바꾼다(영상3, ShortcutIcons.tsx).
 * basket·z: 그 그림에 머문다(스크린샷3 #23 = 바구니, #24 = Z 와 겹쳐 보기용, 플래그 shopGrocery).
 */
export type GroceryMode = "auto" | "basket" | "z";

export function readGroceryMode(): GroceryMode {
  const value = getFlag<string>("shopGrocery", "auto");
  return value === "basket" || value === "z" ? value : "auto";
}

/**
 * 추천 딜 목록 끝에서 다음 카드 묶음(For me 뒤의 카드들)을 불러오는 모습(영상3 k058~k060, docs/spec/shop.md 2.6절).
 *   blank:    For me 뒤 카드 자리가 아직 그려지지 않아 흰 빈칸이고, 목록 끝까지 내리면 그 아래 바닥글만 보인다
 *             (f2384~f2387: 바닥글 위 끝 629.5 위로 상태바 아래까지 흰색)
 *   skeleton: For me 뒤 카드는 있고 사진 자리만 회색 #f7f7f7, 톡딜위크 원 표는 아직 없다
 *             (쪽갈비·치이카와 f2388~f2426 → f2427 에 사진·원 표가 함께 들어옴, 하겐다즈·BBQ f2458~f2467)
 *   ready:    다 보임(기본값)
 * 진짜 서버가 없어 기다릴 것이 없으므로 기본은 ready 이고(COMMON 4.4), 앞의 두 모습은 플래그로만 볼 수 있다.
 */
export type ShopNextDeals = "blank" | "skeleton" | "ready";

export function readShopNextDeals(): ShopNextDeals {
  const value = getFlag<string>("shopNextDeals", "ready");
  return value === "blank" || value === "skeleton" ? value : "ready";
}
