import { useCallback, useEffect } from 'react'
import { HOTSPOTS } from '../data/hotspots'
import { PRESETS } from '../scene/atmosphere'
import { ambience } from '../audio/ambience'
import { LANGS, UI as S, t, type L } from '../i18n'
import { setState, useVillage, getState, type CameraMode } from '../store'
import {
  DuskIcon,
  GaugeIcon,
  HelpIcon,
  RouteIcon,
  SoundOffIcon,
  SoundOnIcon,
  SunIcon,
  WalkIcon,
} from './icons'

function IconButton({
  label,
  active,
  onClick,
  children,
}: {
  label: string
  active?: boolean
  onClick: () => void
  children: React.ReactNode
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      aria-pressed={active}
      className={`panel tap-safe grid place-items-center rounded-xl transition hover:brightness-130 ${
        active ? 'text-leaf-300' : 'text-white/60'
      }`}
    >
      {children}
    </button>
  )
}

const MODES: Array<{ id: CameraMode; label: L; icon: React.ReactNode }> = [
  { id: 'tour', label: S.modeTour, icon: <RouteIcon /> },
  { id: 'roam', label: S.modeRoam, icon: <WalkIcon /> },
]

export function UI() {
  const mode = useVillage((s) => s.mode)
  const timeOfDay = useVillage((s) => s.timeOfDay)
  const hotspot = useVillage((s) => s.hotspot)
  const audioOn = useVillage((s) => s.audioOn)
  const perfOn = useVillage((s) => s.perfOn)
  const lang = useVillage((s) => s.lang)

  const toggleAudio = useCallback(() => {
    const next = !getState().audioOn
    setState({ audioOn: next })
    // start() phải nằm trong cử chỉ của người dùng, nếu không trình duyệt chặn
    if (next) void ambience.start()
    else void ambience.stop()
  }, [])

  const toggleTime = useCallback(() => {
    setState({ timeOfDay: getState().timeOfDay === 'morning' ? 'sunset' : 'morning' })
  }, [])

  const goTo = useCallback((index: number) => {
    setState({ mode: 'tour', hotspot: index, cardOpen: true })
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k >= '1' && k <= '9') {
        const i = Number(k) - 1
        if (i < HOTSPOTS.length) goTo(i)
      } else if (k === 'f') setState({ perfOn: !getState().perfOn })
      else if (k === 'm') toggleAudio()
      else if (k === 'l') toggleTime()
      else if (k === 'h' || k === '?') setState({ helpOpen: !getState().helpOpen })
      else if (k === 'escape') setState({ helpOpen: false })
      else if (k === 'tab') {
        e.preventDefault()
        setState({ mode: getState().mode === 'tour' ? 'roam' : 'tour' })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [goTo, toggleAudio, toggleTime])

  const preset = PRESETS[timeOfDay]

  return (
    <>
      {/* ------------------------------ thanh trên ------------------------------ */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-30 flex items-start justify-between gap-2 px-3"
        style={{ paddingTop: 'calc(env(safe-area-inset-top, 0px) + 0.75rem)' }}
      >
        <div className="pointer-events-auto flex min-w-0 flex-col gap-2">
          <div className="panel rounded-xl px-2.5 py-2">
            <h1 className="font-display text-[0.88rem] leading-tight font-bold tracking-tight whitespace-nowrap text-white sm:text-[0.92rem]">
              {/* Màn hẹp dùng tên ngắn, nếu không tên đầy đủ chiếm hết chỗ
                  và bị nhóm nút bên phải đè lên */}
              <span className="sm:hidden">{t(S.villageNameShort, lang)}</span>
              <span className="hidden sm:inline">{t(S.villageName, lang)}</span>
            </h1>
            <p className="text-[0.58rem] tracking-[0.08em] whitespace-nowrap text-leaf-300/75 uppercase sm:text-[0.62rem]">
              {t(S.subtitle, lang)}
              <span className="hidden sm:inline">{t(S.subtitleTail, lang)}</span>
            </p>
          </div>

          {/* Chuyển chế độ camera */}
          <div className="panel flex gap-0.5 rounded-xl p-1" role="group" aria-label={t(S.modeGroup, lang)}>
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setState({ mode: m.id })}
                aria-pressed={mode === m.id}
                // Màn hình hẹp chỉ hiện icon, nên nhãn phải nằm ở aria-label
                aria-label={t(m.label, lang)}
                title={t(m.label, lang)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[0.68rem] font-semibold whitespace-nowrap transition ${
                  mode === m.id
                    ? 'bg-leaf-500/30 text-white ring-1 ring-leaf-300/35'
                    : 'text-white/50 hover:text-white/80'
                }`}
              >
                {m.icon}
                <span className="hidden sm:inline">{t(m.label, lang)}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Bốn nút phải nằm gọn một hàng ở bề ngang 393px, nếu xuống dòng
            thì chúng đè lên nhãn giờ bên dưới */}
        <div className="pointer-events-auto flex shrink-0 flex-col items-end gap-2">
          <div className="flex justify-end gap-1.5 sm:gap-2">
          <IconButton
            label={`${t(S.light, lang)}: ${t(preset.caption, lang)}`}
            onClick={toggleTime}
          >
            {timeOfDay === 'morning' ? <SunIcon /> : <DuskIcon />}
          </IconButton>
          <IconButton label={t(S.sound, lang)} active={audioOn} onClick={toggleAudio}>
            {audioOn ? <SoundOnIcon /> : <SoundOffIcon />}
          </IconButton>
          <IconButton
            label={t(S.perf, lang)}
            active={perfOn}
            onClick={() => setState({ perfOn: !perfOn })}
          >
            <GaugeIcon />
          </IconButton>
          <IconButton label={t(S.help, lang)} onClick={() => setState({ helpOpen: true })}>
            <HelpIcon />
          </IconButton>
          </div>

          {/* Hàng thứ hai: nhãn thời điểm và nút chuyển ngôn ngữ */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
            <span className="panel hidden rounded-lg px-2.5 py-1.5 text-[0.62rem] font-medium whitespace-nowrap text-white/65 sm:block">
              {t(preset.caption, lang)}
            </span>
            <div
              className="panel flex items-center gap-0.5 rounded-xl p-1"
              role="group"
              aria-label={t(S.language, lang)}
            >
              {LANGS.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setState({ lang: l.id })}
                  aria-pressed={lang === l.id}
                  // Nội dung nút chỉ là "VI" / "EN", quá cụt với trình đọc
                  // màn hình, nên tên đầy đủ phải nằm ở aria-label
                  aria-label={t(l.full, lang)}
                  title={t(l.full, lang)}
                  className={`rounded-lg px-2 py-1.5 text-[0.68rem] font-bold tracking-wide transition ${
                    lang === l.id
                      ? 'bg-leaf-500/30 text-white ring-1 ring-leaf-300/35'
                      : 'text-white/45 hover:text-white/80'
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* ------------------------------ thanh dưới ------------------------------ */}
      <div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-30 flex flex-col items-center gap-2 px-3"
        style={{ paddingBottom: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)' }}
      >
        {mode === 'tour' ? (
          <nav
            aria-label={t(S.navLabel, lang)}
            className="pointer-events-auto panel flex max-w-full gap-1 overflow-x-auto rounded-2xl p-1.5"
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {HOTSPOTS.map((spot, i) => (
              <button
                key={spot.id}
                type="button"
                onClick={() => goTo(i)}
                aria-current={hotspot === i}
                style={{ scrollSnapAlign: 'center' }}
                className={`flex shrink-0 items-center gap-2 rounded-xl px-3 py-2 text-[0.72rem] font-semibold whitespace-nowrap transition ${
                  hotspot === i
                    ? 'bg-white/10 text-white ring-1 ring-white/20'
                    : 'text-white/50 hover:bg-white/5 hover:text-white/85'
                }`}
              >
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{
                    background: hotspot === i ? spot.accent : 'rgba(255,255,255,0.22)',
                  }}
                  aria-hidden="true"
                />
                <span className="tabular-nums opacity-45">{i + 1}</span>
                {t(spot.short, lang)}
              </button>
            ))}
          </nav>
        ) : (
          <p className="panel pointer-events-none rounded-full px-3.5 py-1.5 text-center text-[0.68rem] text-white/60">
            <span className="hidden sm:inline">{t(S.roamHintDesktop, lang)}</span>
            <span className="sm:hidden">{t(S.roamHintTouch, lang)}</span>
          </p>
        )}
      </div>
    </>
  )
}
