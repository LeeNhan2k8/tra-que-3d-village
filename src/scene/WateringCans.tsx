import { useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { bambooMap, woodMap } from '../textures/procedural'
import { VILLAGE, groundHeightAt } from './layout'
import { onWater } from '../store'
import { POUR, POUR_TOTAL, fireSpray } from './wateringRig'
import { disposeMerged, mergeParts, type Part } from './merge'

/** Đáy thùng vừa chạm mặt đất khi đặt xuống nghỉ. */
const YOKE_Y = 1.06

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2)

/**
 * Hình học của cả bộ gánh — đòn gánh, dây treo và hai thùng tưới có vòi —
 * gộp theo vật liệu ngay lúc dựng, nên cả cụm chỉ còn bốn lệnh vẽ dù nó
 * di chuyển và nghiêng được.
 */
function buildRigParts(): Part[] {
  const parts: Part[] = [
    // Đòn gánh tre
    {
      geo: new THREE.CylinderGeometry(0.055, 0.05, 2.5, 9),
      mat: 'bamboo',
      rot: [0, 0, Math.PI / 2],
    },
  ]

  for (const side of [-1, 1]) {
    // Dây treo thùng
    parts.push({
      geo: new THREE.CylinderGeometry(0.011, 0.011, 0.42, 5),
      mat: 'rope',
      pos: [side * 0.92, -0.21, 0],
    })

    const base: [number, number, number] = [side * 0.92, -1.02, 0]
    const at = (dx: number, dy: number, dz = 0): [number, number, number] => [
      base[0] + dx,
      base[1] + dy,
      base[2] + dz,
    ]

    // Thân thùng, đáy và mặt nước bên trong
    parts.push({
      geo: new THREE.CylinderGeometry(0.25, 0.21, 0.52, 14, 1, true),
      mat: 'bamboo',
      pos: at(0, 0.26),
    })
    parts.push({
      geo: new THREE.CircleGeometry(0.21, 14),
      mat: 'bamboo',
      pos: at(0, 0.01),
      rot: [-Math.PI / 2, 0, 0],
    })
    parts.push({
      geo: new THREE.CircleGeometry(0.235, 14),
      mat: 'darkWater',
      pos: at(0, 0.4),
      rot: [-Math.PI / 2, 0, 0],
    })
    // Vành miệng và quai
    parts.push({
      geo: new THREE.TorusGeometry(0.25, 0.022, 6, 16),
      mat: 'wood',
      pos: at(0, 0.52),
      rot: [Math.PI / 2, 0, 0],
    })
    parts.push({
      geo: new THREE.TorusGeometry(0.24, 0.018, 5, 14, Math.PI),
      mat: 'rope',
      pos: at(0, 0.74),
      rot: [0, Math.PI / 2, 0],
    })
    // Vòi dài và bông sen đầu vòi
    parts.push({
      geo: new THREE.CylinderGeometry(0.038, 0.05, 0.62, 9),
      mat: 'bamboo',
      pos: at(side * 0.3, 0.33),
      rot: [0, 0, side * -1.05],
    })
    parts.push({
      geo: new THREE.CylinderGeometry(0.1, 0.055, 0.1, 10),
      mat: 'iron',
      pos: at(side * 0.55, 0.12),
      rot: [0, 0, side * -1.05],
    })
  }

  return parts
}

export function WateringCans() {
  const group = useRef<THREE.Group>(null)
  const yoke = useRef<THREE.Group>(null)
  const bamboo = useMemo(bambooMap, [])
  const wood = useMemo(woodMap, [])
  const rig = useMemo(() => mergeParts(buildRigParts()), [])

  useEffect(() => () => disposeMerged(rig), [rig])

  const home = useMemo(
    () => new THREE.Vector3(VILLAGE.cansHome[0], 0, VILLAGE.cansHome[2]),
    [],
  )

  const job = useRef({
    active: false,
    startedAt: -1,
    sprayed: false,
    from: home.clone(),
    to: home.clone(),
    hit: new THREE.Vector3(),
    yaw: 0,
    fromYaw: 0,
  })

  const spout = useMemo(() => new THREE.Vector3(), [])

  useEffect(() => {
    const off = onWater((e) => {
      const j = job.current
      const g = group.current
      if (!g) return
      // Đứng cách luống một quãng rồi với tay tưới tới, không đứng lên luống
      const target = new THREE.Vector3(e.x, 0, e.z)
      const stand = target
        .clone()
        .sub(g.position)
        .setY(0)
      const dist = stand.length() || 1
      stand.multiplyScalar(Math.max(0, dist - 2.1) / dist).add(g.position)

      j.from.copy(g.position)
      j.to.copy(stand)
      j.hit.set(e.x, 0.42, e.z)
      j.fromYaw = j.yaw
      j.yaw = Math.atan2(e.x - stand.x, e.z - stand.z)
      j.startedAt = e.at
      j.active = true
      j.sprayed = false
    })
    return off
  }, [])

  useFrame(({ clock }) => {
    const g = group.current
    const j = job.current
    if (!g) return
    const now = clock.elapsedTime

    if (j.active) {
      const age = now - j.startedAt

      // Chặng 1: gánh nước tới bên luống
      const move = Math.min(1, Math.max(0, age / POUR.travel))
      g.position.lerpVectors(j.from, j.to, easeInOut(move))
      // Đứng trên nền nào thì cao theo nền đó, cộng nhịp nhún của người gánh
      g.position.y =
        groundHeightAt(g.position.x, g.position.z) +
        Math.abs(Math.sin(move * Math.PI * 4)) * 0.045 * (1 - move)

      let dy = j.yaw - j.fromYaw
      while (dy > Math.PI) dy -= Math.PI * 2
      while (dy < -Math.PI) dy += Math.PI * 2
      g.rotation.y = j.fromYaw + dy * easeInOut(move)

      // Chặng 2: nghiêng thùng rót nước
      const pourAge = age - POUR.travel
      let tilt = 0
      if (pourAge > 0) {
        if (pourAge < POUR.windUp) tilt = pourAge / POUR.windUp
        else if (pourAge < POUR.windUp + POUR.hold) tilt = 1
        else tilt = Math.max(0, 1 - (pourAge - POUR.windUp - POUR.hold) / POUR.release)
      }
      if (yoke.current) {
        yoke.current.rotation.z = -tilt * 0.62
        yoke.current.position.y = YOKE_Y + tilt * 0.08
      }

      // Vòi bắt đầu phun đúng lúc thùng đã nghiêng hẳn
      if (!j.sprayed && pourAge >= POUR.windUp) {
        spout.set(0.92, 0.5, 0).applyEuler(g.rotation).add(g.position)
        fireSpray({ origin: spout.clone(), target: j.hit.clone(), at: now })
        j.sprayed = true
      }

      if (age > POUR_TOTAL) {
        j.active = false
        g.position.y = groundHeightAt(g.position.x, g.position.z)
      }
    } else if (yoke.current) {
      // Đứng nghỉ: đòn gánh hơi đu theo nhịp người đứng
      yoke.current.rotation.z = Math.sin(now * 0.8) * 0.018
      yoke.current.position.y = YOKE_Y
    }
  })

  return (
    <group ref={group} name="thung-tuoi" position={[home.x, 0, home.z]}>
      <group ref={yoke} position={[0, YOKE_Y, 0]}>
        {rig.get('bamboo') && (
          <mesh geometry={rig.get('bamboo')} castShadow>
            <meshStandardMaterial
              map={bamboo}
              roughness={0.82}
              metalness={0}
              side={THREE.DoubleSide}
            />
          </mesh>
        )}
        {rig.get('wood') && (
          <mesh geometry={rig.get('wood')} castShadow>
            <meshStandardMaterial map={wood} roughness={0.8} metalness={0} />
          </mesh>
        )}
        {rig.get('rope') && (
          <mesh geometry={rig.get('rope')}>
            <meshStandardMaterial color="#6b5a38" roughness={1} metalness={0} />
          </mesh>
        )}
        {rig.get('darkWater') && (
          <mesh geometry={rig.get('darkWater')}>
            <meshStandardMaterial color="#2f5f66" roughness={0.1} metalness={0.4} />
          </mesh>
        )}
        {rig.get('iron') && (
          <mesh geometry={rig.get('iron')}>
            <meshStandardMaterial color="#6b5a34" roughness={0.85} metalness={0.12} />
          </mesh>
        )}
      </group>
    </group>
  )
}
