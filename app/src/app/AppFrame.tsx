import { useLayoutEffect } from 'react'
import { useLocation } from 'react-router'
import { DeviceChrome } from '@/app/device/DeviceChrome'
import { DevicePanel } from '@/app/device/DevicePanel'
import { useActiveDevice } from '@/app/device/devicePrefs'
import { IntroLayer } from '@/app/device/IntroLayer'
import { LockGate } from '@/app/lock/LockGate'
import { RouteStage } from '@/app/RouteStage'
import { EditHost } from '@/components/edit/EditHost'
import { OverlayHost } from '@/components/overlay/OverlayHost'

/** 앱 전체를 감싸는 틀. 모든 화면과 오버레이는 이 안에서만 그려진다. */
export function AppFrame() {
  // 웹에서 그리는 기기 모양(갤럭시·아이폰). 화면 틀의 비율·시스템 영역 높이가 data-device 로 바뀐다(index.css, docs/DEVICE.md)
  const device = useActiveDevice()
  return (
    <div className="app-frame" data-device={device ?? undefined}>
      <BootBackgroundReset />
      {/* 지금 주소의 화면. 빠지는 화면을 잠깐 붙잡아 움직이는 자리(RouteStage.tsx) */}
      {/* data-app-stage: 녹화 인트로가 앱 창이 열리는 움직임을 줄 때 잡는 상자(IntroLayer). 평소에는 틀과 같은 자리·크기라 아무 영향 없음 */}
      <div className="absolute inset-0" data-app-stage>
        <RouteStage />
      </div>
      {/* 시트·대화상자·토스트가 그려지는 자리. 화면보다 항상 위에 있다. */}
      <div id="overlay-root" />
      <OverlayHost />
      {/* 녹화 인트로(웹 전용, 녹화할 때 켜 두면). 꺼져 있으면 아무것도 그리지 않는다 */}
      <IntroLayer />
      {/* 화면 잠금(설정 → 개인/보안 → 화면 잠금). 켜져 있으면 켤 때·돌아올 때 암호 입력 화면이 모든 것을 덮는다 */}
      <LockGate />
      {/* 편집 모드(숨은 편집 기능). 꺼져 있으면 아무것도 그리지 않는다(docs/EDITING.md 3절) */}
      <EditHost />
      {/* 기기 모양의 상태바·제스처 바(맨 위 층). 꺼져 있으면 아무것도 그리지 않는다 */}
      <DeviceChrome />
      {/* 넓은 화면에서 틀 밖에 뜨는 도구 상자(기기 바꾸기·녹화). 틀 밖(document.body)에 그려 녹화에 찍히지 않는다 */}
      <DevicePanel />
    </div>
  )
}

/**
 * 앱을 켤 때의 바탕(index.html 의 boot-dark: 시작 화면 주소로 열면 첫 그림부터 시작 화면 색 #111111)을 시작 화면이 끝나면 되돌린다.
 * 주소를 구독하므로 AppFrame 전체가 다시 그려지지 않게 따로 둔 빈 부품이다.
 */
function BootBackgroundReset() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    if (pathname !== '/') document.documentElement.classList.remove('boot-dark')
  }, [pathname])
  return null
}
