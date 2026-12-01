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
  /** Giếng đá Chăm thế kỷ XV — thân trên vuông, phần dưới tròn. */
  wellPos: [-27.5, 0, 6] as const,
  /** Lăng Thượng thư Bộ binh Nguyễn Điển, cách giếng vài chục mét. */
  tombPos: [-27, 0, -13] as const,
  /** Miếu Ngũ Hành Tiên Nương. */
  shrinePos: [26.5, 0, -9] as const,
  /** Nhà cổ, nay là homestay và nơi dạy nấu ăn. */
  housePos: [28, 0, 16] as const,
  /** Nhà trải nghiệm: ngâm chân thảo mộc và lớp nấu ăn. */
  pavilionPos: [26.5, 0, 27] as const,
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

/**
 * Vùng có công trình — cỏ dại không mọc xuyên qua nền gạch hay sân đá.
 * Mỗi mục là tâm và nửa kích thước theo X, Z.
 */
const PAVED: Array<[number, number, number, number]> = [
  [VILLAGE.wellPos[0], VILLAGE.wellPos[2], 3.1, 3.1],
  [VILLAGE.tombPos[0], VILLAGE.tombPos[2], 10.5, 10.5],
  [VILLAGE.shrinePos[0], VILLAGE.shrinePos[2], 2.6, 2.6],
  [VILLAGE.housePos[0], VILLAGE.housePos[2], 6.2, 6.6],
  [VILLAGE.pavilionPos[0], VILLAGE.pavilionPos[2], 3.8, 4.6],
  [0, VILLAGE.gateZ, 6, 2.5],
]

export function isPaved(x: number, z: number): boolean {
  for (const [cx, cz, hx, hz] of PAVED) {
    if (Math.abs(x - cx) <= hx && Math.abs(z - cz) <= hz) return true
  }
  return false
}

const lanes: Lane[] = []

/** Cắt một luống thành các đoạn không chạm khuôn viên công trình nào. */
function splitAroundPaved(
  x: number,
  centerZ: number,
  length: number,
): Array<{ z: number; length: number }> {
  let spans: Array<[number, number]> = [[centerZ - length / 2, centerZ + length / 2]]

  for (const [cx, cz, hx, hz] of PAVED) {
    // Chừa thêm nửa mét cho khỏi sát rạt vào chân tường
    if (Math.abs(x - cx) > hx + BED_WIDTH / 2 + 0.5) continue
    const lo = cz - hz - 0.5
    const hi = cz + hz + 0.5
    const next: Array<[number, number]> = []
    for (const [a, b] of spans) {
      if (hi <= a || lo >= b) next.push([a, b])
      else {
        if (a < lo) next.push([a, lo])
        if (hi < b) next.push([hi, b])
      }
    }
    spans = next
  }

  return spans.map(([a, b]) => ({ z: (a + b) / 2, length: b - a }))
}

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

          // Luống nào vướng khuôn viên công trình thì cắt thành đoạn né ra,
          // chứ không chạy xuyên qua lăng mộ hay sân miếu.
          for (const seg of splitAroundPaved(x, block.z, block.length)) {
            if (seg.length < 2.5) continue
            const roll = (id * 7 + p * 3) % 9
            const cover: Cover = roll < 2 ? 'frond' : roll < 3 ? 'net' : 'none'
            beds.push({
              id,
              x,
              z: seg.z,
              width: BED_WIDTH,
              length: seg.length,
              height: BED_HEIGHT,
              herb,
              cover,
            })
            id++
          }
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
