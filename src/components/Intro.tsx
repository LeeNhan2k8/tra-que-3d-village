import { ambience } from '../audio/ambience'
import { setState, useVillage } from '../store'

/**
 * Màn mở đầu. Nó cũng là cái cớ hợp lý để lấy một cử chỉ của người dùng —
 * Web Audio chỉ được phép khởi động từ trong một cử chỉ như vậy.
 */
export function Intro() {
  const started = useVillage((s) => s.started)
  if (started) return null

  const enter = (withSound: boolean) => {
    setState({ started: true, audioOn: withSound })
    if (withSound) void ambience.start()
  }

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-leaf-900/72 px-4 backdrop-blur-md">
      <div className="panel w-full max-w-[30rem] rounded-2xl p-6 text-center text-leaf-50 sm:p-8">
        <p className="text-[0.64rem] font-semibold tracking-[0.2em] text-leaf-300 uppercase">
          Tour ảo 3D
        </p>
        <h1 className="font-display mt-2 text-3xl leading-[1.08] font-bold text-balance text-white sm:text-4xl">
          Làng Rau Trà Quế
        </h1>
        <p className="mt-1.5 text-[0.72rem] tracking-[0.1em] text-white/45 uppercase">
          Hội An · Quảng Nam
        </p>

        <p className="mt-5 text-[0.84rem] leading-relaxed text-white/70">
          Hơn ba trăm năm một nghề: luống cát pha đánh bằng tay, rong vớt từ sông Đế Võng bón
          thay phân, và nước gánh bằng đôi thùng tre. Mời bạn vào xem.
        </p>

        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => enter(true)}
            className="tap-safe rounded-xl bg-leaf-500 px-5 py-3 text-[0.9rem] font-bold text-leaf-900 shadow-lg transition hover:brightness-110 active:scale-[0.985]"
          >
            Bắt đầu tham quan
          </button>
          <button
            type="button"
            onClick={() => enter(false)}
            className="tap-safe rounded-xl px-5 py-2.5 text-[0.78rem] font-medium text-white/55 transition hover:text-white/85"
          >
            Vào mà không cần tiếng nền
          </button>
        </div>

        <p className="mt-5 border-t border-white/[0.08] pt-4 text-[0.64rem] leading-relaxed text-white/35">
          Mô hình, vật liệu và âm thanh đều được dựng bằng code ngay trên máy bạn. Dùng được
          trên cả điện thoại và máy tính.
        </p>
      </div>
    </div>
  )
}
