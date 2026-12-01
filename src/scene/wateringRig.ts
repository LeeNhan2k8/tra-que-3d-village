import * as THREE from 'three'

/**
 * Cầu nối giữa đôi thùng tưới và hệ hạt nước. Thùng tưới quyết định khi
 * nào vòi bắt đầu rót (sau khi gánh tới được luống), rồi gọi fireSpray.
 * Dùng callback thay vì state React để không re-render mỗi lần tưới.
 */
export interface SprayBurst {
  origin: THREE.Vector3
  target: THREE.Vector3
  /** Mốc thời gian của scene lúc bắt đầu rót. */
  at: number
}

type Handler = (burst: SprayBurst) => void

let handler: Handler | null = null

export function setSprayHandler(fn: Handler | null): void {
  handler = fn
}

export function fireSpray(burst: SprayBurst): void {
  handler?.(burst)
}

/** Thời lượng từng chặng của một lượt tưới (giây). */
export const POUR = {
  travel: 0.85,
  windUp: 0.18,
  hold: 0.95,
  release: 0.45,
} as const

export const POUR_TOTAL = POUR.travel + POUR.windUp + POUR.hold + POUR.release
