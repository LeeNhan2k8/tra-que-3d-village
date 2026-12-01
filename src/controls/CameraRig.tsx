import { useEffect, useRef } from 'react'
import * as THREE from 'three'
import { useFrame, useThree } from '@react-three/fiber'
import { HOTSPOTS } from '../data/hotspots'
import { clampToVillage, groundHeightAt } from '../scene/layout'
import { pointerState, readMoveAxis } from './input'
import { useVillage } from '../store'

const EYE = 1.62
const FLY_TIME = 2.3
const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Một rig camera phục vụ cả hai chế độ, nên không bao giờ có hai bộ
 * điều khiển tranh nhau quyền ghi vào camera.
 *
 * - Tham quan theo điểm: bay mượt tới điểm, tới rồi thì kéo để xoay quanh.
 * - Tự do khám phá: WASD / mũi tên / cần lái ảo, kéo để ngắm, bị chặn
 *   trong ranh giới làng và không lội xuống đầm.
 */
export function CameraRig() {
  const mode = useVillage((s) => s.mode)
  const hotspot = useVillage((s) => s.hotspot)
  const { camera, gl } = useThree()

  const fly = useRef({
    active: false,
    /** -1 nghĩa là bắt đầu đếm ở frame kế tiếp. */
    startedAt: -1,
    fromPos: new THREE.Vector3(),
    toPos: new THREE.Vector3(),
    fromTarget: new THREE.Vector3(),
    toTarget: new THREE.Vector3(),
  })

  const orbit = useRef({
    target: new THREE.Vector3(),
    azimuth: 0,
    polar: 1.2,
    radius: 14,
  })

  const roam = useRef({
    pos: new THREE.Vector3(0, EYE, 44),
    yaw: Math.PI,
    pitch: -0.06,
    smoothY: EYE,
  })

  const look = useRef({ dx: 0, dy: 0, zoom: 0 })

  /* ---------------- chuột / cảm ứng: kéo để ngắm, cuộn để zoom ---------------- */
  useEffect(() => {
    const el = gl.domElement
    const active = new Map<number, { x: number; y: number }>()
    let pinch = -1

    const onDown = (e: PointerEvent) => {
      active.set(e.pointerId, { x: e.clientX, y: e.clientY })
      pointerState.down = true
      pointerState.moved = 0
      if (active.size === 2) {
        const [a, b] = [...active.values()]
        pinch = Math.hypot(a.x - b.x, a.y - b.y)
      }
      el.setPointerCapture?.(e.pointerId)
    }

    const onMove = (e: PointerEvent) => {
      const prev = active.get(e.pointerId)
      if (!prev) return
      const dx = e.clientX - prev.x
      const dy = e.clientY - prev.y
      active.set(e.pointerId, { x: e.clientX, y: e.clientY })
      pointerState.moved += Math.hypot(dx, dy)

      if (active.size === 2) {
        // Hai ngón: chụm lại để lùi ra, xoè ra để tiến vào
        const [a, b] = [...active.values()]
        const d = Math.hypot(a.x - b.x, a.y - b.y)
        if (pinch > 0) look.current.zoom -= (d - pinch) * 0.05
        pinch = d
        return
      }
      look.current.dx += dx
      look.current.dy += dy
    }

    const onUp = (e: PointerEvent) => {
      active.delete(e.pointerId)
      if (active.size < 2) pinch = -1
      if (active.size === 0) pointerState.down = false
    }

    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      look.current.zoom += e.deltaY * 0.012
    }

    el.addEventListener('pointerdown', onDown)
    el.addEventListener('pointermove', onMove)
    el.addEventListener('pointerup', onUp)
    el.addEventListener('pointercancel', onUp)
    el.addEventListener('pointerleave', onUp)
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      el.removeEventListener('pointerdown', onDown)
      el.removeEventListener('pointermove', onMove)
      el.removeEventListener('pointerup', onUp)
      el.removeEventListener('pointercancel', onUp)
      el.removeEventListener('pointerleave', onUp)
      el.removeEventListener('wheel', onWheel)
    }
  }, [gl])

  /* ---------------- đổi điểm tham quan thì bay tới ---------------- */
  useEffect(() => {
    if (mode !== 'tour') return
    const spot = HOTSPOTS[hotspot]
    if (!spot) return
    const f = fly.current
    f.fromPos.copy(camera.position)
    // Điểm đang ngắm: suy ra từ hướng camera hiện tại
    f.fromTarget
      .copy(camera.position)
      .add(camera.getWorldDirection(new THREE.Vector3()).multiplyScalar(orbit.current.radius))
    f.toPos.set(...spot.camera)
    f.toTarget.set(...spot.target)
    f.startedAt = -1
    f.active = true
  }, [mode, hotspot, camera])

  /* ---------------- vào chế độ tự do thì kế thừa vị trí đang đứng ---------------- */
  useEffect(() => {
    if (mode !== 'roam') return
    const r = roam.current
    const [cx, cz] = clampToVillage(camera.position.x, camera.position.z)
    r.pos.set(cx, Math.max(EYE, camera.position.y), cz)
    const dir = camera.getWorldDirection(new THREE.Vector3())
    r.yaw = Math.atan2(-dir.x, -dir.z)
    r.pitch = Math.asin(THREE.MathUtils.clamp(dir.y, -1, 1))
    r.smoothY = r.pos.y
    look.current.dx = 0
    look.current.dy = 0
    look.current.zoom = 0
  }, [mode, camera])

  useFrame((state, rawDelta) => {
    // Chặn bước nhảy khổng lồ khi tab vừa được bật lại, nhưng vẫn đủ rộng
    // để máy yếu không bị đi chậm như rùa.
    const delta = Math.min(rawDelta, 0.1)
    const L = look.current

    if (mode === 'tour') {
      const f = fly.current
      const o = orbit.current

      if (f.active) {
        // Tiến độ tính theo đồng hồ chứ không cộng dồn delta: chuyến bay
        // luôn đúng 2,3 giây dù máy chạy 120 fps hay 8 fps.
        if (f.startedAt < 0) f.startedAt = state.clock.elapsedTime
        const t = Math.min(1, (state.clock.elapsedTime - f.startedAt) / FLY_TIME)
        const k = easeInOut(t)
        camera.position.lerpVectors(f.fromPos, f.toPos, k)
        const at = new THREE.Vector3().lerpVectors(f.fromTarget, f.toTarget, k)
        camera.lookAt(at)
        if (t >= 1) {
          f.active = false
          // Khoá quỹ đạo xoay quanh đúng điểm vừa bay tới
          o.target.copy(f.toTarget)
          const offset = new THREE.Vector3().subVectors(camera.position, o.target)
          o.radius = offset.length()
          o.azimuth = Math.atan2(offset.x, offset.z)
          o.polar = Math.acos(THREE.MathUtils.clamp(offset.y / o.radius, -1, 1))
        }
        L.dx = 0
        L.dy = 0
        L.zoom = 0
        return
      }

      o.azimuth -= L.dx * 0.005
      o.polar = THREE.MathUtils.clamp(o.polar - L.dy * 0.004, 0.22, 1.46)
      o.radius = THREE.MathUtils.clamp(o.radius + L.zoom, 4.5, 46)
      L.dx = 0
      L.dy = 0
      L.zoom = 0

      const sinP = Math.sin(o.polar)
      camera.position.set(
        o.target.x + o.radius * sinP * Math.sin(o.azimuth),
        o.target.y + o.radius * Math.cos(o.polar),
        o.target.z + o.radius * sinP * Math.cos(o.azimuth),
      )
      // Không cho camera chui xuống dưới mặt đất
      camera.position.y = Math.max(camera.position.y, 0.9)
      camera.lookAt(o.target)
      return
    }

    /* ----------------------------- tự do khám phá ----------------------------- */
    const r = roam.current
    r.yaw -= L.dx * 0.0042
    r.pitch = THREE.MathUtils.clamp(r.pitch - L.dy * 0.0038, -1.1, 0.78)
    L.dx = 0
    L.dy = 0
    L.zoom = 0

    const { forward, strafe, boost } = readMoveAxis()
    if (forward !== 0 || strafe !== 0) {
      const speed = (boost ? 9.5 : 4.3) * delta
      // Đi theo hướng đang nhìn, nhưng chỉ trên mặt phẳng ngang
      const fx = -Math.sin(r.yaw)
      const fz = -Math.cos(r.yaw)
      const nx = r.pos.x + (fx * forward - fz * strafe) * speed
      const nz = r.pos.z + (fz * forward + fx * strafe) * speed
      const [cx, cz] = clampToVillage(nx, nz)
      r.pos.x = cx
      r.pos.z = cz
    }

    // Bước lên luống thì camera nhô cao theo, có giảm xóc
    const groundY = groundHeightAt(r.pos.x, r.pos.z) + EYE
    r.smoothY += (groundY - r.smoothY) * (1 - Math.pow(0.002, delta))
    camera.position.set(r.pos.x, r.smoothY, r.pos.z)
    camera.quaternion.setFromEuler(new THREE.Euler(r.pitch, r.yaw, 0, 'YXZ'))
  })

  return null
}
