import { create } from 'zustand'
import { DEVICE_LABEL, NETWORK_LABEL, getActiveDevice, setDevicePrefs, useDevicePrefs, type DevicePrefs, type Network } from '@/app/device/devicePrefs'
import { DEVICE_SPECS } from '@/app/device/deviceSpecs'
import { cropImage, startCrop, type CropJob } from '@/app/device/cropVideo'
import { openEditSheet } from '@/components/edit/editSheets'
import { downloadBlob } from '@/components/edit/pickFile'
import { toast } from '@/components/overlay/toast'

/*
 * 기기 모양·녹화의 동작(편집 메뉴와 틀 밖 도구 상자가 함께 쓴다). docs/DEVICE.md.
 */

/** 기기 모양 시트: 기기 · 배터리 · 충전 · 네트워크 · 신호 */
export function openDeviceSheet(): void {
  const p = useDevicePrefs.getState()
  type View = Pick<DevicePrefs, 'device' | 'battery' | 'charging' | 'network' | 'signal'>
  openEditSheet<View>({
    title: '기기 모양',
    value: { device: p.device, battery: p.battery, charging: p.charging, network: p.network, signal: p.signal },
    fields: [
      {
        kind: 'select',
        key: 'device',
        label: '기기',
        options: (['galaxy', 'iphone', 'off'] as const).map((value) => ({ value, label: DEVICE_LABEL[value] })),
        help: '웹에서만 보입니다. 안드로이드 앱에서는 폰이 직접 그립니다.',
      },
      { kind: 'number', key: 'battery', label: '배터리(%)', min: 1, max: 100 },
      { kind: 'toggle', key: 'charging', label: '충전 중' },
      {
        kind: 'select',
        key: 'network',
        label: '네트워크',
        options: (['wifi', 'lte', '5g'] as const).map((value) => ({ value, label: NETWORK_LABEL[value] })),
      },
      { kind: 'number', key: 'signal', label: '신호 막대', min: 0, max: 4 },
    ],
    onSave: (v) => setDevicePrefs({ ...v, network: v.network as Network }),
    testId: 'edit-sheet-device',
  })
}

/* ─────────────── 녹화 파일 자르기(진행 화면은 DevicePanel.tsx 의 CropOverlay) ─────────────── */

type CropState = { job: CropJob | null; busy: boolean }
export const useCropJob = create<CropState>(() => ({ job: null, busy: false }))

/** 자를 때 쓸 기기 비율: 지금 그리는 기기(꺼져 있으면 갤럭시) */
function currentAspect(): number {
  const spec = DEVICE_SPECS[getActiveDevice() ?? 'galaxy']
  return spec.aspectW / spec.aspectH
}

function cropFileName(original: string, mime: string): string {
  const base = original.replace(/\.[^.]+$/, '') || 'recording'
  const ext = mime === 'image/png' ? 'png' : mime.startsWith('video/mp4') ? 'mp4' : 'webm'
  return `${base}_crop.${ext}`
}

/** "녹화·캡처 파일 자르기"가 받는 파일 */
export const CROP_ACCEPT = 'video/*,image/*'

/** 고른 파일이 사진이면 바로 잘라 PNG 로, 영상이면 진행 화면을 띄우고 다시 찍는다 */
export async function runCropFile(file: File): Promise<void> {
  if (file.type.startsWith('image/')) {
    try {
      const blob = await cropImage(file, currentAspect())
      downloadBlob(blob, cropFileName(file.name, 'image/png'))
      toast('잘라 낸 사진을 내려받았습니다')
    } catch (e) {
      toast(e instanceof Error ? e.message : '사진을 자르지 못했습니다')
    }
    return
  }
  await runCropVideo(file)
}

export async function runCropVideo(file: File): Promise<void> {
  if (useCropJob.getState().busy) return
  useCropJob.setState({ busy: true, job: null })
  try {
    const job = await startCrop(file, currentAspect())
    useCropJob.setState({ job })
    const blob = await job.done
    downloadBlob(blob, cropFileName(file.name, blob.type))
    toast('잘라 낸 영상을 내려받았습니다')
  } catch (e) {
    const message = e instanceof Error ? e.message : '영상을 자르지 못했습니다'
    toast(message)
  } finally {
    useCropJob.setState({ busy: false, job: null })
  }
}

export function cancelCropVideo(): void {
  useCropJob.getState().job?.cancel()
}
