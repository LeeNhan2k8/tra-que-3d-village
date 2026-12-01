import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { ThreeEvent } from '@react-three/fiber'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { BEDS, COVERED_BEDS, VILLAGE, buildLanes } from './layout'
import {
  bambooMap,
  concreteMaps,
  frondMap,
  groundMap,
  netMap,
  soilMaps,
} from '../textures/procedural'

/** Luống rau: mặt trên hẹp hơn chân, đúng dáng luống vun bằng tay. */
function makeBedGeometry(): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(1, 1, 1)
  const pos = geo.attributes.position as THREE.BufferAttribute
  for (let i = 0; i < pos.count; i++) {
    if (pos.getY(i) > 0) {
      pos.setX(i, pos.getX(i) * 0.84)
      pos.setZ(i, pos.getZ(i) * 0.99)
    }
  }
  pos.needsUpdate = true

  // Luống dài gấp nhiều lần bề ngang, nên phải kéo giãn v cho vân đất
  // khỏi bị bè ra dọc luống.
  const uv = geo.attributes.uv as THREE.BufferAttribute
  for (let i = 0; i < uv.count; i++) uv.setY(i, uv.getY(i) * 14)
  uv.needsUpdate = true

  geo.computeVertexNormals()
  geo.translate(0, 0.5, 0)
  return geo
}

interface TerrainProps {
  onBedClick?: (e: ThreeEvent<MouseEvent>) => void
  onBedOver?: (over: boolean) => void
}

export function Terrain({ onBedClick, onBedOver }: TerrainProps) {
  const bedRef = useRef<THREE.InstancedMesh>(null)
  const laneRef = useRef<THREE.InstancedMesh>(null)
  const frondRef = useRef<THREE.InstancedMesh>(null)
  const netRef = useRef<THREE.InstancedMesh>(null)
  const hoopRef = useRef<THREE.InstancedMesh>(null)

  const bedGeo = useMemo(makeBedGeometry, [])
  const laneGeo = useMemo(() => new THREE.BoxGeometry(1, 0.08, 1), [])
  const soil = useMemo(soilMaps, [])
  const ground = useMemo(groundMap, [])
  const concrete = useMemo(concreteMaps, [])
  const frond = useMemo(frondMap, [])
  const net = useMemo(netMap, [])
  const bamboo = useMemo(bambooMap, [])

  const lanes = useMemo(buildLanes, [])
  const fronds = useMemo(() => COVERED_BEDS.filter((b) => b.cover === 'frond'), [])
  const nets = useMemo(() => COVERED_BEDS.filter((b) => b.cover === 'net'), [])

  // Tấm che nằm ngang, hơi võng xuống giữa như lá thật phủ trên luống
  const coverGeo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1, 1, 4, 10)
    const pos = g.attributes.position as THREE.BufferAttribute
    for (let i = 0; i < pos.count; i++) {
      const u = pos.getX(i)
      pos.setZ(i, (0.25 - u * u) * 0.5)
    }
    pos.needsUpdate = true
    g.rotateX(-Math.PI / 2)
    g.computeVertexNormals()
    return g
  }, [])

  useLayoutEffect(() => {
    const mesh = bedRef.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    BEDS.forEach((bed, i) => {
      const jitter = Math.sin(bed.id * 12.9898) * 0.03
      p.set(bed.x, 0, bed.z)
      s.set(bed.width + jitter, bed.height + jitter * 0.4, bed.length)
      mesh.setMatrixAt(i, m.compose(p, q, s))
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [])

  useLayoutEffect(() => {
    const mesh = laneRef.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    lanes.forEach((lane, i) => {
      p.set(lane.x, 0.04, lane.z)
      s.set(lane.width, 1, lane.length)
      mesh.setMatrixAt(i, m.compose(p, q, s))
    })
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [lanes])

  // Hai kiểu che dùng chung cách đặt, chỉ khác độ cao và vật liệu
  const placeCovers = (mesh: THREE.InstancedMesh | null, beds: typeof BEDS, lift: number) => {
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3()
    beds.forEach((bed, i) => {
      p.set(bed.x, bed.height + lift, bed.z)
      s.set(bed.width * 1.18, 1, bed.length * 0.97)
      mesh.setMatrixAt(i, m.compose(p, q, s))
    })
    mesh.count = beds.length
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }

  useLayoutEffect(() => placeCovers(frondRef.current, fronds, 0.1), [fronds])
  useLayoutEffect(() => placeCovers(netRef.current, nets, 0.44), [nets])

  // Vòm tre uốn cắm hai mép luống, đỡ tấm lưới bên trên
  const hoops = useMemo(() => {
    const out: Array<[number, number, number]> = []
    for (const bed of nets) {
      const count = Math.max(2, Math.round(bed.length / 2.6))
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5) / count
        out.push([bed.x, bed.height, bed.z - bed.length / 2 + t * bed.length])
      }
    }
    return out
  }, [nets])

  useLayoutEffect(() => {
    const mesh = hoopRef.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const q = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.PI / 2)
    const p = new THREE.Vector3()
    const s = new THREE.Vector3(1, 1, 1)
    hoops.forEach(([x, y, z], i) => {
      p.set(x, y, z)
      mesh.setMatrixAt(i, m.compose(p, q, s))
    })
    mesh.count = hoops.length
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [hoops])

  const groundGeo = useMemo(() => {
    // Đất phải DỪNG LẠI ở bờ. Trước đây nó là một tấm 220×220 trải khắp,
    // nằm cao hơn mặt nước 0,55 m, nên cả cái đầm bị chôn bên dưới và chỉ
    // còn lòi ra hai mép thừa ở chân trời.
    const nearDepth = 150
    const near = new THREE.PlaneGeometry(260, nearDepth)
      .rotateX(-Math.PI / 2)
      .translate(0, 0, VILLAGE.shoreZ + nearDepth / 2)

    // Bờ thoải từ mép đất xuống dưới mặt nước, đủ rộng để ra bãi cát
    // chứ không thành bức tường dựng đứng
    const bank = new THREE.PlaneGeometry(260, 6.4)
      .rotateX(-Math.PI / 2 + 0.17)
      .translate(0, -0.27, VILLAGE.shoreZ - 3.1)

    // Bờ bên kia sông Đế Võng, để chân trời không chỉ là nước với trời
    const farDepth = 90
    const far = new THREE.PlaneGeometry(260, farDepth)
      .rotateX(-Math.PI / 2)
      .translate(0, -0.12, VILLAGE.shoreZ - 80 - farDepth / 2)
    const farBank = new THREE.PlaneGeometry(260, 3)
      .rotateX(-Math.PI / 2 - 0.34)
      .translate(0, -0.42, VILLAGE.shoreZ - 79)

    const merged = mergeGeometries([near, bank, far, farBank], false)!
    ;[near, bank, far, farBank].forEach((g) => g.dispose())

    // UV phẳng tính theo mét thật. Dùng UV mặc định của plane thì dải bờ
    // sâu 6 m bị trải cùng số ô với tấm đất sâu 150 m, nên vân đất trên
    // bờ bị nén lại thành vệt kẻ ngang.
    const pos = merged.attributes.position as THREE.BufferAttribute
    const uv = merged.attributes.uv as THREE.BufferAttribute
    const METRES_PER_TILE = 9
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) / METRES_PER_TILE, pos.getZ(i) / METRES_PER_TILE)
    }
    uv.needsUpdate = true
    merged.computeVertexNormals()
    return merged
  }, [])

  const hoopGeo = useMemo(() => {
    const g = new THREE.TorusGeometry(0.72, 0.016, 5, 14, Math.PI)
    g.scale(1, 0.62, 1)
    return g
  }, [])

  useEffect(
    () => () => {
      bedGeo.dispose()
      laneGeo.dispose()
      coverGeo.dispose()
      hoopGeo.dispose()
      groundGeo.dispose()
    },
    [bedGeo, laneGeo, coverGeo, hoopGeo, groundGeo],
  )

  return (
    <group>
      {/* Nền đất của làng (cũng là mặt rãnh 30 phân giữa các luống) và bờ
          đầm thoải xuống nước — cùng một vật liệu nên gộp làm một lượt vẽ */}
      <mesh geometry={groundGeo} receiveShadow>
        <meshStandardMaterial map={ground} roughness={0.95} metalness={0} />
      </mesh>

      {/* Lối đi bê tông giữa các vạt ruộng */}
      <instancedMesh ref={laneRef} args={[laneGeo, undefined, lanes.length]} receiveShadow>
        <meshStandardMaterial
          map={concrete.map}
          bumpMap={concrete.bumpMap}
          bumpScale={0.35}
          roughness={0.92}
          metalness={0}
        />
      </instancedMesh>

      {/* Luống rau */}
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

      {/* Tàu dừa nước phủ luống mới gieo, che sương che mưa cho cây con */}
      <instancedMesh
        ref={frondRef}
        args={[coverGeo, undefined, Math.max(1, fronds.length)]}
        raycast={() => {}}
      >
        <meshStandardMaterial
          map={frond}
          alphaTest={0.4}
          side={THREE.DoubleSide}
          roughness={0.88}
          metalness={0}
        />
      </instancedMesh>

      {/* Vòm tre đỡ lưới */}
      <instancedMesh
        ref={hoopRef}
        args={[hoopGeo, undefined, Math.max(1, hoops.length)]}
        raycast={() => {}}
      >
        <meshStandardMaterial map={bamboo} roughness={0.85} metalness={0} />
      </instancedMesh>

      {/* Lưới đen căng trên luống rau non */}
      <instancedMesh
        ref={netRef}
        args={[coverGeo, undefined, Math.max(1, nets.length)]}
        raycast={() => {}}
      >
        <meshStandardMaterial
          map={net}
          transparent
          depthWrite={false}
          side={THREE.DoubleSide}
          roughness={0.9}
          metalness={0}
        />
      </instancedMesh>
    </group>
  )
}
