import { HOTSPOTS } from '../data/hotspots'
import { UI, t } from '../i18n'
import { setState, useVillage } from '../store'

/**
 * Thẻ thông tin văn hoá của điểm đang xem. Trên máy tính nó nổi ở mép
 * phải; trên điện thoại nó thành một tấm trượt lên từ đáy màn hình.
 */
export function HotspotCard() {
  const index = useVillage((s) => s.hotspot)
  const open = useVillage((s) => s.cardOpen)
  const mode = useVillage((s) => s.mode)
  const lang = useVillage((s) => s.lang)
  const spot = HOTSPOTS[index]

  if (mode !== 'tour' || !spot) return null

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setState({ cardOpen: true })}
        className="panel tap-safe fixed right-3 bottom-24 z-20 rounded-full px-4 py-2.5 text-xs font-semibold text-leaf-50 transition hover:brightness-125 sm:top-1/2 sm:bottom-auto sm:-translate-y-1/2"
      >
        {t(UI.expandCard, lang)}
      </button>
    )
  }

  return (
    <aside
      className="panel fixed z-20 flex flex-col rounded-2xl text-leaf-50
                 inset-x-2 bottom-20 max-h-[38vh]
                 sm:inset-x-auto sm:right-4 sm:bottom-auto sm:top-1/2 sm:w-[23.5rem] sm:max-h-[72vh] sm:-translate-y-1/2"
      aria-labelledby="hotspot-title"
    >
      <header className="flex items-start gap-3 px-4 pt-3.5 pb-2">
        <span
          className="mt-1 h-9 w-1 shrink-0 rounded-full"
          style={{ background: spot.accent }}
          aria-hidden="true"
        />
        <div className="min-w-0 flex-1">
          <p
            className="text-[10px] font-semibold tracking-[0.14em] uppercase"
            style={{ color: spot.accent }}
          >
            {t(spot.eyebrow, lang)}
          </p>
          <h2
            id="hotspot-title"
            className="font-display text-[1.06rem] leading-snug font-bold text-balance text-white"
          >
            {t(spot.title, lang)}
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setState({ cardOpen: false })}
          aria-label={t(UI.collapseCard, lang)}
          className="tap-safe -mt-1 -mr-1 grid shrink-0 place-items-center rounded-lg text-xl leading-none text-white/45 transition hover:text-white"
        >
          ×
        </button>
      </header>

      <div className="thin-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-4">
        <p className="text-[0.82rem] leading-relaxed text-white/90">{t(spot.lead, lang)}</p>

        <dl className="mt-3 grid grid-cols-2 gap-1.5">
          {spot.facts.map((f) => (
            <div
              key={f.label.vi}
              className="rounded-lg bg-white/[0.045] px-2.5 py-1.5 ring-1 ring-white/[0.07]"
            >
              <dt className="text-[9px] font-medium tracking-[0.1em] text-white/45 uppercase">
                {t(f.label, lang)}
              </dt>
              <dd className="mt-0.5 text-[0.78rem] font-semibold text-white/95">
                {t(f.value, lang)}
              </dd>
            </div>
          ))}
        </dl>

        <div className="mt-3 space-y-2.5 border-t border-white/[0.08] pt-3">
          {spot.body.map((para, i) => (
            <p key={i} className="text-[0.78rem] leading-relaxed text-white/70">
              {t(para, lang)}
            </p>
          ))}
        </div>
      </div>
    </aside>
  )
}
