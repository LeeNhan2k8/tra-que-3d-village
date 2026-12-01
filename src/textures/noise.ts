/**
 * Value-noise 2D có thể lát liền mạch (tileable), dùng chung cho mọi texture
 * sinh tạo trong dự án. Không phụ thuộc thư viện ngoài.
 */

function hash2(x: number, y: number, seed: number): number {
  const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453123
  return n - Math.floor(n)
}

const fade = (t: number) => t * t * (3 - 2 * t)

/** Value noise lát liền mạch trên ô period × period. */
export function tileNoise(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x)
  const yi = Math.floor(y)
  const xf = x - xi
  const yf = y - yi
  const wrap = (v: number) => ((v % period) + period) % period

  const x0 = wrap(xi)
  const x1 = wrap(xi + 1)
  const y0 = wrap(yi)
  const y1 = wrap(yi + 1)

  const n00 = hash2(x0, y0, seed)
  const n10 = hash2(x1, y0, seed)
  const n01 = hash2(x0, y1, seed)
  const n11 = hash2(x1, y1, seed)

  const u = fade(xf)
  const v = fade(yf)
  return (n00 * (1 - u) + n10 * u) * (1 - v) + (n01 * (1 - u) + n11 * u) * v
}

/** Nhiều tầng tileNoise cộng lại — cho vân tự nhiên hơn. */
export function fbm(
  x: number,
  y: number,
  basePeriod: number,
  octaves: number,
  seed: number,
  gain = 0.5,
): number {
  let sum = 0
  let amp = 1
  let norm = 0
  let period = basePeriod
  for (let o = 0; o < octaves; o++) {
    sum += amp * tileNoise(x * period, y * period, period, seed + o * 31)
    norm += amp
    amp *= gain
    period *= 2
  }
  return sum / norm
}

/** Nhiễu kiểu Worley (khoảng cách tới điểm gần nhất) — dùng cho đá, vảy ngói. */
export function worley(x: number, y: number, period: number, seed: number): number {
  const xi = Math.floor(x * period)
  const yi = Math.floor(y * period)
  const fx = x * period - xi
  const fy = y * period - yi
  let best = 1e9
  for (let oy = -1; oy <= 1; oy++) {
    for (let ox = -1; ox <= 1; ox++) {
      const cx = ((xi + ox) % period + period) % period
      const cy = ((yi + oy) % period + period) % period
      const px = ox + hash2(cx, cy, seed)
      const py = oy + hash2(cx, cy, seed + 97)
      const d = (px - fx) ** 2 + (py - fy) ** 2
      if (d < best) best = d
    }
  }
  return Math.min(1, Math.sqrt(best))
}

export const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v)

/** Trộn hai màu hex theo tỉ lệ t. */
export function mixHex(a: string, b: string, t: number): [number, number, number] {
  const pa = [parseInt(a.slice(1, 3), 16), parseInt(a.slice(3, 5), 16), parseInt(a.slice(5, 7), 16)]
  const pb = [parseInt(b.slice(1, 3), 16), parseInt(b.slice(3, 5), 16), parseInt(b.slice(5, 7), 16)]
  return [
    pa[0] + (pb[0] - pa[0]) * t,
    pa[1] + (pb[1] - pa[1]) * t,
    pa[2] + (pb[2] - pa[2]) * t,
  ]
}
