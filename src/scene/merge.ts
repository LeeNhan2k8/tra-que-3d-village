import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

/**
 * Gộp geometry tĩnh theo vật liệu. Mỗi công trình trong làng gồm hàng chục
 * khối nhỏ; để nguyên thì mỗi khối là một lệnh vẽ, cộng thêm một lệnh nữa
 * ở lượt dựng bóng đổ. Gộp trước theo vật liệu đưa cả cổng làng, giếng,
 * nhà cổ và mấy cái rổ về đúng một nhúm lệnh vẽ.
 */

/** Khoá vật liệu — mỗi khoá thành đúng một mesh sau khi gộp. */
export type MatKey =
  | 'bamboo'
  | 'wood'
  | 'stone'
  | 'wall'
  | 'tile'
  | 'rope'
  | 'darkWater'
  | 'algae'
  | 'iron'
  | 'thatch'
  | 'sandstone'
  | 'brick'
  | 'herbWater'

export interface Part {
  geo: THREE.BufferGeometry
  mat: MatKey
  pos?: [number, number, number]
  /** Euler XYZ, radian. */
  rot?: [number, number, number]
  scale?: [number, number, number] | number
  /** Nếu có thì dùng thay cho pos/rot/scale — để lồng được transform cha. */
  matrix?: THREE.Matrix4
}

const _m = new THREE.Matrix4()
const _q = new THREE.Quaternion()
const _e = new THREE.Euler()
const _p = new THREE.Vector3()
const _s = new THREE.Vector3()

/** Ma trận cục bộ của một part, dựng từ pos/rot/scale. */
export function localMatrix(part: Part, out = new THREE.Matrix4()): THREE.Matrix4 {
  _p.set(...(part.pos ?? [0, 0, 0]))
  _e.set(...(part.rot ?? [0, 0, 0]))
  _q.setFromEuler(_e)
  const sc = part.scale ?? 1
  if (typeof sc === 'number') _s.set(sc, sc, sc)
  else _s.set(...sc)
  return out.compose(_p, _q, _s)
}

/**
 * Lồng một tập part vào transform của cha — dùng cho công trình được dựng
 * ở gốc toạ độ rồi mới đặt vào đúng chỗ trong làng.
 */
export function withParent(
  parts: Part[],
  pos: readonly [number, number, number],
  rotY = 0,
): Part[] {
  const parent = new THREE.Matrix4().compose(
    new THREE.Vector3(pos[0], pos[1], pos[2]),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY),
    new THREE.Vector3(1, 1, 1),
  )
  return parts.map((part) => ({
    geo: part.geo,
    mat: part.mat,
    matrix: parent.clone().multiply(localMatrix(part)),
  }))
}

/**
 * Áp transform vào từng geometry rồi gộp các geometry cùng vật liệu.
 * Geometry nguồn được giải phóng ngay, chỉ giữ lại bản đã gộp.
 */
export function mergeParts(parts: Part[]): Map<MatKey, THREE.BufferGeometry> {
  const buckets = new Map<MatKey, THREE.BufferGeometry[]>()

  for (const part of parts) {
    const g = part.geo.clone()
    g.applyMatrix4(part.matrix ?? localMatrix(part, _m))

    // Gộp đòi hỏi mọi geometry có cùng tập attribute; bỏ những attribute
    // phụ mà primitive của three.js đôi khi mang theo.
    for (const name of Object.keys(g.attributes)) {
      if (name !== 'position' && name !== 'normal' && name !== 'uv') {
        g.deleteAttribute(name)
      }
    }

    const list = buckets.get(part.mat)
    if (list) list.push(g)
    else buckets.set(part.mat, [g])
  }

  const out = new Map<MatKey, THREE.BufferGeometry>()
  for (const [key, list] of buckets) {
    const merged = list.length === 1 ? list[0] : mergeGeometries(list, false)
    if (!merged) continue
    if (list.length > 1) list.forEach((g) => g.dispose())
    merged.computeBoundingSphere()
    out.set(key, merged)
  }

  // Geometry nguồn do caller tạo, giải phóng sau khi đã sao chép xong
  for (const part of parts) part.geo.dispose()
  return out
}

export function disposeMerged(map: Map<MatKey, THREE.BufferGeometry>): void {
  for (const g of map.values()) g.dispose()
  map.clear()
}
