/* La colonna sonora dei video, generata da zero: nessun brano di altri, nessuna licenza. 120 battiti al minuto. */
const RATE = 48000

/** `voices`: battute già registrate, { at, samples } a 48 kHz. Sotto la voce la musica si abbassa. */
export function soundtrack({ length, music, sounds }, voices = []) {
  const out = new Float32Array(Math.round(length * RATE))
  let seed = 7
  const noise = () => {
    seed = (seed * 16807) % 2147483647
    return seed / 1073741823.5 - 1
  }
  const add = (at, seconds, wave) => {
    const start = Math.round(at * RATE)
    for (let i = 0; i < seconds * RATE && start + i < out.length; i++) out[start + i] += wave(i / RATE)
  }
  const kick = (at, gain = 0.75) => add(at, 0.3, t => gain * Math.sin(2 * Math.PI * (46 * t + 9 * (1 - Math.exp(-t * 28)))) * Math.exp(-t * 11))
  const clap = (at, gain) => {
    let last = 0
    add(at, 0.16, (t) => {
      const now = noise()
      const high = now - last
      last = now
      return gain * high * Math.exp(-t * 34)
    })
  }
  // Basso pizzicato: quattro note che girano, un ottavo sì e uno no.
  const bass = (at, hz) => add(at, 0.24, t => 0.26 * (Math.sin(2 * Math.PI * hz * t) + 0.35 * Math.sin(4 * Math.PI * hz * t) + 0.14 * Math.sin(6 * Math.PI * hz * t)) * Math.min(1, t * 200) * Math.exp(-t * 9))
  const notes = [55, 55, 65.41, 55, 73.42, 65.41, 55, 49]

  for (const [from, to] of music) {
    for (let step = 0; from + step / 4 < to - 0.01; step++) {
      const at = from + step / 4
      if (step % 2 === 0) kick(at, 0.5)
      if (step % 4 === 2) clap(at, 0.2)
      if (step % 2 === 1) clap(at, 0.055)
      if (step % 8 !== 6) bass(at, notes[step % 8] * (step % 2 ? 2 : 1))
    }
  }
  const make = {
    colpo: at => { kick(at, 0.9); clap(at, 0.3) },
    tocco: at => add(at, 0.05, t => 0.5 * Math.sin(2 * Math.PI * 1900 * t) * Math.exp(-t * 130)),
    soffio: (at) => {
      let low = 0
      add(at, 0.34, (t) => {
        low += (noise() - low) * (0.04 + 0.3 * Math.sin(Math.PI * t / 0.34))
        return 0.3 * low * Math.sin(Math.PI * t / 0.34) ** 2
      })
    },
    // Il campanello del passavivande.
    campanello: at => [[2093, 0.26, 3.5], [4186, 0.1, 6], [5920, 0.06, 9]].forEach(([hz, gain, fall]) => add(at, 1.3, t => gain * Math.sin(2 * Math.PI * hz * t) * Math.exp(-t * fall))),
    // La musica che si spegne di colpo.
    stop: at => add(at, 0.42, t => 0.32 * Math.sin(2 * Math.PI * (210 * t - 215 * t * t)) * (1 - t / 0.42)),
  }
  for (const { at, kind } of sounds) make[kind](at)

  if (voices.length) {
    const duck = new Float32Array(out.length).fill(1)
    for (const { at, samples } of voices) duck.fill(0.3, Math.max(0, Math.round((at - 0.08) * RATE)), Math.round((at + 0.12) * RATE) + samples.length)
    let gain = 1
    for (let i = 0; i < out.length; i++) {
      gain += (duck[i] - gain) * (duck[i] < gain ? 0.0009 : 0.00012)
      out[i] *= gain
    }
    for (const { at, samples } of voices) samples.forEach((value, i) => { const n = Math.round(at * RATE) + i; if (n < out.length) out[n] += value })
  }

  // Fine in dissolvenza e volume sotto controllo.
  const data = Buffer.alloc(44 + out.length * 2)
  data.write('RIFF', 0); data.writeUInt32LE(36 + out.length * 2, 4); data.write('WAVEfmt ', 8); data.writeUInt32LE(16, 16)
  data.writeUInt16LE(1, 20); data.writeUInt16LE(1, 22); data.writeUInt32LE(RATE, 24); data.writeUInt32LE(RATE * 2, 28); data.writeUInt16LE(2, 32); data.writeUInt16LE(16, 34)
  data.write('data', 36); data.writeUInt32LE(out.length * 2, 40)
  out.forEach((value, i) => {
    const end = Math.min(1, (out.length - i) / (RATE * 0.6))
    data.writeInt16LE(Math.round(Math.tanh(value * 1.1) * end * 26500), 44 + i * 2)
  })
  return data
}
