import * as THREE from 'three'
import type { L } from '../i18n'

/**
 * Lá của bốn giống rau chính ở Trà Quế được vẽ bằng Canvas 2D path.
 * Mỗi giống trả về một texture RGBA duy nhất: kênh màu dùng làm albedo,
 * kênh alpha dùng để cắt hình lá qua alphaTest (không cần blend, nên
 * không phải sắp xếp thứ tự vẽ cho hàng nghìn instance).
 */

export type HerbId = 'hung-que' | 'tia-to' | 'rau-ram' | 'diep-ca'

export interface HerbSpec {
  id: HerbId
  /** Tên hiển thị trong UI. */
  name: L
  /** Chú thích ngắn về dáng lá. */
  note: L
  /** Tên khoa học, cho thẻ thông tin. */
  latin: string
  /** Màu đại diện dùng cho chú giải và tint từng cây. */
  swatch: string
  /** Chiều cao bụi rau (m). */
  height: number
  /** Số lá trong một bụi. */
  leaves: number
  /** Bề rộng lá so với chiều dài. */
  width: number
  /** Vị trí chỗ phình rộng nhất của lá (0 = cuống, 1 = chóp). */
  bulge: number
  /** Độ sâu răng mép lá. */
  serration: number
  /** Số răng mép lá. */
  teeth: number
  /** Lá hình tim (có hai thuỳ ở cuống). */
  cordate: boolean
  /** Hai màu nền của mặt lá. */
  fill: [string, string]
  /** Màu gân lá. */
  vein: string
  /** Màu viền mép lá. */
  rim: string
  /** Vệt chevron sẫm giữa lá (rau răm), rỗng nếu không có. */
  chevron: string | null
}

export const HERBS: HerbSpec[] = [
  {
    id: 'hung-que',
    name: { vi: 'Húng quế', en: 'Sweet basil' },
    note: { vi: 'Lá xanh bóng', en: 'Glossy green leaf' },
    latin: 'Ocimum basilicum',
    swatch: '#6fb254',
    height: 0.34,
    leaves: 7,
    width: 0.3,
    bulge: 0.42,
    serration: 0.05,
    teeth: 7,
    cordate: false,
    fill: ['#4f9640', '#8ccb5f'],
    vein: '#9ccb6f',
    rim: '#3b7030',
    chevron: null,
  },
  {
    id: 'tia-to',
    name: { vi: 'Tía tô', en: 'Perilla' },
    note: { vi: 'Mặt lá tím thẫm', en: 'Deep purple face' },
    latin: 'Perilla frutescens',
    swatch: '#8e4068',
    height: 0.3,
    leaves: 6,
    width: 0.4,
    bulge: 0.36,
    serration: 0.16,
    teeth: 9,
    cordate: false,
    fill: ['#66294a', '#a85078'],
    vein: '#a86084',
    rim: '#4d1c38',
    chevron: null,
  },
  {
    id: 'rau-ram',
    name: { vi: 'Rau răm', en: 'Vietnamese coriander' },
    note: { vi: 'Lá nhọn viền nâu', en: 'Narrow, dark chevron' },
    latin: 'Persicaria odorata',
    swatch: '#569646',
    height: 0.26,
    leaves: 9,
    width: 0.17,
    bulge: 0.34,
    serration: 0.0,
    teeth: 0,
    cordate: false,
    fill: ['#44823a', '#7cb75e'],
    vein: '#8bbd6a',
    rim: '#356428',
    chevron: '#5a3326',
  },
  {
    id: 'diep-ca',
    name: { vi: 'Diếp cá', en: 'Fish mint' },
    note: { vi: 'Lá hình tim mép đỏ', en: 'Heart-shaped, red edge' },
    latin: 'Houttuynia cordata',
    swatch: '#74ad51',
    height: 0.22,
    leaves: 6,
    width: 0.46,
    bulge: 0.28,
    serration: 0.0,
    teeth: 0,
    cordate: true,
    fill: ['#5d9a42', '#9ac96a'],
    vein: '#a9543a',
    rim: '#b2583c',
    chevron: null,
  },
]

const SIZE = 192
const cache = new Map<HerbId, THREE.CanvasTexture>()

/** Nửa bề rộng lá tại vị trí t (0 = cuống → 1 = chóp). */
function halfWidth(t: number, s: HerbSpec): number {
  // Đẩy chỗ phình về phía cuống bằng cách bẻ cong tham số t
  const p = Math.log(0.5) / Math.log(s.bulge)
  let w = s.width * Math.pow(Math.sin(Math.PI * Math.pow(t, p)), 0.72)
  if (s.cordate && t < 0.22) {
    // Hai thuỳ hình tim ở sát cuống
    w += s.width * 0.55 * Math.sin((Math.PI * t) / 0.22)
  }
  if (s.teeth > 0 && s.serration > 0) {
    const saw = Math.abs(((t * s.teeth) % 1) * 2 - 1)
    w *= 1 - s.serration * (1 - saw)
  }
  return Math.max(0, w)
}

function leafOutline(s: HerbSpec, steps = 72): Array<[number, number]> {
  const pts: Array<[number, number]> = []
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    pts.push([0.5 + halfWidth(t, s), 0.96 - t * 0.92])
  }
  for (let i = steps; i >= 0; i--) {
    const t = i / steps
    pts.push([0.5 - halfWidth(t, s), 0.96 - t * 0.92])
  }
  return pts
}

function tracePath(ctx: CanvasRenderingContext2D, pts: Array<[number, number]>) {
  ctx.beginPath()
  pts.forEach(([x, y], i) => {
    const px = x * SIZE
    const py = y * SIZE
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  })
  ctx.closePath()
}

function paintLeaf(ctx: CanvasRenderingContext2D, s: HerbSpec) {
  const pts = leafOutline(s)

  // Mặt lá: gradient từ cuống sẫm lên chóp sáng
  const grad = ctx.createLinearGradient(0, SIZE, 0, 0)
  grad.addColorStop(0, s.fill[0])
  grad.addColorStop(0.65, s.fill[1])
  grad.addColorStop(1, s.fill[1])
  tracePath(ctx, pts)
  ctx.fillStyle = grad
  ctx.fill()

  // Viền mép lá — để mảnh, viền dày làm cả luống trông như cỏ cháy
  ctx.save()
  tracePath(ctx, pts)
  ctx.clip()
  ctx.lineWidth = s.id === 'diep-ca' ? 4 : 2.2
  ctx.strokeStyle = s.rim
  tracePath(ctx, pts)
  ctx.stroke()

  // Vệt chevron sẫm đặc trưng của rau răm
  if (s.chevron) {
    ctx.globalAlpha = 0.55
    ctx.strokeStyle = s.chevron
    ctx.lineWidth = SIZE * 0.1
    ctx.beginPath()
    ctx.moveTo(SIZE * 0.3, SIZE * 0.42)
    ctx.lineTo(SIZE * 0.5, SIZE * 0.56)
    ctx.lineTo(SIZE * 0.7, SIZE * 0.42)
    ctx.stroke()
    ctx.globalAlpha = 1
  }

  // Gân chính
  ctx.strokeStyle = s.vein
  ctx.globalAlpha = 0.8
  ctx.lineWidth = 2.4
  ctx.beginPath()
  ctx.moveTo(SIZE * 0.5, SIZE * 0.96)
  ctx.lineTo(SIZE * 0.5, SIZE * 0.05)
  ctx.stroke()

  // Gân phụ toả ra hai bên
  ctx.lineWidth = 1.3
  ctx.globalAlpha = 0.55
  const ribs = 7
  for (let i = 1; i <= ribs; i++) {
    const t = i / (ribs + 1)
    const y = (0.96 - t * 0.92) * SIZE
    const w = halfWidth(t, s) * SIZE * 0.86
    const dy = SIZE * 0.07
    for (const dir of [-1, 1]) {
      ctx.beginPath()
      ctx.moveTo(SIZE * 0.5, y)
      ctx.quadraticCurveTo(SIZE * 0.5 + dir * w * 0.55, y - dy * 0.4, SIZE * 0.5 + dir * w, y - dy)
      ctx.stroke()
    }
  }
  ctx.restore()
  ctx.globalAlpha = 1
}

export function herbLeafTexture(spec: HerbSpec): THREE.CanvasTexture {
  const hit = cache.get(spec.id)
  if (hit) return hit

  const canvas = document.createElement('canvas')
  canvas.width = SIZE
  canvas.height = SIZE
  const ctx = canvas.getContext('2d')!
  ctx.clearRect(0, 0, SIZE, SIZE)
  paintLeaf(ctx, spec)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 2
  // Lá dùng alphaTest nên không cần mipmap mềm ở mép; giữ mipmap cho xa
  tex.minFilter = THREE.LinearMipmapLinearFilter
  tex.magFilter = THREE.LinearFilter
  tex.needsUpdate = true
  cache.set(spec.id, tex)
  return tex
}

export function disposeLeafTextures(): void {
  for (const tex of cache.values()) tex.dispose()
  cache.clear()
}
