import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { CROP_ACCEPT, cancelCropVideo, runCropFile, useCropJob } from '@/app/device/deviceActions'
import { DEVICE_LABEL, NETWORK_LABEL, deviceChromeAvailable, setDevicePrefs, useDevicePrefs, type DevicePrefs, type Network } from '@/app/device/devicePrefs'
import { canRecordFrame, captureFrame, clearRecorderError, endSharing, startRecording, stopRecording, useRecorder } from '@/app/device/recorder'
import { pickFile } from '@/components/edit/pickFile'
import { toast } from '@/components/overlay/toast'

/*
 * 틀 밖 도구 상자(웹 전용). docs/DEVICE.md 4절.
 *  - 넓은 화면(틀 옆에 자리가 있을 때)에만 왼쪽 위에 뜬다: 기기 바꾸기, 배터리·네트워크, 녹화 시작/정지, 캡처, 녹화·캡처 파일 자르기.
 *  - document.body 에 그려 화면 틀(.app-frame) 밖에 있으므로 녹화(틀만 찍음)에 들어가지 않는다.
 *  - 자리가 없어도 녹화 중에는 작은 "정지" 단추를 띄운다(브라우저의 "공유 중지"로도 멈출 수 있다).
 *  - 틀 안의 단위(u)는 틀 폭 기준이라 여기서는 쓰지 않고 px 로 그린다.
 * 같은 기능은 편집 메뉴(기기 모양·화면 녹화·화면 캡처·녹화용 전체 화면·녹화·캡처 파일 자르기)에도 있다.
 */

const PANEL_W = 208
const MARGIN = 16

/** 화면 틀 옆(왼쪽)에 도구 상자가 들어갈 자리가 있는지 */
function useRoomBeside(): boolean {
  const [room, setRoom] = useState(false)
  const device = useDevicePrefs((s) => s.device)
  useEffect(() => {
    const frame = document.querySelector('.app-frame')
    const check = () => {
      const r = frame?.getBoundingClientRect()
      setRoom(!!r && r.left >= PANEL_W + MARGIN * 2 && !document.fullscreenElement)
    }
    check()
    const ro = frame ? new ResizeObserver(check) : null
    if (frame) ro?.observe(frame)
    window.addEventListener('resize', check)
    document.addEventListener('fullscreenchange', check)
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', check)
      document.removeEventListener('fullscreenchange', check)
    }
  }, [device])
  return room
}

function useElapsed(running: boolean, startedAt: number): string {
  const [sec, setSec] = useState(0)
  useEffect(() => {
    if (!running) return
    const update = () => setSec(Math.floor((performance.now() - startedAt) / 1000))
    update()
    const id = window.setInterval(update, 250)
    return () => {
      window.clearInterval(id)
      setSec(0)
    }
  }, [running, startedAt])
  return `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`
}

const font: CSSProperties = {
  fontFamily: "'Noto Sans KR Variable', system-ui, sans-serif",
  fontSize: 13,
  lineHeight: '18px',
  color: '#222',
}

function Seg<T extends string>({ value, options, onChange, testId }: { value: T; options: { value: T; label: string }[]; onChange: (v: T) => void; testId: string }) {
  return (
    <div style={{ display: 'flex', background: '#eef0f2', borderRadius: 8, padding: 2, gap: 2 }} data-testid={testId}>
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          data-testid={`${testId}-${o.value}`}
          aria-pressed={o.value === value}
          style={{
            ...font,
            flex: 1,
            height: 28,
            border: 0,
            borderRadius: 6,
            cursor: 'pointer',
            background: o.value === value ? '#fff' : 'transparent',
            boxShadow: o.value === value ? '0 1px 2px rgba(0,0,0,.15)' : 'none',
            fontWeight: o.value === value ? 600 : 400,
          }}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      <span style={{ ...font, fontSize: 12, color: '#777' }}>{label}</span>
      {children}
    </div>
  )
}

function Button({ children, onClick, tone = 'plain', disabled, testId }: { children: ReactNode; onClick: () => void; tone?: 'plain' | 'rec' | 'stop'; disabled?: boolean; testId: string }) {
  const bg = tone === 'rec' ? '#ff3b30' : tone === 'stop' ? '#222' : '#eef0f2'
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      data-testid={testId}
      style={{
        ...font,
        height: 34,
        border: 0,
        borderRadius: 8,
        cursor: disabled ? 'default' : 'pointer',
        background: bg,
        color: tone === 'plain' ? '#222' : '#fff',
        fontWeight: 600,
        opacity: disabled ? 0.5 : 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 6,
      }}
    >
      {children}
    </button>
  )
}

function pickAndCrop(): void {
  void pickFile(CROP_ACCEPT).then((file) => {
    if (file) void runCropFile(file)
  })
}

function RecordButton() {
  const { status, startedAt } = useRecorder()
  const elapsed = useElapsed(status === 'recording', startedAt)
  if (status === 'recording')
    return (
      <Button tone="stop" onClick={stopRecording} testId="device-panel-stop">
        <span style={{ width: 10, height: 10, borderRadius: 2, background: '#ff3b30' }} />
        정지 · {elapsed}
      </Button>
    )
  const label = status === 'asking' ? '화면 공유 고르는 중…' : status === 'arming' ? '곧 시작합니다…' : status === 'saving' ? '저장하는 중…' : '녹화 시작'
  return (
    <Button tone="rec" onClick={() => void startRecording()} disabled={status !== 'idle'} testId="device-panel-record">
      <span style={{ width: 10, height: 10, borderRadius: 5, background: '#fff' }} />
      {label}
    </Button>
  )
}

function CaptureButton() {
  const capturing = useRecorder((s) => s.capturing)
  const [done, setDone] = useState(false)
  useEffect(() => {
    if (!done) return
    const id = window.setTimeout(() => setDone(false), 1500)
    return () => window.clearTimeout(id)
  }, [done])
  return (
    <Button
      onClick={() =>
        void captureFrame().then((ok) => {
          if (ok) setDone(true)
        })
      }
      disabled={capturing}
      testId="device-panel-capture"
    >
      {capturing ? '캡처하는 중…' : done ? '저장했어요 ✓' : '캡처 (PNG)'}
    </Button>
  )
}

/** 공유가 열려 있는 동안(캡처를 바로 찍을 수 있는 동안): 공유 끝내기 */
function SharingNote() {
  const { sharing, status } = useRecorder()
  if (!sharing || status !== 'idle') return null
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 6 }}>
      <span style={{ ...font, fontSize: 11, lineHeight: '15px', color: '#2a8a3e' }}>● 공유 중 — 캡처가 바로 찍혀요</span>
      <button type="button" onClick={endSharing} data-testid="device-panel-end-share" style={{ ...font, fontSize: 11, border: 0, background: 'none', color: '#888', cursor: 'pointer', textDecoration: 'underline', whiteSpace: 'nowrap' }}>
        공유 끝내기
      </button>
    </div>
  )
}

function Panel() {
  const prefs = useDevicePrefs()
  const recordable = canRecordFrame()
  const set = (patch: Partial<DevicePrefs>) => setDevicePrefs(patch)
  if (prefs.panelCollapsed)
    return (
      <button
        type="button"
        onClick={() => set({ panelCollapsed: false })}
        data-testid="device-panel-open"
        style={{ ...font, position: 'fixed', left: MARGIN, top: MARGIN, zIndex: 1000, height: 32, padding: '0 12px', border: 0, borderRadius: 16, background: '#fff', boxShadow: '0 1px 4px rgba(0,0,0,.18)', cursor: 'pointer' }}
      >
        화면 도구
      </button>
    )
  return (
    <div
      data-testid="device-panel"
      style={{ ...font, position: 'fixed', left: MARGIN, top: MARGIN, zIndex: 1000, width: PANEL_W, boxSizing: 'border-box', padding: 12, borderRadius: 12, background: '#fff', boxShadow: '0 2px 10px rgba(0,0,0,.15)', display: 'flex', flexDirection: 'column', gap: 10 }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <strong style={{ fontSize: 14 }}>화면 도구</strong>
        <button type="button" onClick={() => set({ panelCollapsed: true })} aria-label="접기" style={{ ...font, border: 0, background: 'none', cursor: 'pointer', color: '#888' }}>
          접기
        </button>
      </div>
      <Row label="기기">
        <Seg value={prefs.device} onChange={(device) => set({ device })} testId="device-panel-device" options={(['galaxy', 'iphone', 'off'] as const).map((value) => ({ value, label: DEVICE_LABEL[value] }))} />
      </Row>
      {prefs.device !== 'off' && (
        <>
          <Row label="네트워크">
            <Seg value={prefs.network} onChange={(network: Network) => set({ network })} testId="device-panel-network" options={(['wifi', 'lte', '5g'] as const).map((value) => ({ value, label: NETWORK_LABEL[value] }))} />
          </Row>
          <Row label={`배터리 ${prefs.battery}%`}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input type="range" min={1} max={100} value={prefs.battery} onChange={(e) => set({ battery: Number(e.target.value) })} style={{ flex: 1 }} data-testid="device-panel-battery" aria-label="배터리" />
              <label style={{ ...font, display: 'flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap' }}>
                <input type="checkbox" checked={prefs.charging} onChange={(e) => set({ charging: e.target.checked })} />
                충전
              </label>
            </div>
          </Row>
          <Row label="신호">
            <Seg value={String(prefs.signal) as '0' | '1' | '2' | '3' | '4'} onChange={(v) => set({ signal: Number(v) })} testId="device-panel-signal" options={(['0', '1', '2', '3', '4'] as const).map((value) => ({ value, label: value }))} />
          </Row>
          <Row label="휴대폰 시각(상태바)">
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <Seg value={prefs.timeMode} onChange={(timeMode) => set({ timeMode })} testId="device-panel-time" options={[{ value: 'app', label: '앱 시계' }, { value: 'custom', label: '직접' }]} />
              {prefs.timeMode === 'custom' && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <input
                    type="time"
                    value={prefs.timeValue}
                    onChange={(e) => {
                      if (e.target.value) set({ timeValue: e.target.value })
                    }}
                    aria-label="휴대폰 시각"
                    data-testid="device-panel-time-value"
                    style={{ ...font, flex: 1, minWidth: 0, height: 28, border: '1px solid #ddd', borderRadius: 6, padding: '0 6px' }}
                  />
                  <label style={{ ...font, display: 'flex', alignItems: 'center', gap: 3, whiteSpace: 'nowrap' }}>
                    <input type="checkbox" checked={prefs.timeRunning} onChange={(e) => set({ timeRunning: e.target.checked })} data-testid="device-panel-time-running" />
                    흐르게
                  </label>
                </div>
              )}
            </div>
          </Row>
        </>
      )}
      <div style={{ height: 1, background: '#eee' }} />
      {recordable ? (
        <>
          <RecordButton />
          <label style={{ ...font, display: 'flex', alignItems: 'center', gap: 4 }}>
            <input type="checkbox" checked={prefs.intro} onChange={(e) => set({ intro: e.target.checked })} data-testid="device-panel-intro" />
            녹화 앞에 인트로(홈 화면에서 카톡 열기)
          </label>
          <CaptureButton />
          <SharingNote />
          <span style={{ ...font, fontSize: 11, lineHeight: '15px', color: '#888' }}>공유 창에서 "이 탭"을 고르면 카톡 화면만 찍힙니다. 녹화는 정지하면, 캡처는 바로 파일로 저장돼요.</span>
        </>
      ) : (
        <span style={{ ...font, fontSize: 11, lineHeight: '15px', color: '#888' }}>이 브라우저는 카톡 화면만 녹화·캡처할 수 없습니다(PC 크롬·엣지에서 됩니다).</span>
      )}
      <Button onClick={pickAndCrop} testId="device-panel-crop">
        녹화·캡처 파일 자르기
      </Button>
    </div>
  )
}

/** 자리가 없는데 녹화 중일 때: 작은 정지 단추만 */
function FloatingStop() {
  const { status, startedAt } = useRecorder()
  const elapsed = useElapsed(status === 'recording', startedAt)
  if (status !== 'recording') return null
  return (
    <button
      type="button"
      onClick={stopRecording}
      data-testid="device-floating-stop"
      style={{ ...font, position: 'fixed', left: 8, top: 8, zIndex: 1000, height: 32, padding: '0 12px', border: 0, borderRadius: 16, background: 'rgba(0,0,0,.75)', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6 }}
    >
      <span style={{ width: 9, height: 9, borderRadius: 2, background: '#ff3b30' }} />
      {elapsed}
    </button>
  )
}

/** 녹화 파일 자르기 진행 화면: 잘린 모습(미리 보기)과 진행 막대, 취소 */
function CropOverlay() {
  const { job, busy } = useCropJob()
  const holder = useRef<HTMLDivElement>(null)
  const [progress, setProgress] = useState(0)
  useEffect(() => {
    if (!job || !holder.current) return
    const canvas = job.canvas
    holder.current.append(canvas)
    const id = window.setInterval(() => setProgress(job.progress()), 200)
    return () => {
      window.clearInterval(id)
      canvas.remove()
    }
  }, [job])
  if (!busy) return null
  return (
    <div style={{ ...font, position: 'fixed', inset: 0, zIndex: 2000, background: 'rgba(0,0,0,.85)', color: '#fff', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, padding: 16 }} data-testid="crop-overlay">
      <div ref={holder} style={{ height: '65vh', aspectRatio: '9 / 19', display: 'flex' }} />
      <div style={{ color: '#fff' }}>{job ? `카톡 화면만 남기는 중… ${Math.round(progress * 100)}%` : '영상을 살펴보는 중…'}</div>
      <div style={{ width: 240, height: 4, borderRadius: 2, background: 'rgba(255,255,255,.25)' }}>
        <div style={{ width: `${progress * 100}%`, height: '100%', borderRadius: 2, background: '#fee500' }} />
      </div>
      <div style={{ fontSize: 12, color: 'rgba(255,255,255,.6)' }}>영상 길이만큼 걸립니다. 이 화면을 켜 둔 채 기다려 주세요.</div>
      <button type="button" onClick={cancelCropVideo} style={{ ...font, color: '#fff', height: 34, padding: '0 16px', border: '1px solid rgba(255,255,255,.4)', borderRadius: 8, background: 'none', cursor: 'pointer' }}>
        취소
      </button>
    </div>
  )
}

/** 녹화 실패 이유를 알림으로 */
function RecorderErrors() {
  const error = useRecorder((s) => s.error)
  useEffect(() => {
    if (!error) return
    toast(error, 3500)
    clearRecorderError()
  }, [error])
  return null
}

/**
 * 녹화·캡처(공유) 중 마우스 커서가 영상에 찍히지 않게(2026-12-22 사용자 요청).
 *   - 카톡 화면(.app-frame) 위에서는 진짜 커서를 숨긴다(html.rec-hide-cursor, index.css).
 *   - 대신 틀 밖(document.body)에 가짜 커서(작은 원)를 그려 누르는 자리는 보이게 한다.
 *     Element Capture 로 공유하면 틀과 그 자식만 찍혀 가짜 커서는 영상에 안 나온다.
 *     Region Capture(사각형 자르기)로 공유된 때는 가짜 커서도 찍히므로 그리지 않는다(그때는 커서 없이 누른다).
 */
function RecordCursor() {
  const { sharing, elementCapture } = useRecorder()
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null)
  useEffect(() => {
    if (!sharing) return
    document.documentElement.classList.add('rec-hide-cursor')
    const move = (e: PointerEvent) => setPos({ x: e.clientX, y: e.clientY })
    window.addEventListener('pointermove', move, { passive: true })
    return () => {
      document.documentElement.classList.remove('rec-hide-cursor')
      window.removeEventListener('pointermove', move)
      setPos(null)
    }
  }, [sharing])
  if (!sharing || !elementCapture || !pos) return null
  return createPortal(
    <div
      aria-hidden
      data-testid="record-cursor"
      style={{
        position: 'fixed',
        left: pos.x - 9,
        top: pos.y - 9,
        width: 18,
        height: 18,
        borderRadius: 9,
        background: 'rgba(0,0,0,.25)',
        border: '2px solid rgba(255,255,255,.9)',
        boxShadow: '0 0 2px rgba(0,0,0,.5)',
        pointerEvents: 'none',
        zIndex: 2147483647,
      }}
    />,
    document.body,
  )
}

export function DevicePanel() {
  const room = useRoomBeside()
  if (!deviceChromeAvailable) return null
  return (
    <>
      <RecorderErrors />
      <RecordCursor />
      {createPortal(
        <>
          {room ? <Panel /> : <FloatingStop />}
          <CropOverlay />
        </>,
        document.body,
      )}
    </>
  )
}
