/**
 * Trạng thái nhập liệu dùng chung, nằm ngoài React để useFrame đọc được
 * mà không gây re-render. Bàn phím cho máy tính, cần lái ảo cho điện thoại.
 */

export const keys = new Set<string>()

/** Cần lái ảo trên điện thoại: x phải/trái, y trước/sau, mỗi trục trong [-1, 1]. */
export const pad = { x: 0, y: 0 }

/**
 * Phân biệt một cú bấm với một cú kéo. Kéo để quay camera thì không nên
 * kích hoạt tưới rau, nên mọi handler click đều soi `moved` trước.
 */
export const pointerState = { down: false, moved: 0 }

const FORWARD = ['w', 'arrowup', 'z']
const BACK = ['s', 'arrowdown']
const LEFT = ['a', 'arrowleft', 'q']
const RIGHT = ['d', 'arrowright']

export interface MoveAxis {
  forward: number
  strafe: number
  boost: boolean
}

export function readMoveAxis(): MoveAxis {
  let forward = 0
  let strafe = 0
  if (FORWARD.some((k) => keys.has(k))) forward += 1
  if (BACK.some((k) => keys.has(k))) forward -= 1
  if (LEFT.some((k) => keys.has(k))) strafe -= 1
  if (RIGHT.some((k) => keys.has(k))) strafe += 1

  // Cần lái ảo cộng dồn với bàn phím, để cắm chuột vào điện thoại vẫn chạy
  forward += pad.y
  strafe += pad.x

  const len = Math.hypot(forward, strafe)
  if (len > 1) {
    forward /= len
    strafe /= len
  }
  return { forward, strafe, boost: keys.has('shift') }
}

/** Gắn listener bàn phím; trả về hàm dọn dẹp. */
export function attachKeyboard(): () => void {
  const down = (e: KeyboardEvent) => {
    const k = e.key.toLowerCase()
    keys.add(k)
    // Chặn trang cuộn khi dùng mũi tên hoặc dấu cách để di chuyển
    if (k.startsWith('arrow') || k === ' ') e.preventDefault()
  }
  const up = (e: KeyboardEvent) => keys.delete(e.key.toLowerCase())
  const blur = () => keys.clear()

  window.addEventListener('keydown', down, { passive: false })
  window.addEventListener('keyup', up)
  window.addEventListener('blur', blur)
  return () => {
    window.removeEventListener('keydown', down)
    window.removeEventListener('keyup', up)
    window.removeEventListener('blur', blur)
    keys.clear()
  }
}
