import * as THREE from 'three'
import { clamp01, fbm, mixHex, tileNoise, worley } from './noise'

/**
 * Tất cả texture trong dự án được vẽ bằng Canvas 2D ngay lúc chạy.
 * Không tải file ảnh nào từ mạng, nên không có request nào có thể 404
 * và app mở được tức thì.
 */

const cache = new Map<string, THREE.CanvasTexture>()

type Painter = (data: Uint8ClampedArray, size: number) => void

function makeTexture(
  key: string,
  size: number,
  paint: Painter,
  repeat: number,
  srgb: boolean,
): THREE.CanvasTexture {
  const hit = cache.get(key)
  if (hit) return hit

  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')!
  const img = ctx.createImageData(size, size)
  paint(img.data, size)
  ctx.putImageData(img, 0, 0)

  const tex = new THREE.CanvasTexture(canvas)
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  cache.set(key, tex)
  return tex
}

function px(data: Uint8ClampedArray, i: number, r: number, g: number, b: number, a = 255) {
  data[i] = r
  data[i + 1] = g
  data[i + 2] = b
  data[i + 3] = a
}

const gray = (data: Uint8ClampedArray, i: number, v: number) => {
  const g = clamp01(v) * 255
  px(data, i, g, g, g)
}

/* ------------------------------------------------------------------ */
/* Đất cát pha của luống rau                                          */
/* ------------------------------------------------------------------ */

const soilPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      // Vân cát mịn + những hòn đất lớn hơn do đánh luống bằng tay
      const grain = fbm(u, v, 48, 3, 11)
      const clod = fbm(u, v, 7, 4, 23)
      const t = clamp01(clod * 0.72 + grain * 0.4 - 0.08)
      let [r, g, b] = mixHex('#ab9472', '#ddcdab', t)
      // Vụn rong bón ruộng còn lẫn trên mặt luống
      const weed = fbm(u, v, 22, 2, 71)
      if (weed > 0.76) {
        const k = (weed - 0.76) / 0.24
        const [wr, wg, wb] = mixHex('#6d7a3c', '#43562a', grain)
        r += (wr - r) * k * 0.8
        g += (wg - g) * k * 0.8
        b += (wb - b) * k * 0.8
      }
      px(data, (y * size + x) * 4, r, g, b)
    }
  }
}

const soilBumpPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const h = fbm(u, v, 7, 4, 23) * 0.6 + fbm(u, v, 48, 3, 11) * 0.4
      gray(data, (y * size + x) * 4, h)
    }
  }
}

export const soilMaps = () => ({
  map: makeTexture('soil', 512, soilPaint, 6, true),
  bumpMap: makeTexture('soil-bump', 512, soilBumpPaint, 6, false),
})

/** Đất nền chung của làng — thô hơn, pha cỏ dại. */
const groundPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const base = fbm(u, v, 9, 4, 5)
      const patch = fbm(u, v, 3, 3, 41)
      let [r, g, b] = mixHex('#9c9173', '#c7bd9c', base)
      // Vạt cỏ mọc hoang giữa các lối
      if (patch > 0.55) {
        const k = clamp01((patch - 0.55) / 0.3)
        const [gr, gg, gb] = mixHex('#5d7a3a', '#3f5c2b', base)
        r += (gr - r) * k
        g += (gg - g) * k
        b += (gb - b) * k
      }
      px(data, (y * size + x) * 4, r, g, b)
    }
  }
}

export const groundMap = () => makeTexture('ground', 512, groundPaint, 26, true)

/* ------------------------------------------------------------------ */
/* Gạch lối đi — gạch nung đỏ Quảng Nam, mạch vôi sáng                */
/* ------------------------------------------------------------------ */

/**
 * Lối đi bê tông đổ tại chỗ — đúng thứ chạy giữa các vạt ruộng Trà Quế,
 * không phải gạch nung. Mặt bê tông chia ô bằng khe co giãn, mép mọc rêu
 * và lấm tấm sỏi lộ ra sau nhiều năm người gánh nước đi qua.
 */
const SLAB_ROWS = 2
const JOINT = 0.022

const concretePaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size

      const rowF = v * SLAB_ROWS
      const vIn = rowF - Math.floor(rowF)
      const dJoint = Math.min(vIn, 1 - vIn, u, 1 - u)

      const grit = fbm(u, v, 34, 3, 61)
      const blotch = fbm(u, v, 6, 3, 23)
      let [r, g, b] = mixHex('#9a978d', '#c6c3b6', clamp01(grit * 0.45 + blotch * 0.62))

      // Khe co giãn giữa các tấm
      if (dJoint < JOINT) {
        const k = 1 - dJoint / JOINT
        r += (96 - r) * k * 0.7
        g += (94 - g) * k * 0.7
        b += (86 - b) * k * 0.7
      }

      // Sỏi lộ ra ở chỗ mặt bê tông đã mòn
      const pebble = worley(u, v, 16, 43)
      if (pebble < 0.12) {
        const k = 1 - pebble / 0.12
        r += (168 - r) * k * 0.45
        g += (160 - g) * k * 0.45
        b += (142 - b) * k * 0.45
      }

      // Rêu bám mép lối, nơi nước tưới hay đọng
      const edge = Math.min(u, 1 - u)
      const moss = fbm(u, v, 11, 3, 97)
      if (moss > 0.6 && edge < 0.22) {
        const k = clamp01((moss - 0.6) / 0.4) * (1 - edge / 0.22)
        r += (92 - r) * k * 0.6
        g += (112 - g) * k * 0.6
        b += (64 - b) * k * 0.6
      }
      px(data, (y * size + x) * 4, r, g, b)
    }
  }
}

const concreteBumpPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const vIn = v * SLAB_ROWS - Math.floor(v * SLAB_ROWS)
      const dJoint = Math.min(vIn, 1 - vIn, u, 1 - u)
      const h = dJoint < JOINT ? 0.15 : 0.7 + fbm(u, v, 34, 2, 61) * 0.3
      gray(data, (y * size + x) * 4, h)
    }
  }
}

export const concreteMaps = () => ({
  map: makeTexture('concrete', 256, concretePaint, 1, true),
  bumpMap: makeTexture('concrete-bump', 256, concreteBumpPaint, 1, false),
})

/** Lưới đen che nắng căng trên luống rau non. */
const netPaint: Painter = (data, size) => {
  const cells = 26
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const gx = Math.abs(((u * cells) % 1) - 0.5)
      const gy = Math.abs(((v * cells) % 1) - 0.5)
      // Sợi lưới mảnh, phần lớn diện tích là lỗ
      const thread = gx > 0.36 || gy > 0.36
      const shade = 0.5 + fbm(u, v, 20, 2, 13) * 0.3
      px(
        data,
        (y * size + x) * 4,
        40 * shade,
        48 * shade,
        42 * shade,
        thread ? 232 : 54,
      )
    }
  }
}

export const netMap = () => makeTexture('shade-net', 256, netPaint, 1, true)

/** Tàu dừa nước phủ luống mới gieo — lá chét xếp hai bên sống lá. */
const frondPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      // Nhiều tàu lá xếp chéo cạnh nhau, mỗi tàu một sắc khô khác nhau
      const skew = u + v * 0.14
      const idx = Math.floor(skew * 6)
      const blade = skew * 6 - idx
      const rib = Math.abs(blade - 0.5)
      const tone = ((idx * 5) % 7) / 7
      const dry = fbm(u, v, 16, 3, 77 + idx * 11)

      let [r, g, b] = mixHex('#5f6b33', '#c2b071', clamp01(tone * 0.55 + dry * 0.5))

      // Lá chét: những vạch chéo nhỏ chạy từ sống lá ra hai mép
      const leaflet = Math.abs(((v * 46 + (blade - 0.5) * 26) % 1) - 0.5)
      if (leaflet > 0.34) {
        const k = (leaflet - 0.34) / 0.16
        r *= 1 - k * 0.3
        g *= 1 - k * 0.28
        b *= 1 - k * 0.24
      }

      // Sống lá sẫm, chạy dọc giữa mỗi tàu
      if (rib < 0.045) {
        const k = 1 - rib / 0.045
        r += (84 - r) * k * 0.7
        g += (72 - g) * k * 0.7
        b += (42 - b) * k * 0.7
      }

      // Khe hở giữa hai tàu để lộ đất bên dưới
      const gap = rib > 0.45 ? clamp01((rib - 0.45) / 0.05) : 0
      px(data, (y * size + x) * 4, r, g, b, 255 - gap * 210)
    }
  }
}

export const frondMap = () => makeTexture('nipa-frond', 256, frondPaint, 1, true)

/** Lối đi xây kiểu so le: mỗi hàng gạch lệch nửa viên so với hàng trên. */
const BRICK_ROWS = 5
const BRICK_COLS = 2
const MORTAR = 0.055

const brickPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size

      const rowF = v * BRICK_ROWS
      const row = Math.floor(rowF)
      const vIn = rowF - row
      const colF = u * BRICK_COLS + (row % 2 === 0 ? 0 : 0.5)
      const col = Math.floor(colF)
      const uIn = colF - col

      // Khoảng cách tới mạch vữa gần nhất, theo cả hai chiều
      const dEdge = Math.min(uIn, 1 - uIn, vIn, 1 - vIn)
      // Mỗi viên một sắc độ riêng, do nung không đều
      const seed = (row * 31 + col * 17) % 13
      const wear = fbm(u, v, 30, 3, 61 + seed)

      let r: number
      let g: number
      let b: number
      if (dEdge < MORTAR) {
        // Mạch vữa vôi, bạc và nhám
        ;[r, g, b] = mixHex('#8d8270', '#b7ac97', wear)
      } else {
        const shade = 0.25 + (seed / 13) * 0.6
        ;[r, g, b] = mixHex('#8e4330', '#c87a56', clamp01(shade * 0.6 + wear * 0.55))
        // Mép viên bị chân người mài mòn, sáng hơn giữa viên
        if (dEdge < MORTAR + 0.07) {
          const k = 1 - (dEdge - MORTAR) / 0.07
          r += (206 - r) * k * 0.22
          g += (168 - g) * k * 0.22
          b += (140 - b) * k * 0.22
        }
      }

      // Rêu đọng trong mạch, do ngày nào cũng gánh nước qua
      const moss = fbm(u, v, 13, 3, 97)
      if (moss > 0.66) {
        const k = clamp01((moss - 0.66) / 0.34) * (dEdge < MORTAR ? 1 : 0.35)
        r += (74 - r) * k * 0.6
        g += (104 - g) * k * 0.6
        b += (52 - b) * k * 0.6
      }
      px(data, (y * size + x) * 4, r, g, b)
    }
  }
}

const brickBumpPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const rowF = v * BRICK_ROWS
      const row = Math.floor(rowF)
      const vIn = rowF - row
      const colF = u * BRICK_COLS + (row % 2 === 0 ? 0 : 0.5)
      const uIn = colF - Math.floor(colF)
      const dEdge = Math.min(uIn, 1 - uIn, vIn, 1 - vIn)
      // Mạch vữa lõm xuống so với mặt gạch
      const h = dEdge < MORTAR ? 0.18 : 0.72 + fbm(u, v, 30, 2, 61) * 0.28
      gray(data, (y * size + x) * 4, h)
    }
  }
}

export const brickMaps = () => ({
  map: makeTexture('brick', 256, brickPaint, 1, true),
  bumpMap: makeTexture('brick-bump', 256, brickBumpPaint, 1, false),
})

/* ------------------------------------------------------------------ */
/* Tường vôi vàng Hội An                                             */
/* ------------------------------------------------------------------ */

const wallPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const limewash = fbm(u, v, 5, 4, 13)
      let [r, g, b] = mixHex('#d8972f', '#f0cf7c', limewash)
      // Vệt nước mưa chảy dọc tường
      const streak = tileNoise(u * 60, v * 3, 60, 29)
      const run = clamp01((streak - 0.55) / 0.45) * clamp01(v * 1.6)
      r -= run * 46
      g -= run * 40
      b -= run * 26
      // Đốm ẩm mốc chân tường
      const damp = fbm(u, v, 8, 3, 53) * clamp01((v - 0.52) / 0.48)
      if (damp > 0.3) {
        const k = clamp01((damp - 0.3) / 0.5)
        r += (108 - r) * k * 0.6
        g += (116 - g) * k * 0.6
        b += (92 - b) * k * 0.6
      }
      px(data, (y * size + x) * 4, r, g, b)
    }
  }
}

const wallBumpPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      gray(data, (y * size + x) * 4, fbm(u, v, 30, 3, 13) * 0.5 + 0.3)
    }
  }
}

export const wallMaps = () => ({
  map: makeTexture('wall', 512, wallPaint, 2, true),
  bumpMap: makeTexture('wall-bump', 256, wallBumpPaint, 2, false),
})

/* ------------------------------------------------------------------ */
/* Ngói âm dương — đất nung xám đỏ, phủ rêu và địa y                  */
/* ------------------------------------------------------------------ */

const tilePaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const grit = fbm(u, v, 34, 3, 17)
      let [r, g, b] = mixHex('#7e4030', '#a9654a', grit)
      const lichen = worley(u, v, 9, 83)
      if (lichen > 0.62) {
        const k = clamp01((lichen - 0.62) / 0.38)
        r += (118 - r) * k * 0.5
        g += (124 - g) * k * 0.5
        b += (94 - b) * k * 0.5
      }
      px(data, (y * size + x) * 4, r, g, b)
    }
  }
}

export const tileMap = () => makeTexture('rooftile', 256, tilePaint, 1, true)

/* ------------------------------------------------------------------ */
/* Tre — thân vàng xanh, có đốt                                       */
/* ------------------------------------------------------------------ */

const bambooPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const fiber = tileNoise(u * 3, v * 150, 150, 7)
      let [r, g, b] = mixHex('#a79444', '#d6c37a', fiber * 0.7 + 0.2)
      // Đốt tre: vành đai sẫm màu cách nhau đều
      const nodes = Math.abs(Math.sin(v * Math.PI * 5))
      if (nodes > 0.955) {
        const k = (nodes - 0.955) / 0.045
        r += (96 - r) * k
        g += (82 - g) * k
        b += (44 - b) * k
      }
      // Vệt mốc sau nhiều mùa mưa
      const age = fbm(u, v, 11, 3, 37)
      if (age > 0.7) {
        const k = clamp01((age - 0.7) / 0.3)
        r += (118 - r) * k * 0.4
        g += (122 - g) * k * 0.4
        b += (88 - b) * k * 0.4
      }
      px(data, (y * size + x) * 4, r, g, b)
    }
  }
}

export const bambooMap = () => makeTexture('bamboo', 256, bambooPaint, 1, true)

/* ------------------------------------------------------------------ */
/* Đá xây giếng — đá cuội vôi, rêu dày phía trong                     */
/* ------------------------------------------------------------------ */

const stonePaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const cells = worley(u, v, 7, 19)
      const grit = fbm(u, v, 40, 3, 67)
      let [r, g, b] = mixHex('#6f6a5e', '#a9a394', cells * 0.75 + grit * 0.3)
      // Mạch vôi giữa các viên đá
      if (cells < 0.1) {
        const k = 1 - cells / 0.1
        r += (176 - r) * k * 0.6
        g += (170 - g) * k * 0.6
        b += (154 - b) * k * 0.6
      }
      const moss = fbm(u, v, 10, 3, 89)
      if (moss > 0.6) {
        const k = clamp01((moss - 0.6) / 0.4)
        r += (76 - r) * k * 0.7
        g += (102 - g) * k * 0.7
        b += (56 - b) * k * 0.7
      }
      px(data, (y * size + x) * 4, r, g, b)
    }
  }
}

const stoneBumpPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      gray(data, (y * size + x) * 4, worley(u, v, 7, 19) * 0.8 + fbm(u, v, 40, 2, 67) * 0.2)
    }
  }
}

export const stoneMaps = () => ({
  map: makeTexture('stone', 256, stonePaint, 2, true),
  bumpMap: makeTexture('stone-bump', 256, stoneBumpPaint, 2, false),
})

/* ------------------------------------------------------------------ */
/* Gỗ mộc cho đòn gánh, cột, cửa                                      */
/* ------------------------------------------------------------------ */

const woodPaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const rings = Math.abs(Math.sin((u * 7 + fbm(u, v, 5, 3, 3) * 2.2) * Math.PI))
      const fiber = tileNoise(u * 8, v * 120, 120, 43)
      const t = clamp01(rings * 0.6 + fiber * 0.4)
      const [r, g, b] = mixHex('#4b3220', '#8a6238', t)
      px(data, (y * size + x) * 4, r, g, b)
    }
  }
}

export const woodMap = () => makeTexture('wood', 256, woodPaint, 1, true)

/* ------------------------------------------------------------------ */
/* Rong sông — vạt xanh nổi mép đầm, dùng làm phân bón                */
/* ------------------------------------------------------------------ */

const algaePaint: Painter = (data, size) => {
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const u = x / size
      const v = y / size
      const strand = fbm(u * 1.4, v * 0.5, 30, 3, 31)
      const [r, g, b] = mixHex('#2f5c33', '#79a84a', strand)
      // Rìa vạt rong thưa dần nên để alpha mềm
      const mask = clamp01(fbm(u, v, 4, 3, 59) * 1.6 - 0.25)
      px(data, (y * size + x) * 4, r, g, b, mask * 255)
    }
  }
}

export const algaeMap = () => makeTexture('algae', 256, algaePaint, 1, true)

/** Giải phóng toàn bộ texture đã sinh (gọi khi unmount). */
export function disposeTextures(): void {
  for (const tex of cache.values()) tex.dispose()
  cache.clear()
}
