import { HERBS, type HerbId } from '../textures/leaves'

/**
 * Bố cục làng, dùng chung cho mọi thành phần trong scene và cho cả
 * phần giới hạn di chuyển của camera. Trục +Z là hướng cổng làng,
 * -Z là hướng đầm Trà Quế.
 */

export const VILLAGE = {
  /** Mép ngoài của làng (hàng rào tre). */
  bounds: { minX: -36, maxX: 36, minZ: -27, maxZ: 40 },
  /** Mặt nước đầm bắt đầu từ đây trở về -Z. */
  shoreZ: -26,
  waterY: -0.55,
  gateZ: 36,
  wellPos: [-28.5, 0, 8] as const,
  housePos: [30, 0, 16] as const,
  cansHome: [-25.5, 0, 1.5] as const,
  /** Lối đi chính lát gạch, chạy từ cổng vào giữa ruộng. */
  avenueHalfWidth: 1.9,
} as const

export interface Bed {
  id: number
  /** Tâm luống. */
  x: number
  z: number
  width: number
  length: number
  height: number
  herb: HerbId
}

const BED_WIDTH = 2.3
const BED_GAP = 1.1
const BED_HEIGHT = 0.34
const PITCH = BED_WIDTH + BED_GAP

/** Hai khối ruộng, cách nhau bằng lối đi ngang. */
const BLOCKS = [
  { z: -12.5, length: 19 },
  { z: 14, length: 20 },
]

function buildBeds(): Bed[] {
  const beds: Bed[] = []
  let id = 0
  for (const block of BLOCKS) {
    for (let col = 0; col < 12; col++) {
      // 6 luống mỗi bên lối đi chính
      const side = col < 6 ? -1 : 1
      const rank = col < 6 ? 5 - col : col - 6
      const x = side * (VILLAGE.avenueHalfWidth + BED_WIDTH / 2 + 0.55 + rank * PITCH)
      beds.push({
        id,
        x,
        z: block.z,
        width: BED_WIDTH,
        length: block.length,
        height: BED_HEIGHT,
        // Luân phiên giống rau để mỗi lối đi đều đi qua đủ bốn loại
        herb: HERBS[(rank + (side > 0 ? 2 : 0) + (block.z > 0 ? 1 : 0)) % HERBS.length].id,
      })
      id++
    }
  }
  return beds
}

export const BEDS: Bed[] = buildBeds()

export const BEDS_BY_HERB: Record<HerbId, Bed[]> = HERBS.reduce(
  (acc, spec) => {
    acc[spec.id] = BEDS.filter((b) => b.herb === spec.id)
    return acc
  },
  {} as Record<HerbId, Bed[]>,
)

/** Nền đất ở vị trí (x, z): mặt luống cao hơn lối đi. */
export function groundHeightAt(x: number, z: number): number {
  for (const bed of BEDS) {
    if (
      Math.abs(x - bed.x) <= bed.width / 2 &&
      Math.abs(z - bed.z) <= bed.length / 2
    ) {
      return bed.height
    }
  }
  return 0
}

/** Giữ camera trong phạm vi làng và không cho lội xuống đầm. */
export function clampToVillage(x: number, z: number): [number, number] {
  const b = VILLAGE.bounds
  const cx = Math.min(b.maxX - 1.2, Math.max(b.minX + 1.2, x))
  const cz = Math.min(b.maxZ - 1.2, Math.max(VILLAGE.shoreZ + 1.4, z))
  return [cx, cz]
}

/** Mảng mô tả hàng rào tre quanh làng, chừa khoảng trống cho cổng. */
export interface FencePost {
  x: number
  z: number
  rot: number
}

export function buildFence(): FencePost[] {
  const posts: FencePost[] = []
  const b = VILLAGE.bounds
  const step = 1.5
  // Hai cạnh dọc
  for (let z = VILLAGE.shoreZ; z <= b.maxZ; z += step) {
    posts.push({ x: b.minX, z, rot: 0 })
    posts.push({ x: b.maxX, z, rot: 0 })
  }
  // Cạnh ngang phía cổng, chừa lối vào
  for (let x = b.minX; x <= b.maxX; x += step) {
    if (Math.abs(x) < 5) continue
    posts.push({ x, z: b.maxZ, rot: Math.PI / 2 })
  }
  return posts
}
