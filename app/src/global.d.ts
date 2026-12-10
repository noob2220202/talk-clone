export {}

declare global {
  interface Window {
    /**
     * 캡처 도구(tools/shot.mjs)가 주입하는 값(px).
     * 실제 기기에서는 시스템이 상태바·제스처 바·키보드를 그리므로, 브라우저에서 그 높이만큼 비워 두기 위해 쓴다.
     */
    __DEVICE_INSETS__?: { top: number; bottom: number; keyboard?: number }
    /** 캡처 도구가 주입하는 화면 상태 플래그. app/flags.ts 참고. */
    __FLAGS__?: Record<string, string | number | boolean>
  }
}
