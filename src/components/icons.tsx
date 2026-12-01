/** Icon vẽ bằng SVG nội tuyến — không thêm thư viện, không tải font icon. */

const base = {
  width: 18,
  height: 18,
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
  'aria-hidden': true,
}

export const SunIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" />
  </svg>
)

export const DuskIcon = () => (
  <svg {...base}>
    <path d="M3 18h18" />
    <path d="M6.5 18a5.5 5.5 0 0 1 11 0" />
    <path d="M12 4v2M4.6 7.6l1.4 1.4M19.4 7.6 18 9" />
  </svg>
)

export const SoundOnIcon = () => (
  <svg {...base}>
    <path d="M4 9.5h3L11 6v12l-4-3.5H4z" />
    <path d="M15.5 9a4 4 0 0 1 0 6" />
    <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
  </svg>
)

export const SoundOffIcon = () => (
  <svg {...base}>
    <path d="M4 9.5h3L11 6v12l-4-3.5H4z" />
    <path d="m16 9.5 5 5M21 9.5l-5 5" />
  </svg>
)

export const GaugeIcon = () => (
  <svg {...base}>
    <path d="M4 18a8 8 0 1 1 16 0" />
    <path d="m12 14 4-4" />
    <circle cx="12" cy="14" r="1.4" />
  </svg>
)

export const HelpIcon = () => (
  <svg {...base}>
    <circle cx="12" cy="12" r="9" />
    <path d="M9.4 9.2a2.7 2.7 0 1 1 3.6 2.6c-.6.3-1 .8-1 1.5v.4" />
    <path d="M12 17.1h.01" />
  </svg>
)

export const RouteIcon = () => (
  <svg {...base}>
    <circle cx="6" cy="6" r="2.4" />
    <circle cx="18" cy="18" r="2.4" />
    <path d="M8.4 6h4.6a3 3 0 0 1 0 6H11a3 3 0 0 0 0 6h4.6" />
  </svg>
)

export const WalkIcon = () => (
  <svg {...base}>
    <circle cx="12.5" cy="4.3" r="1.9" />
    <path d="M11 8.2 9 13l2.6 1.4.9 6.4" />
    <path d="m11.6 14.4-2.3 6.4M13.4 8.6l3 2.2 2.3-.6" />
  </svg>
)

export const CloseIcon = () => (
  <svg {...base}>
    <path d="m6 6 12 12M18 6 6 18" />
  </svg>
)
