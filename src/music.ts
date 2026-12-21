// A small generative ensemble. Every note is scheduled against the audio clock,
// so the chord changes stay in time even while a large model is rendering.
const pick = <T>(pool: T[]) => pool[Math.floor(Math.random() * pool.length)]
const hz = (midi: number) => 440 * 2 ** ((midi - 69) / 12)
const chords = [
  [0, 4, 7, 11, 14],
  [2, 5, 9, 12, 16],
  [4, 7, 11, 14],
  [5, 9, 12, 16, 19],
  [7, 11, 14, 16, 21],
  [9, 12, 16, 19, 23],
]
const changes = [
  [3, 2, 5, 1],
  [0, 5, 1, 4],
  [5, 2, 3, 0],
  [1, 4, 0, 0],
  [3, 4, 2, 5],
]

export class Soundtrack {
  private context?: AudioContext
  private master?: GainNode
  private timer = 0
  private volume = 0.4
  setVolume(percent: number) {
    this.volume = percent / 100
    if (this.context) this.master?.gain.setTargetAtTime(this.volume, this.context.currentTime, 0.08)
  }
  stop() {
    clearInterval(this.timer)
    const ctx = this.context
    if (!ctx) return
    this.master?.gain.setTargetAtTime(0, ctx.currentTime, 0.065)
    window.setTimeout(() => void ctx.close(), 550)
    this.context = undefined
    this.master = undefined
  }
  async play() {
    this.stop()
    const ctx = (this.context = new AudioContext())
    await ctx.resume()
    if (ctx !== this.context) return
    const master = (this.master = ctx.createGain())
    master.gain.value = 0
    master.gain.setTargetAtTime(this.volume, ctx.currentTime, 0.65)
    const limit = ctx.createDynamicsCompressor()
    limit.threshold.value = -16
    limit.ratio.value = 3
    limit.connect(master).connect(ctx.destination)

    const root = pick([46, 48, 50, 51, 53])
    const beat = 60 / (66 + Math.random() * 10)
    const tone = ctx.createBiquadFilter()
    tone.frequency.value = 1450 + Math.random() * 800
    tone.Q.value = 0.3
    tone.connect(limit)
    // Tape-like echoes and a diffuse stereo reverb tail.
    const echo = ctx.createDelay(2),
      feedback = ctx.createGain()
    echo.delayTime.value = beat * 0.75
    feedback.gain.value = 0.24
    tone.connect(echo).connect(feedback).connect(echo)
    feedback.connect(limit)
    const impulse = ctx.createBuffer(2, ctx.sampleRate * 3, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const data = impulse.getChannelData(ch)
      for (let j = 0; j < data.length; j++) data[j] = (Math.random() * 2 - 1) * (1 - j / data.length) ** 3
    }
    const room = ctx.createConvolver(),
      wet = ctx.createGain()
    room.buffer = impulse
    wet.gain.value = 0.46
    tone.connect(room).connect(wet).connect(limit)
    const noise = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.32), ctx.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
    function note(
      time: number,
      midi: number,
      duration: number,
      gain: number,
      attack: number,
      pan = 0,
      warm = false,
    ) {
      const osc = ctx.createOscillator(),
        env = ctx.createGain(),
        space = ctx.createStereoPanner()
      space.pan.value = pan
      osc.type = warm ? 'triangle' : 'sine'
      osc.frequency.value = hz(midi)
      const drift = (Math.random() - 0.5) * 9
      osc.detune.setValueAtTime(drift, time)
      osc.detune.linearRampToValueAtTime(-drift, time + duration)
      env.gain.setValueAtTime(0, time)
      env.gain.linearRampToValueAtTime(gain, time + attack)
      env.gain.exponentialRampToValueAtTime(0.00005, time + duration)
      osc.connect(env).connect(space).connect(tone)
      osc.start(time)
      osc.stop(time + duration)
    }
    function brush(time: number, snare: boolean) {
      const source = ctx.createBufferSource(),
        filter = ctx.createBiquadFilter(),
        env = ctx.createGain()
      source.buffer = noise
      filter.type = 'bandpass'
      filter.frequency.value = snare ? 1550 : 6100
      env.gain.setValueAtTime(0, time)
      env.gain.linearRampToValueAtTime(snare ? 0.046 : 0.02, time + 0.008)
      env.gain.exponentialRampToValueAtTime(0.0001, time + (snare ? 0.29 : 0.12))
      source.connect(filter).connect(env).connect(limit)
      source.start(time)
    }
    let sequence = pick(changes),
      bar = 0,
      at = ctx.currentTime + 0.06
    let motif = [0, 2, 3]
    function schedule() {
      if (at < ctx.currentTime) at = ctx.currentTime + 0.05
      while (at < ctx.currentTime + 5) {
        if (bar % 8 === 0) sequence = pick(changes.filter((s) => s !== sequence))
        if (bar % 4 === 0)
          motif = pick([
            [2, 3, 1],
            [3, 2, 0],
            [1, 3, 2],
            [0, 2, 3],
            [2, 1, 0],
          ])
        const chord = chords[sequence[bar % 4]]
        const length = beat * 4
        chord.forEach((interval, i) => {
          const key = root + interval
          note(at + i * 0.027, key, length * 1.58, 0.105, 0.38, i % 2 ? -0.42 : 0.43, true)
          note(at + i * 0.027, key + 12, length * 0.94, 0.037, 0.045, i % 2 ? 0.27 : -0.28)
        })
        note(at, root + chord[0] - 12, length * 1.2, 0.17, 0.14)
        motif.forEach((degree, i) => {
          if (Math.random() < 0.32) return
          const start = at + beat * ([0.54, 1.54, 2.99][i] + Math.random() * 0.07)
          const pitch = root + 12 + chord[degree]
          note(start, pitch, beat * 2.45, 0.098, 0.024, -0.24)
          note(start, pitch + 12, beat * 0.55, 0.018, 0.02, 0.36)
        })
        if (bar % 8 !== 0) {
          for (const offset of [0, Math.random() < 0.5 ? 2 : 2.55])
            note(at + offset * beat, 35, beat * 0.55, 0.12, 0.016)
          for (const offset of [1.03, 3.03]) brush(at + offset * beat, true)
          for (let i = 0; i < 4; i++) if (Math.random() > 0.24) brush(at + beat * (i + 0.56), false)
        }
        at += length
        bar++
      }
    }
    schedule()
    this.timer = window.setInterval(schedule, 650)
  }
}
