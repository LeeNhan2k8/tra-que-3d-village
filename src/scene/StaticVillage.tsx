import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { useFrame } from '@react-three/fiber'
import {
  bambooMap,
  brickMaps,
  stoneMaps,
  tileMap,
  wallMaps,
  woodMap,
} from '../textures/procedural'
import { ROOF, villageStaticParts } from './builders'
import { disposeMerged, mergeParts, type MatKey } from './merge'
import { VILLAGE } from './layout'
import { makeSignTexture } from './sign'

/** Mái ngói âm dương: viên ngửa hứng nước, viên úp che khe nối. */
function TileRoof() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const tile = useMemo(tileMap, [])
  const total = ROOF.cols * ROOF.rows * 2 * 2

  const geo = useMemo(() => {
    const g = new THREE.CylinderGeometry(0.185, 0.185, 1.04, 9, 1, true, 0, Math.PI)
    g.rotateX(Math.PI / 2)
    return g
  }, [])

  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const p = new THREE.Vector3()
    const s = new THREE.Vector3(1, 1, 1)
    const q = new THREE.Quaternion()
    const qSlope = new THREE.Quaternion()
    const qFlip = new THREE.Quaternion()
    const qRoll = new THREE.Quaternion()
    const xAxis = new THREE.Vector3(1, 0, 0)
    const yAxis = new THREE.Vector3(0, 1, 0)
    const zAxis = new THREE.Vector3(0, 0, 1)

    const pitchX = ROOF.spanX / ROOF.cols
    const halfW = ROOF.spanX / 2
    let i = 0

    for (const side of [1, -1]) {
      qFlip.setFromAxisAngle(yAxis, side > 0 ? 0 : Math.PI)
      qSlope.setFromAxisAngle(xAxis, ROOF.pitch)

      for (let row = 0; row < ROOF.rows; row++) {
        const hz = (row + 0.5) * (ROOF.run / ROOF.rows)
        const y = ROOF.ridge - hz * Math.tan(ROOF.pitch)
        const z = side * hz

        for (let col = 0; col < ROOF.cols; col++) {
          qRoll.setFromAxisAngle(zAxis, 0)
          q.copy(qFlip).multiply(qSlope).multiply(qRoll)
          p.set(-halfW + (col + 0.5) * pitchX, y, z)
          mesh.setMatrixAt(i++, m.compose(p, q, s))

          qRoll.setFromAxisAngle(zAxis, Math.PI)
          q.copy(qFlip).multiply(qSlope).multiply(qRoll)
          p.set(-halfW + (col + 1) * pitchX, y + 0.15, z)
          mesh.setMatrixAt(i++, m.compose(p, q, s))
        }
      }
    }
    mesh.count = i
    mesh.instanceMatrix.needsUpdate = true
    mesh.computeBoundingSphere()
  }, [])

  useEffect(() => () => geo.dispose(), [geo])

  return (
    <group position={VILLAGE.housePos as unknown as THREE.Vector3Tuple} rotation-y={-Math.PI / 2}>
      <instancedMesh ref={ref} args={[geo, undefined, total]} castShadow receiveShadow>
        <meshStandardMaterial map={tile} roughness={0.86} metalness={0} side={THREE.DoubleSide} />
      </instancedMesh>
    </group>
  )
}

/** Gàu gỗ đặt trên sân đá bên giếng, vừa múc nước xong. */
function WellBucket() {
  const ref = useRef<THREE.Group>(null)
  const wood = useMemo(woodMap, [])
  const [wx, , wz] = VILLAGE.wellPos

  useFrame(({ clock }) => {
    const g = ref.current
    if (!g) return
    // Gàu còn đầy nước nên chao rất khẽ, không đung đưa như treo lơ lửng
    g.rotation.z = Math.sin(clock.elapsedTime * 0.7) * 0.015
  })

  const geo = useMemo(() => {
    const body = new THREE.CylinderGeometry(0.2, 0.17, 0.26, 12, 1, true)
    const base = new THREE.CircleGeometry(0.17, 12)
    base.rotateX(-Math.PI / 2)
    base.translate(0, -0.13, 0)
    const wood = mergeGeometries([body, base], false)!
    body.dispose()
    base.dispose()
    const hoop = new THREE.TorusGeometry(0.19, 0.012, 5, 12)
    hoop.rotateX(Math.PI / 2)
    hoop.translate(0, 0.16, 0)
    return { wood, hoop }
  }, [])

  useEffect(
    () => () => {
      geo.wood.dispose()
      geo.hoop.dispose()
    },
    [geo],
  )

  return (
    <group ref={ref} position={[wx + 1.72, 0.28, wz + 0.5]}>
      <mesh geometry={geo.wood}>
        <meshStandardMaterial map={wood} roughness={0.85} metalness={0} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geo.hoop}>
        <meshStandardMaterial color="#4a4035" roughness={0.9} metalness={0.2} />
      </mesh>
    </group>
  )
}

/**
 * Cổng làng, giếng cổ, nhà cổ và mấy cái rổ đựng rong — tất cả hình học
 * tĩnh gộp lại theo vật liệu, nên cả bốn công trình chỉ còn một nhúm
 * lệnh vẽ thay vì gần một trăm.
 */
export function StaticVillage() {
  const bamboo = useMemo(bambooMap, [])
  const wood = useMemo(woodMap, [])
  const stone = useMemo(stoneMaps, [])
  const wall = useMemo(wallMaps, [])
  const tile = useMemo(tileMap, [])
  const brick = useMemo(brickMaps, [])
  const sign = useMemo(makeSignTexture, [])

  const merged = useMemo(() => mergeParts(villageStaticParts()), [])

  useEffect(
    () => () => {
      disposeMerged(merged)
      sign.dispose()
    },
    [merged, sign],
  )

  const get = (key: MatKey) => merged.get(key)

  return (
    <group name="cong-trinh">
      {get('bamboo') && (
        <mesh geometry={get('bamboo')} castShadow receiveShadow>
          <meshStandardMaterial
            map={bamboo}
            roughness={0.76}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {get('wood') && (
        <mesh geometry={get('wood')} castShadow receiveShadow>
          <meshStandardMaterial map={wood} roughness={0.8} metalness={0} />
        </mesh>
      )}

      {get('stone') && (
        <mesh geometry={get('stone')} castShadow receiveShadow>
          <meshStandardMaterial
            map={stone.map}
            bumpMap={stone.bumpMap}
            bumpScale={0.5}
            color="#c3bdae"
            roughness={0.9}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {get('wall') && (
        <mesh geometry={get('wall')} castShadow receiveShadow>
          <meshStandardMaterial
            map={wall.map}
            bumpMap={wall.bumpMap}
            bumpScale={0.35}
            roughness={0.9}
            metalness={0}
            side={THREE.DoubleSide}
          />
        </mesh>
      )}

      {get('tile') && (
        <mesh geometry={get('tile')} castShadow receiveShadow>
          <meshStandardMaterial map={tile} roughness={0.84} metalness={0} />
        </mesh>
      )}

      {get('rope') && (
        <mesh geometry={get('rope')}>
          <meshStandardMaterial color="#6b5a38" roughness={1} metalness={0} />
        </mesh>
      )}

      {get('iron') && (
        <mesh geometry={get('iron')}>
          <meshStandardMaterial color="#2f2214" roughness={0.9} metalness={0.15} />
        </mesh>
      )}

      {get('darkWater') && (
        <mesh geometry={get('darkWater')}>
          <meshStandardMaterial color="#17302e" roughness={0.08} metalness={0.35} />
        </mesh>
      )}

      {get('sandstone') && (
        <mesh geometry={get('sandstone')} castShadow receiveShadow>
          <meshStandardMaterial
            map={stone.map}
            bumpMap={stone.bumpMap}
            bumpScale={0.3}
            color="#9c998e"
            roughness={0.82}
            metalness={0}
          />
        </mesh>
      )}

      {get('brick') && (
        <mesh geometry={get('brick')} receiveShadow>
          <meshStandardMaterial
            map={brick.map}
            bumpMap={brick.bumpMap}
            bumpScale={0.35}
            color="#b0a99b"
            roughness={0.94}
            metalness={0}
          />
        </mesh>
      )}

      {get('herbWater') && (
        <mesh geometry={get('herbWater')}>
          <meshStandardMaterial color="#4a5f33" roughness={0.12} metalness={0.3} />
        </mesh>
      )}

      {get('thatch') && (
        <mesh geometry={get('thatch')} receiveShadow>
          <meshStandardMaterial color="#b49b5e" roughness={0.95} metalness={0} />
        </mesh>
      )}

      {get('algae') && (
        <mesh geometry={get('algae')}>
          <meshStandardMaterial color="#3f6b35" roughness={0.58} metalness={0} />
        </mesh>
      )}

      {/* Biển tên làng dùng texture riêng nên đứng một mình */}
      <mesh position={[0, 3.07, VILLAGE.gateZ + 0.26]}>
        <boxGeometry args={[5.6, 1.25, 0.12]} />
        <meshStandardMaterial map={sign} roughness={0.7} metalness={0} />
      </mesh>

      <TileRoof />
      <WellBucket />
    </group>
  )
}
