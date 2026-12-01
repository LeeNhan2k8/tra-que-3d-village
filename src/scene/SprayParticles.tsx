import { useEffect, useMemo, useRef } from 'react'
import type * as THREE from 'three'
import { useFrame } from '@react-three/fiber'
import { createSprayGeometry, createSprayMaterial, SPRAY_LIFETIME } from '../shaders/spray'
import { setSprayHandler } from './wateringRig'
import type { WindUniforms } from '../shaders/windSway'

/**
 * Chùm nước tưới. Mỗi lượt tưới chỉ đổi ba uniform; quỹ đạo của 900 giọt
 * do vertex shader tính, nên hiệu ứng gần như không tốn CPU.
 * Cùng lúc đó, tâm vạt nước được đẩy vào uniform của cây rau để lá
 * bóng lên rồi khô dần.
 */
export function SprayParticles({ wind }: { wind: WindUniforms }) {
  const points = useRef<THREE.Points>(null)
  const geo = useMemo(createSprayGeometry, [])
  const material = useMemo(createSprayMaterial, [])
  const until = useRef(-1)

  useEffect(() => {
    setSprayHandler((burst) => {
      const u = material.uniforms
      u.uOrigin.value.copy(burst.origin)
      u.uTarget.value.copy(burst.target)
      u.uBurstTime.value = burst.at
      until.current = burst.at + SPRAY_LIFETIME

      // Lá rau quanh điểm tưới chuyển sang ướt bóng
      wind.uWetCenter.value.set(burst.target.x, burst.target.y, burst.target.z)
      wind.uWetTime.value = burst.at
    })
    return () => setSprayHandler(null)
  }, [material, wind])

  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    material.uniforms.uTime.value = t
    // Tắt hẳn hệ hạt khi lượt tưới kết thúc, không vẽ 900 điểm vô ích
    const alive = until.current > 0 && t <= until.current
    if (points.current && points.current.visible !== alive) {
      points.current.visible = alive
    }
  })

  useEffect(
    () => () => {
      geo.dispose()
      material.dispose()
    },
    [geo, material],
  )

  return (
    <points
      ref={points}
      geometry={geo}
      material={material}
      visible={false}
      frustumCulled={false}
      raycast={() => {}}
      name="tia-nuoc"
    />
  )
}
