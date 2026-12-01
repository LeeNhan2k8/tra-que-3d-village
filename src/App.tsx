import { useEffect, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import * as THREE from 'three'
import { Village } from './scene/Village'
import { UI } from './components/UI'
import { Intro } from './components/Intro'
import { HotspotCard } from './components/HotspotCard'
import { HelpPanel } from './components/HelpPanel'
import { PerfHUD } from './components/PerfHUD'
import { Joystick } from './components/Joystick'
import { attachKeyboard } from './controls/input'
import { ambience } from './audio/ambience'
import { useVillage } from './store'

export default function App() {
  const mode = useVillage((s) => s.mode)
  const started = useVillage((s) => s.started)

  // Cần lái ảo chỉ hiện trên thiết bị cảm ứng; có bàn phím thì dùng WASD
  const [coarse] = useState(
    () => window.matchMedia?.('(pointer: coarse)').matches ?? false,
  )

  useEffect(attachKeyboard, [])
  useEffect(() => () => ambience.dispose(), [])

  return (
    <div className="relative h-full w-full">
      <Canvas
        // Chốt pixel ratio ở 2: màn hình 3x không làm tụt frame rate
        dpr={[1, 2]}
        shadows
        camera={{ fov: 58, near: 0.1, far: 460, position: [0, 4.6, 50] }}
        gl={{
          antialias: true,
          powerPreference: 'high-performance',
          alpha: false,
          stencil: false,
        }}
        onCreated={({ gl }) => {
          gl.setClearColor(new THREE.Color('#d2e0e2'))
        }}
      >
        <Village />
      </Canvas>

      <UI />
      <HotspotCard />
      <PerfHUD />
      <HelpPanel />
      {started && mode === 'roam' && coarse && <Joystick />}
      <Intro />
    </div>
  )
}
