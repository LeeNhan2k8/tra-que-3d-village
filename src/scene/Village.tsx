import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { createWindUniforms } from '../shaders/windSway'
import { createAtmoState } from './atmosphere'
import { disposeTextures } from '../textures/procedural'
import { disposeLeafTextures } from '../textures/leaves'
import { emitWater, setState, useVillage } from '../store'
import { pointerState } from '../controls/input'
import { CameraRig } from '../controls/CameraRig'
import { HerbBeds } from './HerbBeds'
import { Lagoon } from './Lagoon'
import { Sky } from './Sky'
import { SprayParticles } from './SprayParticles'
import { StaticVillage } from './StaticVillage'
import { Terrain } from './Terrain'
import { Vegetation } from './Vegetation'
import { WateringCans } from './WateringCans'

/** Đo FPS và số lệnh vẽ, chỉ chạy khi người dùng bật bảng hiệu năng. */
function PerfProbe() {
  const gl = useThree((s) => s.gl)
  const acc = useRef({ frames: 0, time: 0 })

  useFrame((_, delta) => {
    const a = acc.current
    a.frames += 1
    a.time += delta
    if (a.time >= 0.4) {
      setState({
        fps: Math.round(a.frames / a.time),
        drawCalls: gl.info.render.calls,
        triangles: gl.info.render.triangles,
      })
      a.frames = 0
      a.time = 0
    }
  })
  return null
}

/** Đồng hồ gió: một uniform duy nhất lay cả ruộng rau, bụi tre và cỏ lác. */
function WindClock({ uTime }: { uTime: { value: number } }) {
  useFrame((_, delta) => {
    uTime.value += delta
  })
  return null
}

export function Village() {
  const quality = useVillage((s) => s.quality)
  const perfOn = useVillage((s) => s.perfOn)
  const clock = useThree((s) => s.clock)

  const wind = useMemo(createWindUniforms, [])
  const atmo = useMemo(createAtmoState, [])

  const handleBedClick = useCallback(
    (e: ThreeEvent<MouseEvent>) => {
      // Kéo để quay camera thì không tính là bấm tưới
      if (pointerState.moved > 9) return
      e.stopPropagation()
      emitWater({ x: e.point.x, z: e.point.z, at: clock.elapsedTime })
    },
    [clock],
  )

  const handleBedOver = useCallback((over: boolean) => {
    document.body.style.cursor = over ? 'pointer' : 'auto'
  }, [])

  // Giải phóng toàn bộ texture sinh tạo khi rời scene
  useEffect(
    () => () => {
      disposeTextures()
      disposeLeafTextures()
      document.body.style.cursor = 'auto'
    },
    [],
  )

  return (
    <>
      <Sky atmo={atmo} quality={quality} />
      <WindClock uTime={wind.uTime} />
      <CameraRig />
      {perfOn && <PerfProbe />}

      <Terrain onBedClick={handleBedClick} onBedOver={handleBedOver} />
      <HerbBeds uniforms={wind} quality={quality} />
      <Vegetation uniforms={wind} quality={quality} />

      <StaticVillage />
      <Lagoon atmo={atmo} uniforms={wind} quality={quality} />
      <WateringCans />
      <SprayParticles wind={wind} />
    </>
  )
}
