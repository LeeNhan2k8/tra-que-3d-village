import * as THREE from 'three'
import { TRELLISES, VILLAGE } from './layout'
import { withParent, type Part } from './merge'

/**
 * Hình học tĩnh của từng công trình, trả về dạng danh sách part để gộp
 * theo vật liệu. Mọi công trình được dựng quanh gốc toạ độ rồi mới đặt
 * vào đúng chỗ bằng withParent.
 */

const HOUSE = { w: 9.4, d: 7.2, h: 3.1, pitch: 0.52, cols: 26, rows: 5 }
/** Mái nhô ra khỏi tường 0,75 m để che nước mưa tạt vào vách vôi. */
const RUN = HOUSE.d / 2 + 0.75
const RIDGE = HOUSE.h + 0.35

/* --------------------------- Cổng làng Trà Quế --------------------------- */

function gateParts(): Part[] {
  const parts: Part[] = []

  for (const sx of [-4.4, 4.4]) {
    // Bó ba cây tre làm trụ
    const poles: Array<[number, number, number]> = [
      [0, 0, 0],
      [0.16, -0.05, 0.1],
      [-0.13, -0.02, -0.11],
    ]
    for (const [ox, oy, oz] of poles) {
      parts.push({
        geo: new THREE.CylinderGeometry(0.11, 0.13, 4.2, 9),
        mat: 'bamboo',
        pos: [sx + ox, 2.1 + oy, oz],
      })
    }
    // Dây buộc bó tre
    for (const y of [1.1, 2.4, 3.5]) {
      parts.push({
        geo: new THREE.TorusGeometry(0.22, 0.032, 6, 14),
        mat: 'rope',
        pos: [sx + 0.01, y, 0],
      })
    }
  }

  // Dầm ngang và thanh giằng
  parts.push({
    geo: new THREE.CylinderGeometry(0.13, 0.13, 9.6, 9),
    mat: 'bamboo',
    pos: [0, 3.95, 0],
    rot: [0, 0, Math.PI / 2],
  })
  parts.push({
    geo: new THREE.CylinderGeometry(0.09, 0.09, 9.2, 8),
    mat: 'bamboo',
    pos: [0, 3.3, 0],
    rot: [0, 0, Math.PI / 2],
  })

  // Mái ngói nhỏ che biển tên làng
  for (const side of [-1, 1]) {
    parts.push({
      geo: new THREE.BoxGeometry(10.4, 0.1, 1.5),
      mat: 'tile',
      pos: [0, 4.72, side * 0.62],
      rot: [side * 0.56, 0, 0],
    })
  }
  parts.push({
    geo: new THREE.CylinderGeometry(0.1, 0.1, 10.5, 8),
    mat: 'wood',
    pos: [0, 5.03, 0],
    rot: [0, 0, Math.PI / 2],
  })

  return withParent(parts, [0, 0, VILLAGE.gateZ])
}

/* ----------------------------- Giếng nước cổ ----------------------------- */

function wellParts(): Part[] {
  const parts: Part[] = [
    // Bệ đá quanh chân giếng
    { geo: new THREE.CylinderGeometry(2.3, 2.45, 0.12, 20), mat: 'stone', pos: [0, 0.06, 0] },
    // Thành giếng
    {
      geo: new THREE.CylinderGeometry(1.18, 1.26, 1.18, 22, 1, true),
      mat: 'stone',
      pos: [0, 0.62, 0],
    },
    // Gờ miệng giếng
    {
      geo: new THREE.TorusGeometry(1.2, 0.1, 8, 24),
      mat: 'stone',
      pos: [0, 1.22, 0],
      rot: [Math.PI / 2, 0, 0],
    },
    // Mặt nước trong lòng giếng
    {
      geo: new THREE.CircleGeometry(1.14, 20),
      mat: 'darkWater',
      pos: [0, 0.2, 0],
      rot: [-Math.PI / 2, 0, 0],
    },
    // Đòn ngang treo gàu
    {
      geo: new THREE.CylinderGeometry(0.065, 0.065, 2.5, 8),
      mat: 'bamboo',
      pos: [0, 2.95, 0],
      rot: [0, 0, Math.PI / 2],
    },
    // Dây gàu
    { geo: new THREE.CylinderGeometry(0.012, 0.012, 1.05, 5), mat: 'rope', pos: [0, 2.42, 0] },
  ]

  // Hai cột tre dựng cần gánh
  for (const sx of [-1.05, 1.05]) {
    parts.push({
      geo: new THREE.CylinderGeometry(0.07, 0.085, 3, 8),
      mat: 'bamboo',
      pos: [sx, 1.5, 0],
    })
  }

  return withParent(parts, VILLAGE.wellPos)
}

/* ----------------------- Nhà cổ mái ngói âm dương ----------------------- */

function farmhouseParts(): Part[] {
  const { w, d, h } = HOUSE
  const parts: Part[] = [
    // Bệ đá kê chân tường
    { geo: new THREE.BoxGeometry(w + 0.5, 0.34, d + 0.5), mat: 'stone', pos: [0, 0.17, 0] },
    // Tường vôi vàng
    { geo: new THREE.BoxGeometry(w, h, d), mat: 'wall', pos: [0, 0.34 + h / 2, 0] },
    // Đòn nóc
    {
      geo: new THREE.CylinderGeometry(0.13, 0.13, w + 1.6, 9),
      mat: 'wood',
      pos: [0, RIDGE + 0.14, 0],
      rot: [0, 0, Math.PI / 2],
    },
    // Cửa chính hai cánh
    { geo: new THREE.BoxGeometry(1.9, 2.16, 0.1), mat: 'wood', pos: [0, 1.42, d / 2 + 0.03] },
    { geo: new THREE.BoxGeometry(0.05, 2.1, 0.03), mat: 'iron', pos: [0, 1.42, d / 2 + 0.09] },
    // Bậc thềm
    { geo: new THREE.BoxGeometry(3, 0.2, 1.2), mat: 'stone', pos: [0, 0.1, d / 2 + 0.78] },
  ]

  // Hai đầu hồi, che khoảng trống hình tam giác dưới mái
  const gable = new THREE.Shape()
  gable.moveTo(-d / 2, h + 0.34)
  gable.lineTo(d / 2, h + 0.34)
  gable.lineTo(0, RIDGE + 0.1)
  gable.closePath()
  for (const side of [1, -1]) {
    parts.push({
      geo: new THREE.ShapeGeometry(gable),
      mat: 'wall',
      pos: [side * (w / 2 - 0.01), 0, 0],
      rot: [0, (side * Math.PI) / 2, 0],
    })
  }

  // Hai cửa sổ chấn song
  for (const wx of [-3.1, 3.1]) {
    parts.push({
      geo: new THREE.BoxGeometry(1.35, 1.2, 0.09),
      mat: 'wood',
      pos: [wx, 1.75, d / 2 + 0.03],
    })
    for (const bx of [-0.42, -0.14, 0.14, 0.42]) {
      parts.push({
        geo: new THREE.BoxGeometry(0.07, 1.06, 0.05),
        mat: 'iron',
        pos: [wx + bx, 1.75, d / 2 + 0.1],
      })
    }
  }

  // Hai cột hiên đỡ mái nhô
  for (const cx of [-3.4, 3.4]) {
    parts.push({
      geo: new THREE.CylinderGeometry(0.15, 0.17, 3.2, 10),
      mat: 'wood',
      pos: [cx, 1.6, d / 2 + 0.62],
    })
  }

  return withParent(parts, VILLAGE.housePos, -Math.PI / 2)
}

/* ------------------------- Rổ tre đựng rong sông ------------------------- */

function basketParts(): Part[] {
  const all: Part[] = []
  const spots: Array<[number, number, number]> = [
    [-3.4, VILLAGE.shoreZ + 1.6, 0.4],
    [3.1, VILLAGE.shoreZ + 2.3, -0.7],
    [5.6, VILLAGE.shoreZ + 1.1, 1.2],
  ]
  for (const [x, z, rot] of spots) {
    all.push(
      ...withParent(
        [
          {
            geo: new THREE.CylinderGeometry(0.58, 0.42, 0.44, 14, 1, true),
            mat: 'bamboo',
            pos: [0, 0.22, 0],
          },
          {
            geo: new THREE.CircleGeometry(0.42, 14),
            mat: 'bamboo',
            pos: [0, 0.02, 0],
            rot: [-Math.PI / 2, 0, 0],
          },
          // Ụ rong đầy miệng rổ
          {
            geo: new THREE.SphereGeometry(0.52, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2),
            mat: 'algae',
            pos: [0, 0.46, 0],
          },
        ],
        [x, 0, z],
        rot,
      ),
    )
  }
  return all
}

/* ---------------------- Giàn tre lợp lá cho bí, bầu ---------------------- */

/**
 * Tư liệu di sản Hội An mô tả trong ruộng thỉnh thoảng nhô lên vài trụ tre
 * với giàn lợp lá — vừa cho bí bầu leo, vừa là chỗ tránh nắng.
 */
function trellisParts(): Part[] {
  const all: Part[] = []
  const W = 3.2
  const D = 2.4
  const H = 1.95

  for (const t of TRELLISES) {
    const parts: Part[] = []
    // Bốn trụ tre chôn ở bốn góc
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        parts.push({
          geo: new THREE.CylinderGeometry(0.05, 0.065, H, 7),
          mat: 'bamboo',
          pos: [(sx * W) / 2, H / 2, (sz * D) / 2],
        })
      }
    }
    // Hai xà dọc và ba xà ngang tạo mặt giàn
    for (const sz of [-1, 1]) {
      parts.push({
        geo: new THREE.CylinderGeometry(0.04, 0.04, W, 6),
        mat: 'bamboo',
        pos: [0, H, (sz * D) / 2],
        rot: [0, 0, Math.PI / 2],
      })
    }
    for (const f of [-0.5, 0, 0.5]) {
      parts.push({
        geo: new THREE.CylinderGeometry(0.032, 0.032, D, 6),
        mat: 'bamboo',
        pos: [f * W, H + 0.05, 0],
        rot: [Math.PI / 2, 0, 0],
      })
    }
    // Mái lá phủ lưa thưa trên giàn, cùng dây bí leo bám
    parts.push({
      geo: new THREE.BoxGeometry(W * 1.04, 0.07, D * 1.04),
      mat: 'thatch',
      pos: [0, H + 0.13, 0],
    })
    all.push(...withParent(parts, [t.x, 0, t.z], t.rot))
  }
  return all
}

/** Toàn bộ hình học tĩnh của các công trình trong làng. */
export function villageStaticParts(): Part[] {
  return [
    ...gateParts(),
    ...wellParts(),
    ...farmhouseParts(),
    ...basketParts(),
    ...trellisParts(),
  ]
}

/** Thông số mái ngói âm dương, dùng chung với InstancedMesh dựng mái. */
export const ROOF = {
  cols: HOUSE.cols,
  rows: HOUSE.rows,
  pitch: HOUSE.pitch,
  run: RUN,
  ridge: RIDGE,
  spanX: HOUSE.w + 1.5,
} as const
