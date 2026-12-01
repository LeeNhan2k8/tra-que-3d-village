/**
 * Tiếng nền của làng rau, tổng hợp hoàn toàn bằng Web Audio API:
 * không tải file .mp3 nào. Gồm ba lớp dựng từ cùng một đệm nhiễu hồng:
 *
 *  1. Gió lùa qua tán tre  — lọc thông thấp, biên độ dao động chậm
 *  2. Lá xào xạc           — lọc thông dải vùng cao, bật tắt theo cơn gió
 *  3. Nước đầm vỗ bờ       — lọc thông dải vùng giữa, nhịp chậm hơn gió
 */

const NOISE_SECONDS = 4

export class Ambience {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private nodes: AudioScheduledSourceNode[] = []
  private started = false

  /** Phải gọi từ trong một cử chỉ của người dùng, nếu không trình duyệt chặn. */
  async start(): Promise<void> {
    if (this.started) {
      await this.ctx?.resume()
      return
    }

    type WithWebkit = typeof window & { webkitAudioContext?: typeof AudioContext }
    const Ctor = window.AudioContext ?? (window as WithWebkit).webkitAudioContext
    if (!Ctor) return

    const ctx = new Ctor()
    this.ctx = ctx
    this.started = true

    const master = ctx.createGain()
    master.gain.value = 0
    master.connect(ctx.destination)
    this.master = master

    const noise = this.makeNoiseBuffer(ctx)

    this.buildWind(ctx, master, noise)
    this.buildLeaves(ctx, master, noise)
    this.buildWater(ctx, master, noise)

    await ctx.resume()
    // Lên tiếng dần trong 2 giây, không giật vào tai
    master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2)
  }

  /** Đệm nhiễu hồng: êm hơn nhiễu trắng, gần tiếng gió thật hơn. */
  private makeNoiseBuffer(ctx: AudioContext): AudioBuffer {
    const len = ctx.sampleRate * NOISE_SECONDS
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate)
    const data = buffer.getChannelData(0)

    // Bộ lọc Paul Kellett xấp xỉ phổ -3 dB/octave
    let b0 = 0
    let b1 = 0
    let b2 = 0
    let b3 = 0
    let b4 = 0
    let b5 = 0
    let b6 = 0
    for (let i = 0; i < len; i++) {
      const white = Math.random() * 2 - 1
      b0 = 0.99886 * b0 + white * 0.0555179
      b1 = 0.99332 * b1 + white * 0.0750759
      b2 = 0.969 * b2 + white * 0.153852
      b3 = 0.8665 * b3 + white * 0.3104856
      b4 = 0.55 * b4 + white * 0.5329522
      b5 = -0.7616 * b5 - white * 0.016898
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.11
      b6 = white * 0.115926
    }
    return buffer
  }

  private loopSource(ctx: AudioContext, buffer: AudioBuffer, rate: number): AudioBufferSourceNode {
    const src = ctx.createBufferSource()
    src.buffer = buffer
    src.loop = true
    src.playbackRate.value = rate
    src.start()
    this.nodes.push(src)
    return src
  }

  /** Dao động chậm điều biến một tham số, tạo cảm giác gió đến rồi đi. */
  private lfo(ctx: AudioContext, freq: number, depth: number, target: AudioParam, base: number) {
    const osc = ctx.createOscillator()
    osc.type = 'sine'
    osc.frequency.value = freq
    const gain = ctx.createGain()
    gain.gain.value = depth
    osc.connect(gain).connect(target)
    target.value = base
    osc.start()
    this.nodes.push(osc)
  }

  private buildWind(ctx: AudioContext, out: GainNode, noise: AudioBuffer) {
    const src = this.loopSource(ctx, noise, 0.72)
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.Q.value = 2.4
    const gain = ctx.createGain()

    src.connect(lp).connect(gain).connect(out)
    // Tần số cắt trôi lên xuống → tiếng gió mạnh dần rồi lắng
    this.lfo(ctx, 0.047, 210, lp.frequency, 330)
    this.lfo(ctx, 0.071, 0.2, gain.gain, 0.42)
  }

  private buildLeaves(ctx: AudioContext, out: GainNode, noise: AudioBuffer) {
    const src = this.loopSource(ctx, noise, 1.31)
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 2900
    bp.Q.value = 0.85
    const gain = ctx.createGain()

    src.connect(bp).connect(gain).connect(out)
    // Lá chỉ xào xạc khi có cơn gió, nên biên độ dao động sâu
    this.lfo(ctx, 0.085, 0.14, gain.gain, 0.15)
    this.lfo(ctx, 0.038, 900, bp.frequency, 2900)
  }

  private buildWater(ctx: AudioContext, out: GainNode, noise: AudioBuffer) {
    const src = this.loopSource(ctx, noise, 0.55)
    const bp = ctx.createBiquadFilter()
    bp.type = 'bandpass'
    bp.frequency.value = 760
    bp.Q.value = 1.1
    const lp = ctx.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.value = 1700
    const gain = ctx.createGain()

    src.connect(bp).connect(lp).connect(gain).connect(out)
    // Nhịp sóng vỗ bờ chậm và đều hơn gió
    this.lfo(ctx, 0.129, 0.085, gain.gain, 0.13)
  }

  /** Tắt tiếng mượt rồi dừng, giải phóng toàn bộ node. */
  async stop(): Promise<void> {
    const ctx = this.ctx
    const master = this.master
    if (!ctx || !master) return
    master.gain.cancelScheduledValues(ctx.currentTime)
    master.gain.setValueAtTime(master.gain.value, ctx.currentTime)
    master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6)
    window.setTimeout(() => void ctx.suspend(), 700)
  }

  dispose(): void {
    for (const node of this.nodes) {
      try {
        node.stop()
      } catch {
        // Node đã dừng từ trước thì bỏ qua
      }
    }
    this.nodes = []
    void this.ctx?.close()
    this.ctx = null
    this.master = null
    this.started = false
  }
}

export const ambience = new Ambience()
