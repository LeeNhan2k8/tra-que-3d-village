import * as THREE from 'three'
import { TRELLISES, VILLAGE } from './layout'
import { withParent, type Part } from './merge'

/**
 * Hình học tĩnh của từng công trình, trả về dạng danh sách part để gộp
 * theo vật liệu. Mọi công trình được dựng quanh gốc toạ độ rồi mới đặt
 * vào đúng chỗ bằng withParent.
 */

const HOUSE = { w: 9.4, d: 7.2, h: 3.1, pitch: 0.42, cols: 30, rows: 5 }
/** Đỉnh tường, tính cả bệ đá kê chân. */
const WALL_TOP = 0.34 + HOUSE.h
/** Mái nhô ra khỏi tường 0,75 m để che nước mưa tạt vào vách vôi. */
const RUN = HOUSE.d / 2 + 0.75
/**
 * Nóc phải bằng đỉnh tường CỘNG độ cao của dốc mái. Đặt nóc chỉ nhỉnh hơn
 * tường vài chục phân thì mái dốc xuống chui vào trong tường, và chỉ còn
 * một vệt ngói sát nóc nhô lên được.
 */
const RIDGE = WALL_TOP + RUN * Math.tan(HOUSE.pitch)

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
  // Thanh giằng hạ xuống thấp, nhường khoảng giữa cho tấm biển
  parts.push({
    geo: new THREE.CylinderGeometry(0.09, 0.09, 9.2, 8),
    mat: 'bamboo',
    pos: [0, 2.05, 0],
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

  // Hai sợi dây treo tấm biển xuống từ dầm ngang
  for (const sx of [-1.9, 1.9]) {
    parts.push({
      geo: new THREE.CylinderGeometry(0.018, 0.018, 0.46, 5),
      mat: 'rope',
      pos: [sx, 3.69, 0.26],
    })
  }

  return withParent(parts, [0, 0, VILLAGE.gateZ])
}

/* ----------------------------- Giếng nước cổ ----------------------------- */

/**
 * Giếng đá Trà Quế — giếng Chăm, các nhà nghiên cứu cho là dựng khoảng
 * thế kỷ XV. Dáng rất riêng: thân trên xây vuông, phần dưới tròn. Người
 * Đại Việt đến sau tiếp tục dùng và giữ gìn nó.
 */
function wellParts(): Part[] {
  const R = 0.92
  const parts: Part[] = [
    // Sân đá quanh giếng, chỗ đặt thùng khi gánh nước
    { geo: new THREE.CylinderGeometry(2.4, 2.55, 0.14, 24), mat: 'stone', pos: [0, 0.07, 0] },

    // Phần dưới tròn, chìm phần lớn trong lòng đất
    {
      geo: new THREE.CylinderGeometry(R, R + 0.06, 0.52, 20, 1, true),
      mat: 'stone',
      pos: [0, 0.4, 0],
    },
    // Vành chuyển từ tròn sang vuông
    {
      geo: new THREE.CylinderGeometry(R + 0.17, R + 0.1, 0.12, 20),
      mat: 'stone',
      pos: [0, 0.72, 0],
    },

    // Mặt nước sâu trong lòng giếng
    {
      geo: new THREE.CircleGeometry(R - 0.04, 20),
      mat: 'darkWater',
      pos: [0, 0.22, 0],
      rot: [-Math.PI / 2, 0, 0],
    },
  ]

  // Thân trên xây vuông: bốn phiến đá dựng quanh miệng giếng
  const side = 1.04
  const wallH = 0.62
  const thick = 0.17
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    parts.push({
      geo: new THREE.BoxGeometry(side * 2 + thick, wallH, thick),
      mat: 'stone',
      pos: [Math.sin(a) * side, 0.78 + wallH / 2, Math.cos(a) * side],
      rot: [0, a, 0],
    })
  }
  // Gờ miệng, mòn nhẵn vì bao đời tay người tì vào
  for (let i = 0; i < 4; i++) {
    const a = (i * Math.PI) / 2
    parts.push({
      geo: new THREE.BoxGeometry(side * 2 + thick + 0.1, 0.09, thick + 0.1),
      mat: 'stone',
      pos: [Math.sin(a) * side, 0.78 + wallH + 0.045, Math.cos(a) * side],
      rot: [0, a, 0],
    })
  }

  return withParent(parts, VILLAGE.wellPos, 0.18)
}

/**
 * Lăng Thượng thư Bộ binh Nguyễn Điển, di tích cấp tỉnh xếp hạng 2008,
 * nằm cách giếng đá vài chục mét. Số đo lấy theo hồ sơ di tích: khuôn
 * viên 14,3 × 12,35 m, nấm mộ sa thạch xám 258 × 115 × 91 cm, lối vào
 * có hai trụ biểu, quanh mộ là hàng rào chấn song, nền lát gạch thẻ.
 */
function tombParts(): Part[] {
  const W = 12.35
  const D = 14.3
  const parts: Part[] = [
    // Nền lát gạch thẻ
    { geo: new THREE.BoxGeometry(W, 0.16, D), mat: 'brick', pos: [0, 0.08, 0] },
    // Nấm mộ sa thạch xám, đúng 258 × 115 × 91 phân
    { geo: new THREE.BoxGeometry(2.58, 0.91, 1.15), mat: 'sandstone', pos: [0, 0.61, -2.2] },
    // Bia dựng đầu mộ
    { geo: new THREE.BoxGeometry(1.1, 1.25, 0.2), mat: 'sandstone', pos: [0, 0.78, -3.3] },
    { geo: new THREE.BoxGeometry(1.3, 0.16, 0.42), mat: 'sandstone', pos: [0, 0.24, -3.3] },
    // Bình phong sau mộ, che hướng gió
    { geo: new THREE.BoxGeometry(4.2, 1.6, 0.3), mat: 'stone', pos: [0, 0.96, -5.4] },
  ]

  // Hai trụ biểu ở lối vào
  for (const sx of [-1, 1]) {
    parts.push({
      geo: new THREE.BoxGeometry(0.56, 3.1, 0.56),
      mat: 'stone',
      pos: [sx * 2.1, 1.55, D / 2 - 0.6],
    })
    parts.push({
      geo: new THREE.BoxGeometry(0.72, 0.22, 0.72),
      mat: 'stone',
      pos: [sx * 2.1, 3.2, D / 2 - 0.6],
    })
    // Búp sen trên đỉnh trụ
    parts.push({
      geo: new THREE.SphereGeometry(0.26, 10, 8),
      mat: 'stone',
      pos: [sx * 2.1, 3.48, D / 2 - 0.6],
      scale: [1, 1.5, 1],
    })
  }

  // Hàng rào chấn song quanh khuôn viên
  const railH = 0.86
  for (const sz of [-1, 1]) {
    parts.push({
      geo: new THREE.BoxGeometry(W, 0.14, 0.2),
      mat: 'stone',
      pos: [0, railH, (sz * D) / 2],
    })
  }
  for (const sx of [-1, 1]) {
    parts.push({
      geo: new THREE.BoxGeometry(0.2, 0.14, D),
      mat: 'stone',
      pos: [(sx * W) / 2, railH, 0],
    })
  }
  // Song đứng, chừa khoảng trống làm lối vào
  for (let i = 0; i <= 16; i++) {
    const x = -W / 2 + (i / 16) * W
    for (const sz of [-1, 1]) {
      if (sz > 0 && Math.abs(x) < 2.6) continue
      parts.push({
        geo: new THREE.BoxGeometry(0.11, railH, 0.11),
        mat: 'stone',
        pos: [x, railH / 2, (sz * D) / 2],
      })
    }
  }
  for (let i = 1; i < 18; i++) {
    const z = -D / 2 + (i / 18) * D
    for (const sx of [-1, 1]) {
      parts.push({
        geo: new THREE.BoxGeometry(0.11, railH, 0.11),
        mat: 'stone',
        pos: [(sx * W) / 2, railH / 2, z],
      })
    }
  }

  // Mặt tiền quay hướng Tây Nam theo hồ sơ di tích
  return withParent(parts, VILLAGE.tombPos, -Math.PI / 4)
}

/**
 * Miếu Ngũ Hành Tiên Nương. Trà Quế giữ tục thờ Nữ thần với cả một cụm
 * miếu nhỏ: Thổ Thần, Thần Nông, Ngũ Hành Tiên Nương, Bà Yàng.
 */
function shrineParts(): Part[] {
  const parts: Part[] = [
    // Bệ và thân miếu
    { geo: new THREE.BoxGeometry(3.4, 0.3, 2.8), mat: 'stone', pos: [0, 0.15, 0] },
    { geo: new THREE.BoxGeometry(2.6, 2.1, 2.1), mat: 'wall', pos: [0, 1.35, 0] },
    // Hốc thờ
    { geo: new THREE.BoxGeometry(1.2, 1.4, 0.16), mat: 'darkWater', pos: [0, 1.2, 1.06] },
    // Mái ngói hai dốc
    ...[-1, 1].map((sz) => ({
      geo: new THREE.BoxGeometry(3.3, 0.12, 1.5),
      mat: 'tile' as const,
      pos: [0, 2.84, sz * 0.58] as [number, number, number],
      rot: [sz * 0.5, 0, 0] as [number, number, number],
    })),
    { geo: new THREE.BoxGeometry(3.4, 0.17, 0.2), mat: 'tile', pos: [0, 3.11, 0] },
    // Lư hương đá trước miếu
    { geo: new THREE.CylinderGeometry(0.34, 0.4, 0.44, 12), mat: 'stone', pos: [0, 0.52, 2.1] },
  ]
  // Hai trụ nhỏ hai bên hốc thờ
  for (const sx of [-1, 1]) {
    parts.push({
      geo: new THREE.BoxGeometry(0.26, 2.1, 0.26),
      mat: 'stone',
      pos: [sx * 1.3, 1.35, 1.0],
    })
  }
  // Hốc thờ quay ra ruộng, đúng như lời thuyết minh
  return withParent(parts, VILLAGE.shrinePos, -Math.PI / 2)
}

/**
 * Nhà trải nghiệm của làng: nơi khách ngâm chân nước lá sau buổi làm
 * nông, và học nấu bánh xèo, mì Quảng, cao lầu, tam hữu. Nhà sàn gỗ mái
 * lá, để trống bốn bề cho thoáng.
 */
function pavilionParts(): Part[] {
  const W = 7.4
  const D = 5.6
  const H = 2.5
  const parts: Part[] = [
    // Sàn gỗ kê trên bệ đá
    { geo: new THREE.BoxGeometry(W + 0.6, 0.3, D + 0.6), mat: 'stone', pos: [0, 0.15, 0] },
    { geo: new THREE.BoxGeometry(W, 0.14, D), mat: 'wood', pos: [0, 0.37, 0] },
    // Mái lá hai dốc, nhô rộng che nắng
    ...[-1, 1].map((sz) => ({
      geo: new THREE.BoxGeometry(W + 0.9, 0.14, D * 0.66),
      mat: 'thatch' as const,
      pos: [0, H + 0.95, sz * (D * 0.26)] as [number, number, number],
      rot: [sz * 0.42, 0, 0] as [number, number, number],
    })),
    { geo: new THREE.CylinderGeometry(0.1, 0.1, W + 1.1, 8), mat: 'wood', pos: [0, H + 1.08, 0], rot: [0, 0, Math.PI / 2] },
  ]

  // Sáu cột gỗ đỡ mái
  for (const sx of [-1, 0, 1]) {
    for (const sz of [-1, 1]) {
      parts.push({
        geo: new THREE.CylinderGeometry(0.13, 0.15, H, 9),
        mat: 'wood',
        pos: [(sx * W) / 2.3, 0.44 + H / 2, (sz * D) / 2.3],
      })
    }
  }

  // Dãy chậu gỗ ngâm chân, nước lá còn bốc hơi
  for (let i = 0; i < 4; i++) {
    const x = -2.4 + i * 1.6
    parts.push({
      geo: new THREE.CylinderGeometry(0.42, 0.36, 0.34, 14, 1, true),
      mat: 'wood',
      pos: [x, 0.61, 1.5],
    })
    parts.push({
      geo: new THREE.CircleGeometry(0.4, 14),
      mat: 'herbWater',
      pos: [x, 0.72, 1.5],
      rot: [-Math.PI / 2, 0, 0],
    })
    // Ghế đẩu ngồi ngâm chân
    parts.push({
      geo: new THREE.BoxGeometry(0.46, 0.09, 0.36),
      mat: 'wood',
      pos: [x, 0.84, 2.45],
    })
    for (const sx of [-0.17, 0.17]) {
      parts.push({
        geo: new THREE.BoxGeometry(0.07, 0.4, 0.07),
        mat: 'wood',
        pos: [x + sx, 0.6, 2.45],
      })
    }
  }

  // Bàn dài cho lớp học nấu ăn
  parts.push({ geo: new THREE.BoxGeometry(5.2, 0.12, 1.0), mat: 'wood', pos: [0, 1.2, -1.5] })
  for (const sx of [-2.3, 0, 2.3]) {
    parts.push({
      geo: new THREE.BoxGeometry(0.12, 0.78, 0.12),
      mat: 'wood',
      pos: [sx, 0.8, -1.5],
    })
  }

  return withParent(parts, VILLAGE.pavilionPos, -Math.PI / 2)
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

  // Hai đầu hồi, bịt khoảng trống giữa đỉnh tường và hai mặt dốc mái.
  // Đỉnh hồi phải nằm đúng trên đường dốc, nếu không nó hoặc hở ra trời
  // hoặc đâm xuyên qua lớp ngói.
  const eaveAtWall = RIDGE - (d / 2) * Math.tan(HOUSE.pitch)
  const gable = new THREE.Shape()
  gable.moveTo(-d / 2, WALL_TOP - 0.15)
  gable.lineTo(d / 2, WALL_TOP - 0.15)
  gable.lineTo(d / 2, eaveAtWall)
  gable.lineTo(0, RIDGE + 0.06)
  gable.lineTo(-d / 2, eaveAtWall)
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
  const colH = RIDGE - (d / 2 + 0.62) * Math.tan(HOUSE.pitch)
  for (const cx of [-3.4, 3.4]) {
    parts.push({
      // Cột hiên phải vươn tới đúng mặt dốc mái ở chỗ nó đứng
      geo: new THREE.CylinderGeometry(0.15, 0.17, colH, 10),
      mat: 'wood',
      pos: [cx, colH / 2, d / 2 + 0.62],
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
    ...tombParts(),
    ...shrineParts(),
    ...pavilionParts(),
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
