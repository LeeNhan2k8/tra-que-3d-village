import { HERBS } from '../textures/leaves'
import { setState, useVillage } from '../store'
import { CloseIcon } from './icons'

const DESKTOP = [
  ['W A S D hoặc ◀ ▲ ▼ ▶', 'Đi lại trong làng'],
  ['Giữ Shift', 'Đi nhanh hơn'],
  ['Kéo chuột', 'Quay hướng nhìn'],
  ['Lăn chuột', 'Tiến gần / lùi xa (chế độ tham quan)'],
  ['Bấm vào luống rau', 'Gánh nước tới tưới'],
  ['1 … 8', 'Nhảy tới điểm tham quan'],
  ['F', 'Bật / tắt bảng hiệu năng'],
  ['M', 'Bật / tắt tiếng nền'],
  ['L', 'Đổi sáng sớm / hoàng hôn'],
]

const MOBILE = [
  ['Cần lái góc dưới bên trái', 'Đi lại trong làng'],
  ['Quét một ngón', 'Quay hướng nhìn'],
  ['Chụm hai ngón', 'Tiến gần / lùi xa'],
  ['Chạm vào luống rau', 'Gánh nước tới tưới'],
]

export function HelpPanel() {
  const open = useVillage((s) => s.helpOpen)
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
              Cách khám phá làng
            </h2>
            <p className="mt-0.5 text-xs text-white/55">
              Dùng được cả trên máy tính và điện thoại.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setState({ helpOpen: false })}
            aria-label="Đóng hướng dẫn"
            className="tap-safe grid place-items-center rounded-lg text-white/50 transition hover:text-white"
          >
            <CloseIcon />
          </button>
        </div>

        <section className="mb-4">
          <h3 className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-leaf-300 uppercase">
            Máy tính
          </h3>
          <dl className="space-y-1.5">
            {DESKTOP.map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-3 text-[0.8rem]">
                <dt className="w-[11.5rem] shrink-0 font-mono text-[0.72rem] text-leaf-300/90">
                  {k}
                </dt>
                <dd className="text-white/70">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="mb-4 border-t border-white/[0.08] pt-4">
          <h3 className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-leaf-300 uppercase">
            Điện thoại / máy tính bảng
          </h3>
          <dl className="space-y-1.5">
            {MOBILE.map(([k, v]) => (
              <div key={k} className="flex items-baseline gap-3 text-[0.8rem]">
                <dt className="w-[11.5rem] shrink-0 text-[0.72rem] text-leaf-300/90">{k}</dt>
                <dd className="text-white/70">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="border-t border-white/[0.08] pt-4">
          <h3 className="mb-2 text-[10px] font-semibold tracking-[0.14em] text-leaf-300 uppercase">
            Bốn giống rau trên luống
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
                    {h.name}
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
          Toàn bộ mô hình, vật liệu và tiếng nền trong trang này được sinh ra bằng code ngay
          lúc chạy — không tải tệp 3D, ảnh hay âm thanh nào từ bên ngoài.
        </p>
      </div>
    </div>
  )
}
