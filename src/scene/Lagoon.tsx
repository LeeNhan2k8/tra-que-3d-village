import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { createWaterMaterial } from '../shaders/water'
import { applyWindSway, type WindUniforms } from '../shaders/windSway'
import { algaeMap } from '../textures/procedural'
import { VILLAGE } from './layout'
import type { AtmoState } from './atmosphere'
import type { Quality } from '../store'

const SHORE = VILLAGE.shoreZ

/** Vạt rong nổi sát bờ — nguyên liệu bón ruộng của cả làng. */
function AlgaePatches({ count }: { count: number }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const tex = useMemo(algaeMap, [])
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), [])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const axis = new THREE.Vector3(0, 1, 0)
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    for (let i = 0; i < count; i++) {
      const r1 = Math.sin(i * 12.9898) * 0.5 + 0.5
      const r2 = Math.sin(i * 78.233) * 0.5 + 0.5
      const r3 = Math.sin(i * 39.425) * 0.5 + 0.5
      q.setFromAxisAngle(axis, r1 * Math.PI * 2)
      // Rong dạt về bờ nên càng gần bờ càng dày
      p.set((r2 - 0.5) * 150, VILLAGE.waterY + 0.07, SHORE - 1.2 - Math.pow(r3, 1.7) * 17)
      const w = 3 + r1 * 7
      s.set(w, 1, w * (0.5 + r2 * 0.5))
      mesh.setMatrixAt(i, m.compose(p, q, s))
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [count])

  useEffect(() => () => geo.dispose(), [geo])

  return (
    <instancedMesh ref={ref} args={[geo, undefined, count]} raycast={() => {}}>
      <meshStandardMaterial
        map={tex}
        transparent
        depthWrite={false}
        alphaTest={0.08}
        roughness={0.45}
        metalness={0}
        side={THREE.DoubleSide}
      />
    </instancedMesh>
  )
}

/** Cỏ lác mép đầm, lay cùng nhịp gió với ruộng rau. */
function Reeds({ count, uniforms }: { count: number; uniforms: WindUniforms }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  const geo = useMemo(() => {
    // Lá to bản hơn thì mép đầm ra bụi cỏ lác, chứ 7 cm chỉ ra que đen
    const blade = new THREE.PlaneGeometry(0.17, 1.5, 1, 4)
    blade.translate(0, 0.75, 0)
    return blade
  }, [])

  const material = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      color: '#8aa85c',
      roughness: 0.8,
      metalness: 0,
      side: THREE.DoubleSide,
    })
    applyWindSway(mat, uniforms, 1.5, 'reed')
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
    for (let i = 0; i < count; i++) {
      const r1 = Math.sin(i * 12.9898) * 0.5 + 0.5
      const r2 = Math.sin(i * 78.233) * 0.5 + 0.5
      q.setFromAxisAngle(axis, r1 * Math.PI * 2)
      p.set((r2 - 0.5) * 160, -0.15, SHORE - 0.4 + (r1 - 0.5) * 2.6)
      const h = 0.6 + r2 * 0.75
      s.set(0.8 + r1 * 0.6, h, 1)
      mesh.setMatrixAt(i, m.compose(p, q, s))
      c.setHSL(0.22 + r1 * 0.05, 0.28 + r2 * 0.18, 0.4 + r2 * 0.16)
      mesh.setColorAt(i, c)
    }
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

interface LagoonProps {
  atmo: AtmoState
  uniforms: WindUniforms
  quality: Quality
}

export function Lagoon({ atmo, uniforms, quality }: LagoonProps) {
  const high = quality === 'high'
  const material = useMemo(() => createWaterMaterial(SHORE), [])

  // Geometry đã quay sẵn nên trục Y cục bộ trùng trục Y thế giới,
  // nhờ vậy shader dịch chuyển đỉnh theo chiều cao là đúng hướng.
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(240, 78, high ? 128 : 64, high ? 40 : 20)
    g.rotateX(-Math.PI / 2)
    return g
  }, [high])

  useFrame((_, delta) => {
    const u = material.uniforms
    u.uTime.value += delta
    u.uSunDir.value.copy(atmo.sunDir)
    u.uSunColor.value.copy(atmo.sunColor)
    u.uSkyColor.value.copy(atmo.skyHorizon)
    u.uShallow.value.copy(atmo.waterShallow)
    u.uDeep.value.copy(atmo.waterDeep)
  })

  useEffect(
    () => () => {
      geo.dispose()
      material.dispose()
    },
    [geo, material],
  )

  return (
    <group name="dam-tra-que">
      <mesh
        geometry={geo}
        material={material}
        position={[0, VILLAGE.waterY, SHORE - 39]}
        raycast={() => {}}
      />
      <AlgaePatches count={high ? 64 : 34} />
      <Reeds count={high ? 460 : 220} uniforms={uniforms} />
    </group>
  )
}
