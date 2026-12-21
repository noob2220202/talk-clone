import { create } from 'zustand'
import { readContent, setContent, useContent } from '@/data/content'

/*
 * 화면 잠금(설정 → 개인/보안 → 화면 잠금). 2026-12-21 사용자 요청: 실제 앱은 켤 때 암호 입력 화면이 뜬다
 * (영상 0a5f623c 의 까만 화면 = 녹화가 막힌 잠금 화면, 모습은 사용자가 보낸 사진 1000006545.jpg).
 * 지문 팝업은 넣지 않는다(사용자).
 * 암호는 4자리 숫자. 저장소 화면 내용 settings.lock 에 SHA-256 값만 둔다(숫자 그대로는 두지 않음).
 */

export const LOCK_KEY = 'settings.lock'
export type LockSettings = { hash: string | null }
const LOCK_DEFAULT: LockSettings = { hash: null }
export const CODE_LENGTH = 4

export function useLockSettings(): LockSettings {
  return useContent<LockSettings>(LOCK_KEY, LOCK_DEFAULT)
}

export function isLockEnabled(): boolean {
  return Boolean(readContent<LockSettings>(LOCK_KEY, LOCK_DEFAULT).hash)
}

export async function hashCode(code: string): Promise<string> {
  const data = new TextEncoder().encode(`talk-clone-lock:${code}`)
  const buf = await crypto.subtle.digest('SHA-256', data)
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

export async function setLockCode(code: string | null): Promise<void> {
  await setContent(LOCK_KEY, { hash: code ? await hashCode(code) : null } satisfies LockSettings)
}

export async function checkLockCode(code: string): Promise<boolean> {
  const { hash } = readContent<LockSettings>(LOCK_KEY, LOCK_DEFAULT)
  return Boolean(hash) && (await hashCode(code)) === hash
}

/** 지금 잠겨 있는지. 앱을 켤 때(설정돼 있으면) 잠그고, 다른 앱에 갔다가 돌아오면 다시 잠근다(LockGate) */
export const useLockStore = create<{ locked: boolean; setLocked: (v: boolean) => void }>((set) => ({
  locked: false,
  setLocked: (locked) => set({ locked }),
}))
