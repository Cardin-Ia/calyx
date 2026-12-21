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
// Separate arrangements with their own meter, harmony, lead and rhythmic feel.
export const tracks = [
  { title: 'Velvet Rain', bpm: 72, beats: 4, bars: 16, root: 48, chords: [3, 2, 5, 1, 3, 2, 1, 4] },
  { title: 'Glasswater', bpm: 85, beats: 3, bars: 24, root: 53, chords: [0, 4, 5, 2, 3, 0, 3, 4] },
  { title: 'Blue Hour', bpm: 52, beats: 4, bars: 12, root: 46, chords: [5, 3, 0, 2, 5, 1, 3, 4] },
  { title: 'Apricot Waltz', bpm: 95, beats: 3, bars: 28, root: 50, chords: [0, 5, 1, 4, 2, 5, 3, 4] },
  { title: 'Night Train', bpm: 80, beats: 4, bars: 16, root: 47, chords: [1, 4, 0, 5, 1, 4, 2, 5] },
]

export class Soundtrack {
  private track = Math.floor(Math.random() * tracks.length)
  private advance?: () => void
  constructor(private onTrack: (name: string) => void) {}
  next() {
    this.advance?.()
  }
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
    this.advance = undefined
    const ctx = this.context
    if (!ctx) return
    this.master?.gain.setTargetAtTime(0, ctx.currentTime, 0.065)
    window.setTimeout(() => void ctx.close(), 550)
    this.context = undefined
    this.master = undefined
  }
  get pending() {
    return this.context?.state === 'suspended'
  }
  resume() {
    if (this.pending) return this.context?.resume()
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

    let beat = 60 / tracks[this.track].bpm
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
    // Queue notes ahead, but keep each arrangement on its own bus so Next
    // can fade the outgoing notes and cancel its future phrases immediately.
    const bus = () => {
      const channel = ctx.createGain()
      channel.connect(tone)
      return channel
    }
    let channel = bus()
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
      ratio = 1,
    ) {
      const osc = ctx.createOscillator(),
        env = ctx.createGain(),
        space = ctx.createStereoPanner()
      space.pan.value = pan
      osc.type = warm ? 'triangle' : 'sine'
      osc.frequency.value = hz(midi) * ratio
      const drift = (Math.random() - 0.5) * 9
      osc.detune.setValueAtTime(drift, time)
      osc.detune.linearRampToValueAtTime(-drift, time + duration)
      env.gain.setValueAtTime(0, time)
      env.gain.linearRampToValueAtTime(gain, time + attack)
      env.gain.exponentialRampToValueAtTime(0.00005, time + duration)
      osc.connect(env).connect(space).connect(channel)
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
      source.connect(filter).connect(env).connect(channel)
      source.start(time)
    }
    let bar = 0,
      at = ctx.currentTime + 0.07
    let keyShift = pick([-2, 0, 0, 1, 2])
    let melody = pick([
      [2, 3, 1],
      [3, 2, 0],
      [1, 3, 2],
      [0, 2, 3],
    ])
    // Track metadata changes on the audible boundary, not when the next
    // measure is prepared in the lookahead window.
    let announcements: { time: number; title: string }[] = []
    const begin = (time: number, skip = false) => {
      if (skip) {
        announcements = []
        channel.gain.setTargetAtTime(0, ctx.currentTime, 0.08)
        channel = bus()
      }
      const track = tracks[this.track]
      announcements.push({ time, title: track.title })
      beat = 60 / (track.bpm + Math.random() * 4 - 2)
      keyShift = pick([-2, 0, 0, 1, 2])
      const cutoff = [1750, 4200, 1100, 2850, 2050][this.track]
      tone.frequency.setTargetAtTime(cutoff, time, 0.45)
      bar = 0
      at = time
    }
    const measure = () => {
      const track = tracks[this.track]
      const chord = chords[track.chords[bar % track.chords.length]]
      const root = track.root + keyShift
      const key = (i: number) => root + chord[i % chord.length]
      const bass = key(0) - 12
      const length = beat * track.beats
      const when = (b: number) => at + b * beat
      if (bar % 4 === 0)
        melody = pick([
          [2, 3, 1],
          [3, 2, 0],
          [1, 3, 2],
          [0, 2, 3],
          [2, 1, 0],
        ])
      if (this.track === 0) {
        // Soft tape keys with a lazy backbeat.
        chord.forEach((_, i) => {
          note(at + i * 0.027, key(i), length * 1.58, 0.105, 0.38, i % 2 ? -0.42 : 0.43, true)
          note(at + i * 0.027, key(i) + 12, length * 0.94, 0.037, 0.045, i % 2 ? 0.27 : -0.28)
        })
        note(at, bass, length * 1.2, 0.17, 0.14)
        melody.forEach((degree, i) => {
          if (Math.random() > 0.29)
            note(when([0.54, 1.54, 2.99][i]), key(degree) + 12, beat * 2.45, 0.098, 0.024, -0.24)
        })
        if (bar % 8 !== 0) {
          for (const offset of [0, pick([2, 2.55])]) note(when(offset), 35, beat * 0.55, 0.12, 0.016)
          for (const offset of [1.03, 3.03]) brush(when(offset), true)
          for (let i = 0; i < 4; i++) if (Math.random() > 0.24) brush(when(i + 0.56), false)
        }
      } else if (this.track === 1) {
        // A stepped music box with inharmonic bell partials.
        note(at, bass, 4, 0.17, 0.28)
        const pattern = bar % 2 ? [2, 1, 0, 2, 3, 1] : [0, 2, 3, 1, 2, 3]
        pattern.forEach((degree, i) => {
          if (i === 3 && Math.random() < 0.44) return
          const start = when(i / 2),
            pitch = key(degree) + (i === 2 || i === 5 ? 12 : 0)
          const pan = Math.sin(i * 2) * 0.52
          note(start, pitch, 2.9, 0.118, 0.012, pan)
          note(start, pitch, 0.72, 0.024, 0.006, pan, false, 2.76)
          note(start, pitch, 1.22, 0.023, 0.008, pan, false, 2.01)
        })
      } else if (this.track === 2) {
        // Slow breathing stereo pads without a drum pulse.
        note(at, bass, length * 1.67, 0.16, 1.28)
        chord.forEach((_, i) => {
          note(at + i * 0.11, key(i), length * 1.97, 0.079, 1.25, -0.58, true, 0.997)
          note(at + i * 0.11, key(i), length * 2, 0.075, 1.56, 0.58, false, 1.004)
        })
        note(when(1.4), key(melody[bar % 3]) + 12, 5, 0.085, 0.84)
      } else if (this.track === 3) {
        // Plucked strings in triple time.
        note(at, bass, 1.68, 0.185, 0.012, 0, true)
        for (const b of [1, 2])
          for (const i of [1, 2, 3]) note(when(b) + i * 0.022, key(i), 0.97, 0.088, 0.009, -0.31, true)
        melody.forEach((degree, i) => {
          const pitch = key(degree) + 12
          const start = when([0, 0.75, 1.52][i])
          note(start, pitch, 1.22, 0.093, 0.015, 0.33, true)
          note(start, pitch + 12, 0.32, 0.023, 0.008, 0.32)
        })
      } else {
        // Walking bass, brushed hats and syncopated electric piano.
        for (const [i, degree] of [0, 2, 1, bar % 2 ? 2 : 3].entries()) {
          note(when(i), key(degree) - 12, 0.91, 0.164, 0.024, 0, true)
          brush(when(i + 0.65), false)
          if (i % 2) brush(when(i), true)
        }
        for (const b of [0.04, 1.65, 3.08]) {
          for (const i of [1, 2, 3]) {
            note(when(b) + i * 0.01, key(i), 1.46, 0.104, 0.025, -0.21)
            note(when(b) + i * 0.01, key(i), 0.46, 0.02, 0.01, 0.19, false, 3.01)
          }
        }
        for (let i = 0; i < 2; i++) note(when([0.66, 2.65][i]), key(melody[i]) + 12, 1.43, 0.087, 0.035, 0.38)
      }
      at += length
      bar++
    }
    const schedule = () => {
      if (at < ctx.currentTime) at = ctx.currentTime + 0.05
      while (at < ctx.currentTime + 1.5) {
        if (bar === tracks[this.track].bars) {
          this.track = (this.track + 1) % tracks.length
          begin(at)
        }
        measure()
      }
      while (announcements.length && announcements[0].time <= ctx.currentTime + 0.12)
        this.onTrack(announcements.shift()!.title)
    }
    this.advance = () => {
      if (!announcements.length) this.track = (this.track + 1) % tracks.length
      begin(ctx.currentTime + 0.08, true)
      schedule()
    }
    begin(at)
    schedule()
    this.timer = window.setInterval(schedule, 240)
  }
}
