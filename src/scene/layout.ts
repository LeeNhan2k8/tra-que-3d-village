import { HERBS, type HerbId } from '../textures/leaves'

/**
 * Bố cục làng, dựng theo cách người Trà Quế thực sự chia ruộng.
 *
 * Tư liệu của Trung tâm Quản lý Bảo tồn Di sản Hội An ghi: khe giữa hai
 * luống rau chỉ khoảng 30 phân, vừa đủ đặt bàn chân khi tưới và thu hoạch.
 * Đó là rãnh đất, không phải lối đi. Lối đi thật trong làng là những dải
 * bê tông hẹp chạy giữa các vạt ruộng, và khách tham quan chỉ được đi trên
 * những dải ấy.
 *
 * Trục +Z là hướng cổng làng, -Z là hướng đầm Trà Quế.
 */

export const VILLAGE = {
  bounds: { minX: -34, maxX: 34, minZ: -27, maxZ: 40 },
  shoreZ: -26,
  waterY: -0.55,
  gateZ: 36,
  wellPos: [-27.5, 0, 6] as const,
  housePos: [28, 0, 16] as const,
  cansHome: [-24.5, 0, 1] as const,
  /** Nửa bề rộng trục bê tông chính từ cổng vào. */
  avenueHalfWidth: 1.4,
} as const

/* ---------------------------- kích thước ruộng ---------------------------- */

const BED_WIDTH = 1.2
/** Rãnh đất giữa hai luống — 30 phân, đúng như tư liệu ghi. */
const FURROW = 0.3
const BED_HEIGHT = 0.24
const BEDS_PER_PLOT = 5
const LANE_WIDTH = 1.1
const PLOT_WIDTH = BEDS_PER_PLOT * BED_WIDTH + (BEDS_PER_PLOT - 1) * FURROW
const PLOTS_PER_SIDE = 3

/** Hai khối ruộng, cách nhau bởi lối bê tông ngang. */
const BLOCKS = [
  { z: -12.5, length: 19 },
  { z: 13.5, length: 22 },
]

/** Cách che luống, theo đúng ba kiểu người làng vẫn dùng. */
export type Cover = 'none' | 'frond' | 'net'

export interface Bed {
  id: number
  x: number
  z: number
  width: number
  length: number
  height: number
  herb: HerbId
  cover: Cover
}

export interface Lane {
  x: number
  z: number
  width: number
  length: number
}

const lanes: Lane[] = []

function buildBeds(): Bed[] {
  const beds: Bed[] = []
  let id = 0

  for (const block of BLOCKS) {
    for (const side of [-1, 1]) {
      // Từ mép trục chính đi ra: lối bê tông, rồi một vạt 5 luống, lặp lại
      let cursor = VILLAGE.avenueHalfWidth
      for (let p = 0; p < PLOTS_PER_SIDE; p++) {
        lanes.push({
          x: side * (cursor + LANE_WIDTH / 2),
          z: block.z,
          width: LANE_WIDTH,
          length: block.length,
        })
        cursor += LANE_WIDTH

        const plotNear = cursor
        for (let b = 0; b < BEDS_PER_PLOT; b++) {
          const x = side * (plotNear + BED_WIDTH / 2 + b * (BED_WIDTH + FURROW))
          // Mỗi vạt trồng một giống, đúng kiểu luân canh theo vạt
          const herb = HERBS[(p + (side > 0 ? 1 : 0) + (block.z > 0 ? 2 : 0)) % HERBS.length].id
          // Khoảng 1/3 số luống đang được che: luống mới gieo thì phủ
          // tàu dừa nước, luống rau non thì căng lưới đen
          const roll = (id * 7 + p * 3) % 9
          const cover: Cover = roll < 2 ? 'frond' : roll < 3 ? 'net' : 'none'
          beds.push({
            id,
            x,
            z: block.z,
            width: BED_WIDTH,
            length: block.length,
            height: BED_HEIGHT,
            herb,
            cover,
          })
          id++
        }
        cursor += PLOT_WIDTH
      }
    }
  }
  return beds
}

export const BEDS: Bed[] = buildBeds()

/** Mép ngoài cùng của ruộng, để đặt hàng rào và cây cho khớp. */
export const FIELD_EDGE =
  VILLAGE.avenueHalfWidth + PLOTS_PER_SIDE * (LANE_WIDTH + PLOT_WIDTH)

/** Các dải bê tông: trục chính, lối ngang, và lối giữa các vạt. */
export function buildLanes(): Lane[] {
  const all: Lane[] = [...lanes]
  // Trục chính từ cổng chạy vào tới bờ đầm
  all.push({
    x: 0,
    z: (VILLAGE.gateZ + 3 + VILLAGE.shoreZ) / 2,
    width: VILLAGE.avenueHalfWidth * 2,
    length: VILLAGE.gateZ + 3 - VILLAGE.shoreZ,
  })
  // Lối ngang chia hai khối ruộng, và lối vòng ngoài cùng
  for (const z of [-1, 26]) {
    all.push({ x: 0, z, width: (FIELD_EDGE + 1.2) * 2, length: 1.3 })
  }
  for (const side of [-1, 1]) {
    all.push({
      x: side * (FIELD_EDGE + 0.65),
      z: 6,
      width: 1.3,
      length: 56,
    })
  }
  return all
}

export const BEDS_BY_HERB: Record<HerbId, Bed[]> = HERBS.reduce(
  (acc, spec) => {
    acc[spec.id] = BEDS.filter((b) => b.herb === spec.id)
    return acc
  },
  {} as Record<HerbId, Bed[]>,
)

export const COVERED_BEDS = BEDS.filter((b) => b.cover !== 'none')

/** Nền đất ở (x, z): mặt luống cao hơn rãnh và lối đi. */
export function groundHeightAt(x: number, z: number): number {
  for (const bed of BEDS) {
    if (Math.abs(x - bed.x) <= bed.width / 2 && Math.abs(z - bed.z) <= bed.length / 2) {
      return bed.height
    }
  }
  return 0
}

/** Giữ camera trong làng và không cho lội xuống đầm. */
export function clampToVillage(x: number, z: number): [number, number] {
  const b = VILLAGE.bounds
  const cx = Math.min(b.maxX - 1.2, Math.max(b.minX + 1.2, x))
  const cz = Math.min(b.maxZ - 1.2, Math.max(VILLAGE.shoreZ + 1.4, z))
  return [cx, cz]
}

export interface FencePost {
  x: number
  z: number
  rot: number
}

export function buildFence(): FencePost[] {
  const posts: FencePost[] = []
  const b = VILLAGE.bounds
  const step = 1.5
  for (let z = VILLAGE.shoreZ; z <= b.maxZ; z += step) {
    posts.push({ x: b.minX, z, rot: 0 })
    posts.push({ x: b.maxX, z, rot: 0 })
  }
  for (let x = b.minX; x <= b.maxX; x += step) {
    if (Math.abs(x) < 5) continue
    posts.push({ x, z: b.maxZ, rot: Math.PI / 2 })
  }
  return posts
}

/** Giàn tre lợp lá cho bí, bầu leo — vài cái rải trong ruộng. */
export const TRELLISES: Array<{ x: number; z: number; rot: number }> = [
  { x: -16.5, z: 26, rot: 0.1 },
  { x: 12.8, z: 26, rot: -0.14 },
  { x: -24.5, z: -1, rot: 0.05 },
  { x: 21.5, z: -1, rot: 0.2 },
]
