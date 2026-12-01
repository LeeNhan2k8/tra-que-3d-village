import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { bambooMap } from '../textures/procedural'
import { FIELD_EDGE, VILLAGE, buildFence, groundHeightAt, isPaved } from './layout'
import { applyWindSway, type WindUniforms } from '../shaders/windSway'
import type { Quality } from '../store'

/** Hàng rào tre quanh làng: cọc đứng và hai thanh ngang. */
function BambooFence() {
  const posts = useMemo(buildFence, [])
  const ref = useRef<THREE.InstancedMesh>(null)
  const railRef = useRef<THREE.InstancedMesh>(null)
  const bamboo = useMemo(bambooMap, [])
  const postGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.045, 0.055, 1.5, 7)
    g.translate(0, 0.75, 0)
    return g
  }, [])
  const railGeo = useMemo(() => new THREE.CylinderGeometry(0.035, 0.035, 1, 6), [])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const axis = new THREE.Vector3(0, 0, 1)
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    posts.forEach((post, i) => {
      const r = Math.sin(i * 12.9898) * 0.5 + 0.5
      // Cọc cắm tay nên nghiêng ngả, không cái nào thẳng đứng hoàn hảo
      q.setFromAxisAngle(axis, (r - 0.5) * 0.11)
      p.set(post.x, 0, post.z)
      s.set(1, 0.82 + r * 0.36, 1)
      mesh.setMatrixAt(i, m.compose(p, q, s))
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [posts])

  // Hai thanh ngang chạy dọc bốn cạnh, mỗi đoạn một instance
  const rails = useMemo(() => {
    const b = VILLAGE.bounds
    const out: Array<{ pos: [number, number, number]; len: number; rotY: number }> = []
    for (const y of [0.52, 1.04]) {
      for (const x of [b.minX, b.maxX]) {
        const len = b.maxZ - VILLAGE.shoreZ
        out.push({ pos: [x, y, (b.maxZ + VILLAGE.shoreZ) / 2], len, rotY: 0 })
      }
      // Cạnh phía cổng, chia hai bên lối vào
      for (const side of [-1, 1]) {
        const x0 = side < 0 ? b.minX : 5
        const x1 = side < 0 ? -5 : b.maxX
        out.push({ pos: [(x0 + x1) / 2, y, b.maxZ], len: x1 - x0, rotY: Math.PI / 2 })
      }
    }
    return out
  }, [])

  useLayoutEffect(() => {
    const mesh = railRef.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    rails.forEach((rail, i) => {
      // Trục cylinder theo Y, quay về nằm ngang rồi hướng theo cạnh rào
      e.set(Math.PI / 2, rail.rotY, 0, 'YXZ')
      q.setFromEuler(e)
      p.set(...rail.pos)
      s.set(1, rail.len, 1)
      mesh.setMatrixAt(i, m.compose(p, q, s))
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [rails])

  useEffect(
    () => () => {
      postGeo.dispose()
      railGeo.dispose()
    },
    [postGeo, railGeo],
  )

  return (
    <group name="hang-rao">
      <instancedMesh ref={ref} args={[postGeo, undefined, posts.length]} raycast={() => {}}>
        <meshStandardMaterial map={bamboo} roughness={0.84} metalness={0} />
      </instancedMesh>
      <instancedMesh ref={railRef} args={[railGeo, undefined, rails.length]} raycast={() => {}}>
        <meshStandardMaterial map={bamboo} roughness={0.84} metalness={0} />
      </instancedMesh>
    </group>
  )
}

/** Tô màu đỉnh cho một geometry để thân và lá dùng chung một vật liệu. */
function paintGeometry(geo: THREE.BufferGeometry, hex: string): THREE.BufferGeometry {
  const c = new THREE.Color(hex)
  const n = geo.attributes.position.count
  const colors = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) {
    colors[i * 3] = c.r
    colors[i * 3 + 1] = c.g
    colors[i * 3 + 2] = c.b
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return geo
}

/** Cây cau: thân thẳng có đốt, tán lá chét xoè trên ngọn. */
function makeArecaGeometry(): THREE.BufferGeometry {
  const parts: THREE.BufferGeometry[] = []
  const trunkH = 6.2

  // Thân cau xám xanh, không phải màu lá — nên phải tô riêng
  const trunk = new THREE.CylinderGeometry(0.15, 0.24, trunkH, 9)
  trunk.translate(0, trunkH / 2, 0)
  parts.push(paintGeometry(trunk, '#9a9a72'))

  // Mỗi tàu lá gồm nhiều lá chét ghép hai bên sống lá
  const fronds = 8
  for (let f = 0; f < fronds; f++) {
    const yaw = (f / fronds) * Math.PI * 2
    const droop = 0.52 + (f % 3) * 0.12
    const len = 2.9 + (f % 2) * 0.4

    const rachis = new THREE.CylinderGeometry(0.03, 0.012, len, 5)
    rachis.rotateZ(Math.PI / 2)
    rachis.translate(len / 2, 0, 0)
    rachis.rotateZ(-droop)
    rachis.rotateY(yaw)
    rachis.translate(0, trunkH, 0)
    parts.push(paintGeometry(rachis, '#6f8f45'))

    const leaflets = 9
    for (let i = 1; i <= leaflets; i++) {
      const t = i / (leaflets + 1)
      const size = Math.sin(t * Math.PI) * 0.78 + 0.18
      for (const side of [-1, 1]) {
        const leaf = new THREE.PlaneGeometry(0.1, size)
        leaf.translate(0, size / 2, 0)
        leaf.rotateX(Math.PI / 2)
        leaf.rotateZ(side * 1.15)
        leaf.translate(t * len, 0, 0)
        leaf.rotateZ(-droop)
        leaf.rotateY(yaw)
        leaf.translate(0, trunkH, 0)
        // Lá chét ngoài rìa nhạt nắng hơn lá sát sống tàu
        parts.push(paintGeometry(leaf, t > 0.55 ? '#86b355' : '#5f8c3c'))
      }
    }
  }

  const merged = mergeGeometries(parts, false)
  parts.forEach((p) => p.dispose())
  if (!merged) throw new Error('Không gộp được geometry cây cau')
  merged.computeVertexNormals()
  merged.computeBoundingSphere()
  return merged
}

function ArecaPalms({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(makeArecaGeometry, [])

  // Cau trồng dọc hàng rào và quanh nhà, không mọc giữa ruộng
  const spots = useMemo(() => {
    const b = VILLAGE.bounds
    const out: Array<[number, number]> = []
    for (let i = 0; i < count; i++) {
      const r1 = Math.sin(i * 12.9898) * 0.5 + 0.5
      const r2 = Math.sin(i * 78.233) * 0.5 + 0.5
      const edge = i % 3
      if (edge === 0) out.push([b.minX + 1.4 + r1 * 1.6, VILLAGE.shoreZ + 3 + r2 * 60])
      else if (edge === 1) out.push([b.maxX - 1.4 - r1 * 1.6, VILLAGE.shoreZ + 3 + r2 * 60])
      else out.push([(r2 - 0.5) * 56, b.maxZ - 1.6 - r1 * 2.2])
    }
    return out
  }, [count])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    const c = new THREE.Color()
    spots.forEach(([x, z], i) => {
      const r1 = Math.sin(i * 45.164) * 0.5 + 0.5
      const r2 = Math.sin(i * 23.14) * 0.5 + 0.5
      e.set((r1 - 0.5) * 0.08, r2 * Math.PI * 2, (r2 - 0.5) * 0.08, 'YXZ')
      q.setFromEuler(e)
      p.set(x, 0, z)
      const sc = 0.76 + r1 * 0.46
      s.set(sc, sc * (0.84 + r2 * 0.4), sc)
      mesh.setMatrixAt(i, m.compose(p, q, s))
      // Màu đỉnh đã lo phần thân/lá; instanceColor chỉ làm cây này đậm
      // hơn cây kia một chút, nên giữ quanh mức trắng.
      c.setHSL(0.24, 0.1, 0.46 + r1 * 0.12)
      mesh.setColorAt(i, c)
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [spots])

  useEffect(() => () => geo.dispose(), [geo])

  return (
    <instancedMesh ref={ref} args={[geo, undefined, spots.length]} castShadow raycast={() => {}}>
      <meshStandardMaterial
        vertexColors
        roughness={0.78}
        metalness={0}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  )
}

/** Bụi tre ở bốn góc làng, lá lay theo cùng ngọn gió với ruộng rau. */
function BambooGroves({ count, uniforms }: { count: number; uniforms: WindUniforms }) {
  const culmRef = useRef<THREE.InstancedMesh>(null)
  const leafRef = useRef<THREE.InstancedMesh>(null)
  const bamboo = useMemo(bambooMap, [])

  const culmGeo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.05, 0.075, 7, 7)
    g.translate(0, 3.5, 0)
    return g
  }, [])

  const leafGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(0.5, 1.5)
    g.translate(0, 0.75, 0)
    return g
  }, [])

  const leafMat = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: '#4e7a36',
      roughness: 0.74,
      metalness: 0,
      side: THREE.DoubleSide,
    })
    applyWindSway(mat, uniforms, 1.5, 'bamboo-leaf')
    return mat
  }, [uniforms])

  // Bốn khóm, mỗi khóm một chùm thân mọc sát nhau
  const groves = useMemo(
    () => [
      [-33, -22],
      [33, -22],
      [-33, 37],
      [33, 37],
      [-15, 38],
      [16, 38],
    ] as Array<[number, number]>,
    [],
  )

  useLayoutEffect(() => {
    const culms = culmRef.current
    const leaves = leafRef.current
    if (!culms || !leaves) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    const c = new THREE.Color()

    const perGrove = Math.floor(count / groves.length)
    let ci = 0
    let li = 0

    groves.forEach(([gx, gz], gi) => {
      for (let k = 0; k < perGrove && ci < count; k++) {
        const r1 = Math.sin((ci + gi * 7) * 12.9898) * 0.5 + 0.5
        const r2 = Math.sin((ci + gi * 7) * 78.233) * 0.5 + 0.5
        const ang = r1 * Math.PI * 2
        const rad = Math.pow(r2, 0.6) * 2.6
        const x = gx + Math.cos(ang) * rad
        const z = gz + Math.sin(ang) * rad

        e.set((r1 - 0.5) * 0.22, ang, (r2 - 0.5) * 0.22, 'YXZ')
        q.setFromEuler(e)
        p.set(x, 0, z)
        const h = 0.6 + r2 * 0.62
        s.set(0.8 + r1 * 0.5, h, 0.8 + r1 * 0.5)
        culms.setMatrixAt(ci, m.compose(p, q, s))
        ci++

        // Mỗi thân đeo vài chùm lá ở phần ngọn
        for (let l = 0; l < 4 && li < count * 4; l++) {
          const rl = Math.sin((li + 3) * 33.77) * 0.5 + 0.5
          e.set(0.3 + rl * 0.7, rl * Math.PI * 2, (rl - 0.5) * 0.9, 'YXZ')
          q.setFromEuler(e)
          p.set(x + (rl - 0.5) * 0.7, 7 * h * (0.6 + l * 0.11), z + (rl - 0.5) * 0.7)
          s.set(0.8 + rl * 0.7, 0.8 + rl * 0.7, 1)
          leaves.setMatrixAt(li, m.compose(p, q, s))
          c.setHSL(0.26 + rl * 0.035, 0.36, 0.24 + rl * 0.14)
          leaves.setColorAt(li, c)
          li++
        }
      }
    })

    culms.count = ci
    leaves.count = li
    culms.instanceMatrix.needsUpdate = true
    leaves.instanceMatrix.needsUpdate = true
    if (leaves.instanceColor) leaves.instanceColor.needsUpdate = true
    culms.computeBoundingSphere()
    leaves.computeBoundingSphere()
  }, [count, groves])

  useEffect(
    () => () => {
      culmGeo.dispose()
      leafGeo.dispose()
      leafMat.dispose()
    },
    [culmGeo, leafGeo, leafMat],
  )

  return (
    <group name="bui-tre">
      <instancedMesh ref={culmRef} args={[culmGeo, undefined, count]} raycast={() => {}}>
        <meshStandardMaterial map={bamboo} roughness={0.8} metalness={0} />
      </instancedMesh>
      <instancedMesh ref={leafRef} args={[leafGeo, leafMat, count * 4]} raycast={() => {}} />
    </group>
  )
}

/**
 * Cỏ dại mọc trên khoảng đất trống giữa ruộng và hàng rào. Không có nó,
 * nền làng chỉ là một mảng màu phẳng lì — thứ trông giả nhất trong cảnh.
 */
function WeedTufts({ count, uniforms }: { count: number; uniforms: WindUniforms }) {
  const ref = useRef<THREE.InstancedMesh>(null)

  const geo = useMemo(() => {
    // Một búi gồm ba phiến lá bắt chéo, đủ để nhìn từ mọi hướng
    const parts: THREE.BufferGeometry[] = []
    for (let i = 0; i < 3; i++) {
      const blade = new THREE.PlaneGeometry(0.26, 0.44, 1, 3)
      blade.translate(0, 0.22, 0)
      blade.rotateY((i * Math.PI) / 3)
      parts.push(blade)
    }
    const merged = mergeGeometries(parts, false)!
    parts.forEach((p) => p.dispose())
    return merged
  }, [])

  const material = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: '#7f9a51',
      roughness: 0.88,
      metalness: 0,
      side: THREE.DoubleSide,
    })
    applyWindSway(mat, uniforms, 0.44, 'weed')
    return mat
  }, [uniforms])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const axis = new THREE.Vector3(0, 1, 0)
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    const c = new THREE.Color()
    const b = VILLAGE.bounds
    let n = 0

    for (let i = 0; i < count * 3 && n < count; i++) {
      const r1 = Math.sin(i * 12.9898) * 0.5 + 0.5
      const r2 = Math.sin(i * 78.233) * 0.5 + 0.5
      const r3 = Math.sin(i * 39.425) * 0.5 + 0.5
      const x = b.minX + r1 * (b.maxX - b.minX)
      const z = VILLAGE.shoreZ + 1 + r2 * (b.maxZ - VILLAGE.shoreZ - 2)

      // Không mọc trên luống, trên lối bê tông, hay giữa trục chính
      if (groundHeightAt(x, z) > 0) continue
      if (isPaved(x, z)) continue
      if (Math.abs(x) < VILLAGE.avenueHalfWidth + 0.5) continue
      // Thưa dần về phía ruộng, dày ở rìa làng nơi không ai cuốc
      const edgeness = Math.min(1, Math.abs(x) / FIELD_EDGE)
      if (r3 > 0.18 + edgeness * 0.85) continue

      q.setFromAxisAngle(axis, r1 * Math.PI * 2)
      p.set(x, 0, z)
      const sc = 0.6 + r3 * 0.9
      s.set(sc, sc * (0.7 + r2 * 0.7), sc)
      mesh.setMatrixAt(n, m.compose(p, q, s))
      c.setHSL(0.23 + r1 * 0.05, 0.26 + r2 * 0.2, 0.3 + r3 * 0.16)
      mesh.setColorAt(n, c)
      n++
    }

    mesh.count = n
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [count])

  useEffect(
    () => () => {
      geo.dispose()
      material.dispose()
    },
    [geo, material],
  )

  return <instancedMesh ref={ref} args={[geo, material, count]} raycast={() => {}} />
}

export function Vegetation({
  uniforms,
  quality,
}: {
  uniforms: WindUniforms
  quality: Quality
}) {
  const high = quality === 'high'
  return (
    <group>
      <BambooFence />
      <ArecaPalms count={high ? 30 : 18} />
      <BambooGroves count={high ? 96 : 54} uniforms={uniforms} />
      <WeedTufts count={high ? 2600 : 1100} uniforms={uniforms} />
    </group>
  )
}
