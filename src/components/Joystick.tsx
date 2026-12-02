import { useCallback, useEffect, useRef, useState } from 'react'
import { pad } from '../controls/input'
import { UI, t } from '../i18n'
import { useVillage } from '../store'

const RADIUS = 52

/**
 * Cần lái ảo cho điện thoại. Nửa màn hình còn lại vẫn kéo để ngắm được,
 * nên một ngón lái, một ngón nhìn — cùng lúc.
 */
export function Joystick() {
  const base = useRef<HTMLDivElement>(null)
  const lang = useVillage((s) => s.lang)
  const [knob, setKnob] = useState({ x: 0, y: 0 })
  const active = useRef<number | null>(null)

  const reset = useCallback(() => {
    active.current = null
    pad.x = 0
    pad.y = 0
    setKnob({ x: 0, y: 0 })
  }, [])

  // Nếu component bị tháo giữa lúc đang đẩy cần thì phải nhả ra, kẻo
  // camera chạy mãi một hướng.
  useEffect(() => reset, [reset])

  const apply = useCallback((clientX: number, clientY: number) => {
    const el = base.current
    if (!el) return
    const r = el.getBoundingClientRect()
    let dx = clientX - (r.left + r.width / 2)
    let dy = clientY - (r.top + r.height / 2)
    const len = Math.hypot(dx, dy)
    if (len > RADIUS) {
      dx = (dx / len) * RADIUS
      dy = (dy / len) * RADIUS
    }
    setKnob({ x: dx, y: dy })
    pad.x = dx / RADIUS
    pad.y = -dy / RADIUS
  }, [])

  return (
    <div
      ref={base}
      role="application"
      aria-label={t(UI.joystick, lang)}
      onPointerDown={(e) => {
        e.preventDefault()
        e.stopPropagation()
        active.current = e.pointerId
        e.currentTarget.setPointerCapture(e.pointerId)
        apply(e.clientX, e.clientY)
      }}
      onPointerMove={(e) => {
        if (active.current !== e.pointerId) return
        e.stopPropagation()
        apply(e.clientX, e.clientY)
      }}
      onPointerUp={reset}
      onPointerCancel={reset}
      onLostPointerCapture={reset}
      className="panel fixed z-20 grid h-[8.6rem] w-[8.6rem] touch-none place-items-center rounded-full select-none"
      style={{
        left: 'calc(env(safe-area-inset-left, 0px) + 1rem)',
        bottom: 'calc(env(safe-area-inset-bottom, 0px) + 1rem)',
      }}
    >
      {/* Bốn mũi chỉ hướng cho người dùng biết đây là cần lái */}
      <span className="pointer-events-none absolute inset-0 rounded-full ring-1 ring-leaf-300/15" />
      {(
        [
          ['top-2 left-1/2 -translate-x-1/2', '▲'],
          ['bottom-2 left-1/2 -translate-x-1/2', '▼'],
          ['left-2 top-1/2 -translate-y-1/2', '◀'],
          ['right-2 top-1/2 -translate-y-1/2', '▶'],
        ] as const
      ).map(([cls, glyph]) => (
        <span
          key={glyph}
          aria-hidden="true"
          className={`pointer-events-none absolute text-[9px] text-leaf-300/35 ${cls}`}
        >
          {glyph}
        </span>
      ))}
      <span
        aria-hidden="true"
        className="pointer-events-none h-14 w-14 rounded-full border border-leaf-300/35 bg-leaf-700/70 shadow-lg transition-transform duration-75"
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
      />
    </div>
  )
}
