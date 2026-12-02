import { UI, t } from '../i18n'
import { useVillage } from '../store'

function tone(fps: number): string {
  if (fps >= 55) return 'text-leaf-300'
  if (fps >= 35) return 'text-hoian'
  return 'text-red-400'
}

/** Bảng hiệu năng: FPS, số lệnh vẽ và số tam giác của frame vừa rồi. */
export function PerfHUD() {
  const on = useVillage((s) => s.perfOn)
  const fps = useVillage((s) => s.fps)
  const calls = useVillage((s) => s.drawCalls)
  const tris = useVillage((s) => s.triangles)
  const quality = useVillage((s) => s.quality)
  const lang = useVillage((s) => s.lang)

  if (!on) return null

  return (
    <div
      className="panel pointer-events-none fixed right-3 rounded-xl px-3 py-2 font-mono text-[11px] leading-tight tracking-tight text-leaf-50"
      style={{ top: 'calc(env(safe-area-inset-top, 0px) + 4.5rem)' }}
      role="status"
      aria-live="off"
    >
      <div className="mb-1 text-[9px] font-semibold tracking-[0.12em] text-leaf-300/70 uppercase">
        {t(UI.perfTitle, lang)}
      </div>
      <dl className="grid grid-cols-[auto_auto] gap-x-2.5 gap-y-0.5 text-white/85">
        <dt className="text-white/50">FPS</dt>
        <dd className={`text-right font-semibold tabular-nums ${tone(fps)}`}>{fps || '—'}</dd>

        <dt className="text-white/50">{t(UI.perfCalls, lang)}</dt>
        <dd className="text-right tabular-nums">{calls || '—'}</dd>

        <dt className="text-white/50">{t(UI.perfTris, lang)}</dt>
        <dd className="text-right tabular-nums">
          {tris ? `${(tris / 1000).toFixed(0)}k` : '—'}
        </dd>

        <dt className="text-white/50">{t(UI.perfQuality, lang)}</dt>
        <dd className="text-right">
          {t(quality === 'high' ? UI.qualityHigh : UI.qualityLow, lang)}
        </dd>
      </dl>
    </div>
  )
}
