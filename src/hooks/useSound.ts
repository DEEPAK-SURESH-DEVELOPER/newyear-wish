import { useEffect, useRef, useState } from 'react'

/*
 * Calm, romantic synthesized film-score piano & warm pad with soft echo,
 * plus tasteful firework launch whoosh & muffled distant crack/boom.
 */
export function useSound() {
  const ctx = useRef<AudioContext | null>(null)
  const master = useRef<GainNode | null>(null)
  const echoIn = useRef<GainNode | null>(null)
  const noiseBuf = useRef<AudioBuffer | null>(null)
  const timer = useRef(0)
  const [muted, setMuted] = useState(false)
  const [started, setStarted] = useState(false)

  const getNoise = (c: AudioContext) => {
    if (noiseBuf.current) return noiseBuf.current
    const len = c.sampleRate * 1.6
    const buf = c.createBuffer(1, len, c.sampleRate)
    const data = buf.getChannelData(0)
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1
    noiseBuf.current = buf
    return buf
  }

  const playNote = (
    freq: number,
    duration: number,
    delay = 0,
    gainLevel = 0.06,
    type: OscillatorType = 'sine',
    sendEcho = true
  ) => {
    const c = ctx.current
    const out = master.current
    if (!c || !out) return
    const t = c.currentTime + delay

    const osc = c.createOscillator()
    const filter = c.createBiquadFilter()
    const gain = c.createGain()

    osc.type = type
    osc.frequency.setValueAtTime(freq, t)

    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(type === 'triangle' ? 950 : 1650, t)
    filter.frequency.exponentialRampToValueAtTime(420, t + duration)

    gain.gain.setValueAtTime(0.0001, t)
    gain.gain.linearRampToValueAtTime(gainLevel, t + Math.min(0.18, duration * 0.14))
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration)

    osc.connect(filter).connect(gain).connect(out)
    if (sendEcho && echoIn.current) gain.connect(echoIn.current)

    osc.start(t)
    osc.stop(t + duration + 0.05)
  }

  const start = () => {
    if (ctx.current) {
      if (ctx.current.state === 'suspended') ctx.current.resume()
      return
    }

    const c = new AudioContext()
    ctx.current = c

    const out = c.createGain()
    out.gain.value = muted ? 0 : 0.6
    out.connect(c.destination)
    master.current = out

    const delayNode = c.createDelay(1.0)
    delayNode.delayTime.value = 0.42
    const feedback = c.createGain()
    feedback.gain.value = 0.32
    const damp = c.createBiquadFilter()
    damp.type = 'lowpass'
    damp.frequency.value = 900
    const wet = c.createGain()
    wet.gain.value = 0.38

    const inBus = c.createGain()
    inBus.connect(delayNode)
    delayNode.connect(damp)
    damp.connect(feedback)
    feedback.connect(delayNode)
    damp.connect(wet)
    wet.connect(out)
    echoIn.current = inBus

    setStarted(true)

    const chords: { pad: number[]; arp: number[]; melody: [number, number][] }[] = [
      {
        pad: [174.61, 220.0, 261.63, 329.63],
        arp: [349.23, 440.0, 523.25, 659.25],
        melody: [
          [659.25, 0.8],
          [587.33, 2.2],
          [523.25, 3.3],
        ],
      },
      {
        pad: [146.83, 220.0, 261.63, 349.23],
        arp: [293.66, 349.23, 440.0, 523.25],
        melody: [
          [523.25, 0.7],
          [440.0, 2.0],
          [523.25, 3.4],
        ],
      },
      {
        pad: [116.54, 174.61, 233.08, 293.66],
        arp: [233.08, 293.66, 349.23, 440.0],
        melody: [
          [587.33, 0.9],
          [523.25, 2.3],
          [440.0, 3.5],
        ],
      },
      {
        pad: [130.81, 196.0, 261.63, 329.63],
        arp: [261.63, 329.63, 392.0, 523.25],
        melody: [
          [392.0, 0.8],
          [440.0, 2.2],
          [349.23, 3.4],
        ],
      },
    ]

    let bar = 0
    const playBar = () => {
      const ch = chords[bar++ % chords.length]
      ch.pad.forEach((f, idx) => playNote(f, 6.2, idx * 0.08, 0.026, 'triangle', false))
      ch.arp.forEach((f, idx) => playNote(f, 3.2, 0.25 + idx * 0.58, 0.03, 'sine', true))
      ch.melody.forEach(([f, at]) => playNote(f, 2.8, at, 0.04, 'sine', true))
    }

    playBar()
    timer.current = window.setInterval(playBar, 5200)
  }

  const chime = () => {
    if (!ctx.current) start()
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      playNote(f, 1.9, i * 0.09, 0.042, 'sine', true)
    )
  }

  // Soft rising rocket whistle/whoosh
  const whoosh = () => {
    const c = ctx.current
    const out = master.current
    if (!c || !out || muted) return
    const t = c.currentTime
    const src = c.createBufferSource()
    src.buffer = getNoise(c)
    const bp = c.createBiquadFilter()
    bp.type = 'bandpass'
    bp.Q.value = 3.2
    bp.frequency.setValueAtTime(520, t)
    bp.frequency.exponentialRampToValueAtTime(2200, t + 0.72)
    const g = c.createGain()
    g.gain.setValueAtTime(0.0001, t)
    g.gain.linearRampToValueAtTime(0.06, t + 0.14)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.78)
    src.connect(bp).connect(g).connect(out)
    src.start(t)
    src.stop(t + 0.8)
  }

  // Crisp muffled firework crack + warm shimmer tail
  const boom = () => {
    const c = ctx.current
    const out = master.current
    if (!c || !out || muted) return
    const t = c.currentTime

    // Low warm thump
    const thump = c.createOscillator()
    const tg = c.createGain()
    thump.type = 'sine'
    thump.frequency.setValueAtTime(115, t)
    thump.frequency.exponentialRampToValueAtTime(34, t + 0.42)
    tg.gain.setValueAtTime(0.24, t)
    tg.gain.exponentialRampToValueAtTime(0.0001, t + 0.48)
    thump.connect(tg).connect(out)
    thump.start(t)
    thump.stop(t + 0.5)

    // Soft filtered burst crack + distant echo
    const src = c.createBufferSource()
    src.buffer = getNoise(c)
    const lp = c.createBiquadFilter()
    lp.type = 'lowpass'
    lp.frequency.setValueAtTime(3400, t)
    lp.frequency.exponentialRampToValueAtTime(380, t + 0.95)
    const ng = c.createGain()
    ng.gain.setValueAtTime(0.18, t)
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 1.05)
    src.connect(lp).connect(ng).connect(out)
    if (echoIn.current) ng.connect(echoIn.current)
    src.start(t)
    src.stop(t + 1.1)
  }

  useEffect(() => {
    if (master.current) master.current.gain.value = muted ? 0 : 0.6
  }, [muted])

  useEffect(() => {
    return () => {
      clearInterval(timer.current)
      ctx.current?.close()
      ctx.current = null
    }
  }, [])

  return { start, chime, whoosh, boom, muted, setMuted, started }
}
