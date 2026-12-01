import { useSyncExternalStore } from 'react'

export type CameraMode = 'tour' | 'roam'
export type TimeOfDay = 'morning' | 'sunset'
export type Quality = 'high' | 'low'

export interface VillageState {
  /** Đã bấm "Bắt đầu tham quan" chưa (cũng là cử chỉ mở khoá Web Audio). */
  started: boolean
  mode: CameraMode
  timeOfDay: TimeOfDay
  /** Chỉ số điểm tham quan đang chọn trong HOTSPOTS. */
  hotspot: number
  cardOpen: boolean
  helpOpen: boolean
  audioOn: boolean
  perfOn: boolean
  fps: number
  drawCalls: number
  triangles: number
  quality: Quality
}

/**
 * Store ngoài React: Canvas của react-three-fiber dựng trên một reconciler
 * riêng, nên Context từ phía DOM không chắc chắn đi xuống được. Dùng
 * useSyncExternalStore để cả HUD (DOM) và scene (WebGL) đọc cùng một nguồn.
 * Selector chỉ trả về giá trị nguyên thuỷ để không tạo vòng lặp render.
 */
const prefersLowPower = (() => {
  if (typeof window === 'undefined') return false
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false
  const narrow = window.innerWidth < 820
  const fewCores = (navigator.hardwareConcurrency ?? 8) <= 2
  return (coarse && narrow) || fewCores
})()

let state: VillageState = {
  started: false,
  mode: 'tour',
  timeOfDay: 'morning',
  hotspot: 0,
  cardOpen: true,
  helpOpen: false,
  audioOn: false,
  perfOn: false,
  fps: 0,
  drawCalls: 0,
  triangles: 0,
  quality: prefersLowPower ? 'low' : 'high',
}

const listeners = new Set<() => void>()

export function getState(): VillageState {
  return state
}

export function setState(patch: Partial<VillageState>): void {
  let changed = false
  for (const key of Object.keys(patch) as (keyof VillageState)[]) {
    if (patch[key] !== undefined && state[key] !== patch[key]) {
      changed = true
      break
    }
  }
  if (!changed) return
  state = { ...state, ...patch }
  for (const fn of listeners) fn()
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

export function useVillage<T>(selector: (s: VillageState) => T): T {
  return useSyncExternalStore(
    subscribe,
    () => selector(state),
    () => selector(state),
  )
}

/* ------------------------------------------------------------------ */
/* Sự kiện tưới rau: truyền từ cú click trong scene tới thùng tưới và  */
/* hệ hạt nước. Không đi qua React state để tránh re-render mỗi lần.   */
/* ------------------------------------------------------------------ */

export interface WaterEvent {
  x: number
  z: number
  /** Mốc thời gian (giây, đồng hồ của scene) lúc phát sinh. */
  at: number
}

type WaterListener = (e: WaterEvent) => void
const waterListeners = new Set<WaterListener>()

export function emitWater(e: WaterEvent): void {
  for (const fn of waterListeners) fn(e)
}

export function onWater(fn: WaterListener): () => void {
  waterListeners.add(fn)
  return () => waterListeners.delete(fn)
}
