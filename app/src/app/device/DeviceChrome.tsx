import { useLocation } from 'react-router'
import { useActiveDevice, useDevicePrefs } from '@/app/device/devicePrefs'
import { useIntro } from '@/app/device/intro'
import { GalaxyNavHandle, GalaxyStatusBar, IosHomeIndicator, IosStatusBar, type Tone } from '@/app/device/StatusBars'

/*
 * 기기 모양의 상태바·제스처 바를 화면 틀(.app-frame) 맨 위 층에 그린다. 웹에서만(devicePrefs.ts).
 * 시스템이 그리는 것을 흉내 내므로 화면·시트·대화상자(#overlay-root, z-100)보다 위(z-300)에 있고, 누름은 통과시킨다.
 */

/** 바탕이 어두운 화면: 상태바 글자·제스처 바를 희게 그린다 */
function toneFor(pathname: string): Tone {
  if (pathname === '/') return 'dark' // 시작 화면(2026-12-21 부터 노란 #fae100 — 실제 앱 영상도 어두운 글자)
  if (pathname.startsWith('/add-friend/qr')) return 'light' // QR 스캔(검정)
  if (pathname === '/profile/me/edit') return 'light' // 프로필 편집(배경색 위 흰 글자)
  if (/^\/profile\/[^/]+(\/photo)?$/.test(pathname)) return 'light' // 프로필 · 프로필 사진
  return 'dark'
}

export function DeviceChrome() {
  const device = useActiveDevice()
  const prefs = useDevicePrefs()
  const { pathname } = useLocation()
  const intro = useIntro((s) => s.phase)
  if (!device) return null
  // 녹화 인트로의 홈 화면(어두운 바탕화면) 위에서는 흰 글자, 홈 화면에는 제스처 바가 없다(인트로 영상)
  const onHome = intro === 'ready' || intro === 'video'
  const tone = onHome ? 'light' : toneFor(pathname)
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[300]" data-testid="device-chrome">
      {device === 'galaxy' ? (
        <>
          <GalaxyStatusBar tone={tone} prefs={prefs} />
          {!onHome && <GalaxyNavHandle tone={tone} />}
        </>
      ) : (
        <>
          <IosStatusBar tone={tone} prefs={prefs} />
          {!onHome && <IosHomeIndicator tone={tone} />}
        </>
      )}
    </div>
  )
}
