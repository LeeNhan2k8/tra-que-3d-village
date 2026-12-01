import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import { BEDS, VILLAGE } from './layout'
import { brickMaps, groundMap, soilMaps } from '../textures/procedural'

/** Luống rau có mặt trên hẹp hơn chân, đúng dáng luống đánh bằng tay. */
function makeBedGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(1, 1, 1)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) {
      pos.setX(i, pos.getX(i) * 0.8)
      pos.setZ(i, pos.getZ(i) * 0.985)
    }
  }
  pos.needsUpdate = true

  // Luống dài gấp ~8 lần bề ngang. UV mặc định của box trải 0→1 trên cả
  // hai chiều, nên không kéo giãn v thì vân đất bị bè ra dọc luống.
  const uv = geo.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 8)
  uv.needsUpdate = true

  geo.computeVertexNormals()
  geo.translate(0, 0.5, 0)
  return geo
}

interface Rect {
  x0: number
  x1: number
  z0: number
  z1: number
}

const TILE = 0.62
const PITCH = 0.66

/** Các dải lối đi lát gạch: trục chính, lối ngang, và khe giữa từng luống. */
function pathRects(): Rect[] {
  const rects: Rect[] = [
    // Trục chính từ cổng làng chạy vào tới bờ đầm
    { x0: -2.45, x1: 2.45, z0: VILLAGE.shoreZ, z1: VILLAGE.gateZ + 3 },
    // Lối ngang chia hai khối ruộng
    { x0: -23.4, x1: -2.45, z0: -2.4, z1: 3.6 },
    { x0: 2.45, x1: 23.4, z0: -2.4, z1: 3.6 },
  ]
  const blocks = [
    { z0: -22.5, z1: -2.6 },
    { z0: 3.8, z1: 24.2 },
  ]
  for (const side of [-1, 1]) {
    // 5 khe giữa 6 luống, cộng thêm lối vòng ngoài cùng
    for (let gap = 0; gap < 6; gap++) {
      const cx = side * (5.3 + gap * 3.4)
      for (const b of blocks) {
        rects.push({ x0: cx - 0.55, x1: cx + 0.55, z0: b.z0, z1: b.z1 })
      }
    }
  }
  return rects
}

interface TerrainProps {
  /** Bấm vào mặt luống để tưới rau. */
  onBedClick?: (e: ThreeEvent<MouseEvent>) => void
  onBedOver?: (over: boolean) => void
}

export function Terrain({ onBedClick, onBedOver }: TerrainProps) {
  const bedRef = useRef<THREE.InstancedMesh>(null)
  const tileRef = useRef<THREE.InstancedMesh>(null)

  const bedGeo = useMemo(makeBedGeometry, [])
  const tileGeo = useMemo(() => new THREE.BoxGeometry(TILE, 0.055, TILE), [])
  const soil = useMemo(soilMaps, [])
  const ground = useMemo(groundMap, [])
  const brick = useMemo(brickMaps, [])

  const tiles = useMemo(() => {
    const out: Array<[number, number]> = []
    for (const r of pathRects()) {
      const cols = Math.max(1, Math.round((r.x1 - r.x0) / PITCH))
      const rows = Math.max(1, Math.round((r.z1 - r.z0) / PITCH))
      for (let c = 0; c < cols; c++) {
        for (let k = 0; k < rows; k++) {
          const x = r.x0 + (c + 0.5) * ((r.x1 - r.x0) / cols)
          const z = r.z0 + (k + 0.5) * ((r.z1 - r.z0) / rows)
          // Lối ngang nhường chỗ cho trục chính, tránh hai lớp gạch trùng nhau
          if (r.z1 - r.z0 < 7 && Math.abs(x) < 2.5) continue
          out.push([x, z])
        }
      }
    }
    return out
  }, [])

  useLayoutEffect(() => {
    const mesh = bedRef.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    BEDS.forEach((bed, i) => {
      // Lệch nhẹ mỗi luống để ruộng không trông như copy-paste
      const jitter = Math.sin(bed.id * 12.9898) * 0.06
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), jitter * 0.1)
      p.set(bed.x, 0, bed.z)
      s.set(bed.width + jitter, bed.height, bed.length)
      mesh.setMatrixAt(i, m.compose(p, q, s))
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [])

  useLayoutEffect(() => {
    const mesh = tileRef.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const axis = new THREE.Vector3(0, 1, 0)
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    tiles.forEach(([x, z], i) => {
      const r = Math.sin(i * 78.233) * 0.5 + 0.5
      // Lối cũ nên mảng nào cũng lệch và lún một chút
      q.setFromAxisAngle(axis, (r - 0.5) * 0.07)
      p.set(x + (r - 0.5) * 0.03, 0.026 - r * 0.014, z + (r - 0.5) * 0.03)
      s.set(1, 1, 1)
      mesh.setMatrixAt(i, m.compose(p, q, s))
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [tiles])

  useEffect(
    () => () => {
      bedGeo.dispose()
      tileGeo.dispose()
    },
    [bedGeo, tileGeo],
  )

  return (
    <group>
      {/* Nền đất chung của làng */}
      <mesh rotation-x={-Math.PI / 2} position-y={0} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial map={ground} roughness={0.95} metalness={0} />
      </mesh>

      {/* Bờ đầm thoải xuống mặt nước */}
      <mesh
        position={[0, -0.28, VILLAGE.shoreZ - 1.1]}
        rotation-x={-Math.PI / 2 + 0.26}
        receiveShadow
      >
        <planeGeometry args={[220, 3.4]} />
        <meshStandardMaterial map={ground} roughness={0.9} metalness={0} />
      </mesh>

      {/* 24 luống rau */}
      <instancedMesh
        ref={bedRef}
        args={[bedGeo, undefined, BEDS.length]}
        castShadow
        receiveShadow
        name="beds"
        onClick={onBedClick}
        onPointerOver={() => onBedOver?.(true)}
        onPointerOut={() => onBedOver?.(false)}
      >
        <meshStandardMaterial
          map={soil.map}
          bumpMap={soil.bumpMap}
          bumpScale={0.6}
          roughness={1}
          metalness={0}
        />
      </instancedMesh>

      {/* Lối đi lát gạch, gộp vào một lệnh vẽ duy nhất */}
      <instancedMesh ref={tileRef} args={[tileGeo, undefined, tiles.length]} receiveShadow>
        <meshStandardMaterial
          map={brick.map}
          bumpMap={brick.bumpMap}
          bumpScale={0.45}
          roughness={0.88}
          metalness={0}
        />
      </instancedMesh>
    </group>
  )
}
