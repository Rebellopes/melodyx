import * as Tone from 'tone'
import type { InstrumentKind, MappedParameters } from '@/types'
import { midiToFrequency } from '@/utils/music'

/** Parâmetros de síntese por instrumento */
export interface InstrumentParams {
  oscillator: Partial<Tone.SynthOptions['oscillator']>
  envelope: Partial<Tone.SynthOptions['envelope']>
}

export const INSTRUMENT_PARAMS: Record<InstrumentKind, InstrumentParams> = {
  piano: {
    oscillator: { type: 'triangle' },
    envelope: { attack: 0.005, decay: 0.4, sustain: 0.3, release: 1 },
  },
  pad: {
    oscillator: { type: 'sine' },
    envelope: { attack: 0.8, decay: 0.4, sustain: 0.8, release: 2 },
  },
  bass: {
    oscillator: { type: 'sine' },
    envelope: { attack: 0.01, decay: 0.2, sustain: 0.4, release: 0.2 },
  },
  organ: {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.01, decay: 0.1, sustain: 0.9, release: 0.1 },
  },
  strings: {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.3, decay: 0.3, sustain: 0.8, release: 1.5 },
  },
  lead: {
    oscillator: { type: 'sawtooth' },
    envelope: { attack: 0.02, decay: 0.1, sustain: 0.7, release: 0.3 },
  },
}

/**
 * Engine de áudio do Melodyx.
 * Gerencia instrumentos (PolySynth) com ganho contínuo por voz
 * e uma cadeia de efeitos (delay, reverb, filtro) no master.
 */
interface Voice {
  poly: Tone.PolySynth
  gain: Tone.Gain
}

export class AudioEngine {
  private master: Tone.Volume
  private delay: Tone.FeedbackDelay
  private reverb: Tone.Reverb
  private filter: Tone.Filter
  private voices: Partial<Record<InstrumentKind, Voice>>
  private currentInstrument: InstrumentKind
  /** volume geral do site (0..1) — age como limite multiplicativo */
  private masterVolume = 1
  /** último volume do gesto (0..1) para recombinar quando o mestre muda */
  private lastGestureVolume = 0

  private constructor() {
    this.master = new Tone.Volume(0)
    this.delay = new Tone.FeedbackDelay('8n', 0.4)
    this.reverb = new Tone.Reverb({ decay: 2, wet: 0.3 })
    this.filter = new Tone.Filter(8000, 'lowpass')

    this.filter.connect(this.delay)
    this.delay.connect(this.reverb)
    this.reverb.connect(this.master)
    this.master.toDestination()
    this.voices = {}
    this.currentInstrument = 'piano'
  }

  private static _instance: AudioEngine | null = null
  static instance(): AudioEngine {
    if (!AudioEngine._instance) AudioEngine._instance = new AudioEngine()
    return AudioEngine._instance
  }

  async start(): Promise<void> {
    await Tone.start()
    Tone.getTransport().start()
  }

  /** Cria (ou reaproveita) a voz do instrumento com seu ganho próprio */
  private ensureVoice(instrument: InstrumentKind): Voice {
    let voice = this.voices[instrument]
    if (!voice) {
      const params = INSTRUMENT_PARAMS[instrument]
      const poly = new Tone.PolySynth(Tone.Synth, {
        oscillator: { ...params.oscillator },
        envelope: { ...params.envelope },
      })
      const gain = new Tone.Gain(1)
      poly.connect(gain)
      gain.connect(this.filter)
      voice = { poly, gain }
      this.voices[instrument] = voice
    }
    return voice
  }

  /** Seleciona e conecta a voz ativa */
  select(instrument: InstrumentKind, baseVolume = 1): void {
    this.masterVolume = clamp01(Math.max(0, Math.min(1, baseVolume)))
    const voice = this.ensureVoice(instrument)
    this.currentInstrument = instrument
    voice.gain.gain.setValueAtTime(
      this.masterVolume <= 0 ? 0 : clampGain(this.masterVolume),
      Tone.now(),
    )
  }

  /**
   * Atualiza os parâmetros contínuos a cada frame.
   * O volume efetivo da nota = volume do gesto × volume do site,
   * por isso o mestre limita, mas não se sobrepõe ao gesto.
   */
  update(params: MappedParameters): void {
    const voice = this.ensureVoice(this.currentInstrument)
    this.lastGestureVolume = params.volume
    const effective = this.masterVolume * params.volume
    // ganho linear (silêncio a -inf quando 0)
    const g = effective <= 0 ? 0 : clampGain(effective)
    voice.gain.gain.linearRampToValueAtTime(g, Tone.now() + 0.02)
    const cutoff = 40 + params.filter * 11960
    this.filter.frequency.linearRampToValueAtTime(
      Math.max(40, cutoff),
      Tone.now() + 0.02,
    )
  }

  /** Dispara uma nota (staccato) com base no parâmetro de strike */
  trigger(note: number, params: MappedParameters): void {
    const poly = this.ensureVoice(this.currentInstrument).poly
    const freq = midiToFrequency(note)
    if (params.noteStrike) {
      poly.triggerAttackRelease(freq, '4n')
    } else if (params.chord.length > 0) {
      this.triggerChord(params.chord)
    }
  }

  private triggerChord(notes: number[]): void {
    const poly = this.ensureVoice(this.currentInstrument).poly
    notes.forEach((n, i) => {
      poly.triggerAttackRelease(midiToFrequency(n), '4n', `+${i / 20}`)
    })
  }

  /** Liga/desliga o som via ganho do master */
  setEnabled(enabled: boolean): void {
    this.master.volume.value = enabled ? 0 : -Infinity
  }

  /**
   * Ajusta o volume geral do site (0..1).
   * Funciona como um multiplicador do volume do gesto: se o site está
   * em 10% e a mão em 100%, a nota toca no máximo em 10%.
   */
  setMasterVolume(v: number): void {
    this.masterVolume = clamp01(Math.max(0, Math.min(1, v)))
    // recombina com o último volume do gesto
    const voice = this.voices[this.currentInstrument]
    if (voice) {
      const effective = this.masterVolume * this.lastGestureVolume
      voice.gain.gain.setValueAtTime(
        effective <= 0 ? 0 : clampGain(effective),
        Tone.now(),
      )
    }
  }

  setFilter(cutoff: number, q: number): void {
    this.filter.frequency.value = Math.max(40, cutoff)
    this.filter.Q.value = q
  }

  setDelay(time: number, feedback: number): void {
    this.delay.delayTime.value = Math.max(0.02, time)
    this.delay.feedback.value = Math.max(0, Math.min(0.9, feedback))
  }

  setReverb(wet: number): void {
    this.reverb.wet.value = Math.max(0, Math.min(1, wet))
  }

  /** Interrupção rápida de todas as notas (ao soltar a mão) */
  releaseAll(): void {
    Object.values(this.voices).forEach((voice) => voice.poly.releaseAll?.())
  }

  dispose(): void {
    Object.values(this.voices).forEach((voice) => {
      voice.gain.dispose()
      voice.poly.dispose()
    })
    this.filter.dispose()
    this.reverb.dispose()
    this.delay.dispose()
    this.master.dispose()
    AudioEngine._instance = null
  }
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v
}

/** ganho linear seguro, mantendo 0 absolutamente em silêncio */
function clampGain(v: number): number {
  return Math.max(0.0001, Math.min(1, v))
}