import { HERBS } from '../textures/leaves'
import { HELP_DESKTOP, HELP_MOBILE, UI, t } from '../i18n'
import { setState, useVillage } from '../store'
import { CloseIcon } from './icons'

export function HelpPanel() {
  const open = useVillage((s) => s.helpOpen)
  const lang = useVillage((s) => s.lang)
  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-40 grid place-items-center bg-black/55 p-3 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="help-title"
      onClick={() => setState({ helpOpen: false })}
    >
      <div
        className="panel thin-scroll max-h-[88vh] w-full max-w-[34rem] overflow-y-auto rounded-2xl p-5 text-leaf-50"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-start justify-between gap-4">
          <div>
            <h2 id="help-title" className="font-display text-lg font-bold text-white">
              {t(UI.helpTitle, lang)}
            </h2>
            <p className="mt-0.5 text-xs text-white/55">{t(UI.helpSub, lang)}</p>
          </div>
          <button
            type="button"
            onClick={() => setState({ helpOpen: false })}
            aria-label={t(UI.helpClose, lang)}
            className="tap-safe grid place-items-center rounded-lg text-white/50 transition hover:text-white"
          >
            <CloseIcon />
          </button>
        </div>

        <section className="mb-4">
          <h3 className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-leaf-300 uppercase">
            {t(UI.helpDesktop, lang)}
          </h3>
          <dl className="space-y-1.5">
            {HELP_DESKTOP.map(([key, what]) => (
              <div key={key} className="flex items-baseline gap-3 text-[0.8rem]">
                <dt className="w-[11.5rem] shrink-0 font-mono text-[0.72rem] text-leaf-300/90">
                  {key}
                </dt>
                <dd className="text-white/70">{t(what, lang)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mb-4 border-t border-white/[0.08] pt-4">
          <h3 className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-leaf-300 uppercase">
            {t(UI.helpMobile, lang)}
          </h3>
          <dl className="space-y-1.5">
            {HELP_MOBILE.map(([gesture, what]) => (
              <div key={gesture.vi} className="flex items-baseline gap-3 text-[0.8rem]">
                <dt className="w-[11.5rem] shrink-0 text-[0.72rem] text-leaf-300/90">
                  {t(gesture, lang)}
                </dt>
                <dd className="text-white/70">{t(what, lang)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-t border-white/[0.08] pt-4">
          <h3 className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-leaf-300 uppercase">
            {t(UI.helpHerbs, lang)}
          </h3>
          <ul className="grid grid-cols-2 gap-1.5">
            {HERBS.map((h) => (
              <li
                key={h.id}
                className="flex items-center gap-2.5 rounded-lg bg-white/[0.04] px-2.5 py-1.5"
              >
                <span
                  className="h-4 w-4 shrink-0 rounded-sm ring-1 ring-white/20"
                  style={{ background: h.swatch }}
                  aria-hidden="true"
                />
                <span className="min-w-0">
                  <span className="block text-[0.78rem] font-semibold text-white/90">
                    {t(h.name, lang)}
                  </span>
                  <span className="block truncate text-[0.62rem] italic text-white/40">
                    {h.latin}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>

        <p className="mt-4 border-t border-white/[0.08] pt-3 text-[0.68rem] leading-relaxed text-white/40">
          {t(UI.helpFoot, lang)}
        </p>
      </div>
    </div>
  )
}
