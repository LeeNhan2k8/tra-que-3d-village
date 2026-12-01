import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { HERBS, herbLeafTexture, type HerbSpec } from '../textures/leaves'
import { BEDS_BY_HERB } from './layout'
import { applyWindSway, type WindUniforms } from '../shaders/windSway'
import type { Quality } from '../store'

/**
 * Một bụi rau = vài chiếc lá toả quanh gốc, gộp sẵn thành một geometry.
 * Mỗi giống rau chỉ tốn đúng một lệnh vẽ cho cả nghìn bụi.
 */
function makeClumpGeometry(spec: HerbSpec): THREE.BufferGeometry {
  const leafLen = spec.height * 0.82
  const leafWide = leafLen * spec.width * 3
  const parts: THREE.BufferGeometry[] = []
  const golden = Math.PI * (3 - Math.sqrt(5))

  for (let i = 0; i < spec.leaves; i++) {
    const leaf = new THREE.PlaneGeometry(leafWide, leafLen)
    // Gốc lá về đúng tâm xoay, để lá vươn lên từ thân
    leaf.translate(0, leafLen / 2, 0)

    const up = i / Math.max(1, spec.leaves - 1)
    const tilt = 0.42 + up * 0.62 + (i % 3) * 0.07
    const baseY = spec.height * (0.12 + up * 0.62)

    leaf.rotateX(tilt)
    leaf.rotateZ((i % 2 === 0 ? 1 : -1) * 0.12)
    leaf.rotateY(i * golden)
    leaf.translate(0, baseY, 0)
    parts.push(leaf)
  }

  const merged = mergeGeometries(parts, false)
  parts.forEach((p) => p.dispose())
  if (!merged) throw new Error(`Không gộp được geometry cho ${spec.id}`)
  merged.computeBoundingSphere()
  return merged
}

interface SpeciesProps {
  spec: HerbSpec
  uniforms: WindUniforms
  quality: Quality
}

function HerbSpecies({ spec, uniforms, quality }: SpeciesProps) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => makeClumpGeometry(spec), [spec])
  const tex = useMemo(() => herbLeafTexture(spec), [spec])

  const material = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      map: tex,
      transparent: false,
      alphaTest: 0.45,
      side: THREE.DoubleSide,
      roughness: 0.68,
      metalness: 0,
    })
    applyWindSway(mat, uniforms, spec.height, spec.id)
    return mat
  }, [tex, uniforms, spec])

  // Toạ độ từng bụi rau trên các luống thuộc giống này
  const spots = useMemo(() => {
    const beds = BEDS_BY_HERB[spec.id]
    // Rau Trà Quế trồng dày, luống gần như phủ kín lá
    const step = quality === 'high' ? 0.26 : 0.36
    const out: Array<[number, number, number]> = []
    for (const bed of beds) {
      const cols = Math.max(2, Math.floor((bed.width - 0.28) / step))
      const rows = Math.max(2, Math.floor((bed.length - 0.6) / step))
      const dx = (bed.width - 0.28) / (cols - 1)
      const dz = (bed.length - 0.6) / (rows - 1)
      for (let c = 0; c < cols; c++) {
        for (let r = 0; r < rows; r++) {
          const jx = Math.sin((c * 17.3 + r * 7.1 + bed.id) * 1.37) * dx * 0.3
          const jz = Math.cos((c * 11.7 + r * 13.9 + bed.id) * 1.91) * dz * 0.3
          out.push([
            bed.x - (bed.width - 0.28) / 2 + c * dx + jx,
            bed.height,
            bed.z - (bed.length - 0.6) / 2 + r * dz + jz,
          ])
        }
      }
    }
    return out
  }, [spec.id, quality])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const axis = new THREE.Vector3(0, 1, 0)
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    const tint = new THREE.Color()
    const base = new THREE.Color(spec.swatch)

    spots.forEach(([x, y, z], i) => {
      const r1 = Math.sin(i * 12.9898) * 0.5 + 0.5
      const r2 = Math.sin(i * 78.233) * 0.5 + 0.5
      q.setFromAxisAngle(axis, r1 * Math.PI * 2)
      p.set(x, y, z)
      const sc = 0.78 + r2 * 0.46
      s.set(sc, sc * (0.85 + r1 * 0.3), sc)
      mesh.setMatrixAt(i, m.compose(p, q, s))

      // Mỗi bụi lệch màu một chút: cây non sáng hơn, cây già sẫm hơn
      tint.copy(base)
      tint.offsetHSL((r1 - 0.5) * 0.035, (r2 - 0.5) * 0.12, (r2 - 0.5) * 0.14)
      mesh.setColorAt(i, tint)
    })

    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [spots, spec.swatch])

  useEffect(
    () => () => {
      geo.dispose()
      material.dispose()
    },
    [geo, material],
  )

  return (
    <instancedMesh
      ref={ref}
      args={[geo, material, spots.length]}
      // Hàng nghìn instance không nên tham gia raycast; cú click tưới rau
      // bắt trên mặt luống bên dưới.
      raycast={() => {}}
      frustumCulled
      name={`herb-${spec.id}`}
    />
  )
}

export function HerbBeds({ uniforms, quality }: { uniforms: WindUniforms; quality: Quality }) {
  return (
    <group>
      {HERBS.map((spec) => (
        <HerbSpecies key={spec.id} spec={spec} uniforms={uniforms} quality={quality} />
      ))}
    </group>
  )
}
