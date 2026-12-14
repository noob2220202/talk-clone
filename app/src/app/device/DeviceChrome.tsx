import { useLocation } from 'react-router'
import { useActiveDevice, useDevicePrefs } from '@/app/device/devicePrefs'
import { GalaxyNavHandle, GalaxyStatusBar, IosHomeIndicator, IosStatusBar, type Tone } from '@/app/device/StatusBars'

/*
 * 기기 모양의 상태바·제스처 바를 화면 틀(.app-frame) 맨 위 층에 그린다. 웹에서만(devicePrefs.ts).
 * 시스템이 그리는 것을 흉내 내므로 화면·시트·대화상자(#overlay-root, z-100)보다 위(z-300)에 있고, 누름은 통과시킨다.
 */

/** 바탕이 어두운 화면: 상태바 글자·제스처 바를 희게 그린다 */
function toneFor(pathname: string): Tone {
  if (pathname === '/') return 'light' // 시작 화면(#111111)
  if (pathname.startsWith('/add-friend/qr')) return 'light' // QR 스캔(검정)
  if (pathname === '/profile/me/edit') return 'light' // 프로필 편집(배경색 위 흰 글자)
  if (/^\/profile\/[^/]+(\/photo)?$/.test(pathname)) return 'light' // 프로필 · 프로필 사진
  return 'dark'
}

export function DeviceChrome() {
  const device = useActiveDevice()
  const prefs = useDevicePrefs()
  const { pathname } = useLocation()
  if (!device) return null
  const tone = toneFor(pathname)
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[300]" data-testid="device-chrome">
      {device === 'galaxy' ? (
        <>
          <GalaxyStatusBar tone={tone} prefs={prefs} />
          <GalaxyNavHandle tone={tone} />
        </>
      ) : (
        <>
          <IosStatusBar tone={tone} prefs={prefs} />
          <IosHomeIndicator tone={tone} />
        </>
      )}
    </div>
  )
}
