import * as THREE from 'three'
import type { TimeOfDay } from '../store'
import type { L } from '../i18n'

/**
 * Hai thời điểm trong ngày của làng rau. Mọi giá trị đều được nội suy
 * mượt khi người dùng bật/tắt, nên không có cú nhảy ánh sáng nào.
 */
export interface AtmoPreset {
  label: L
  caption: L
  /** Hướng từ gốc toạ độ tới mặt trời. */
  sunDir: THREE.Vector3
  sunColor: THREE.Color
  sunIntensity: number
  hemiSky: THREE.Color
  hemiGround: THREE.Color
  hemiIntensity: number
  ambient: number
  fogColor: THREE.Color
  fogNear: number
  fogFar: number
  skyZenith: THREE.Color
  skyHorizon: THREE.Color
  waterShallow: THREE.Color
  waterDeep: THREE.Color
  exposure: number
}

export const PRESETS: Record<TimeOfDay, AtmoPreset> = {
  morning: {
    label: { vi: 'Sáng sớm', en: 'Early morning' },
    caption: { vi: '6:30 · Nắng mai', en: '6:30 · Morning sun' },
    sunDir: new THREE.Vector3(0.94, 0.22, 0.26).normalize(),
    sunColor: new THREE.Color('#ffe3bc'),
    sunIntensity: 2.15,
    hemiSky: new THREE.Color('#bfd9e8'),
    hemiGround: new THREE.Color('#9a9376'),
    hemiIntensity: 0.82,
    ambient: 0.34,
    fogColor: new THREE.Color('#cfdfe0'),
    fogNear: 52,
    fogFar: 260,
    skyZenith: new THREE.Color('#9dc5e2'),
    skyHorizon: new THREE.Color('#dfe6dd'),
    waterShallow: new THREE.Color('#6aa79a'),
    waterDeep: new THREE.Color('#23544e'),
    exposure: 1,
  },
  sunset: {
    label: { vi: 'Hoàng hôn', en: 'Sunset' },
    caption: { vi: '17:00 · Chiều tà', en: '17:00 · Late light' },
    sunDir: new THREE.Vector3(-0.92, 0.27, -0.28).normalize(),
    sunColor: new THREE.Color('#ffb173'),
    sunIntensity: 1.95,
    hemiSky: new THREE.Color('#b9a88c'),
    hemiGround: new THREE.Color('#6d5539'),
    hemiIntensity: 0.66,
    ambient: 0.3,
    fogColor: new THREE.Color('#d4b296'),
    fogNear: 40,
    fogFar: 215,
    skyZenith: new THREE.Color('#4b6b8e'),
    skyHorizon: new THREE.Color('#edb277'),
    waterShallow: new THREE.Color('#7b8d78'),
    waterDeep: new THREE.Color('#2b4147'),
    exposure: 0.98,
  },
}

/**
 * Trạng thái khí quyển hiện tại (đã nội suy). Sky ghi vào đây mỗi frame,
 * mặt nước và hệ hạt đọc ra — không đi qua React nên không tốn re-render.
 */
export interface AtmoState {
  sunDir: THREE.Vector3
  sunColor: THREE.Color
  skyHorizon: THREE.Color
  waterShallow: THREE.Color
  waterDeep: THREE.Color
  /** 0 = sáng sớm, 1 = hoàng hôn. */
  blend: number
}

export function createAtmoState(): AtmoState {
  const p = PRESETS.morning
  return {
    sunDir: p.sunDir.clone(),
    sunColor: p.sunColor.clone(),
    skyHorizon: p.skyHorizon.clone(),
    waterShallow: p.waterShallow.clone(),
    waterDeep: p.waterDeep.clone(),
    blend: 0,
  }
}

/** Nội suy toàn bộ tham số giữa hai preset theo hệ số t. */
export function lerpAtmo(t: number, out: AtmoState): AtmoPreset {
  const a = PRESETS.morning
  const b = PRESETS.sunset
  out.blend = t
  out.sunDir.copy(a.sunDir).lerp(b.sunDir, t).normalize()
  out.sunColor.copy(a.sunColor).lerp(b.sunColor, t)
  out.skyHorizon.copy(a.skyHorizon).lerp(b.skyHorizon, t)
  out.waterShallow.copy(a.waterShallow).lerp(b.waterShallow, t)
  out.waterDeep.copy(a.waterDeep).lerp(b.waterDeep, t)
  return t < 0.5 ? a : b
}

/** Giá trị số nội suy giữa hai preset (dùng cho cường độ, sương mù...). */
export function mixNum(key: keyof AtmoPreset, t: number): number {
  const a = PRESETS.morning[key]
  const b = PRESETS.sunset[key]
  if (typeof a !== 'number' || typeof b !== 'number') return 0
  return a + (b - a) * t
}
