import { useStore } from '@/store'
import { SCALES } from '@/utils/music'
import type { InstrumentKind } from '@/types'

export function Controls() {
  const instrument = useStore((s) => s.instrument)
  const setInstrument = useStore((s) => s.setInstrument)
  const masterVolume = useStore((s) => s.masterVolume)
  const setMasterVolume = useStore((s) => s.setMasterVolume)
  const scaleName = useStore((s) => s.scaleName)
  const setScale = useStore((s) => s.setScale)
  const tonic = useStore((s) => s.tonic)
  const setTonic = useStore((s) => s.setTonic)
  const octaveRange = useStore((s) => s.octaveRange)
  const setOctaveRange = useStore((s) => s.setOctaveRange)
  const reverbMix = useStore((s) => s.reverbMix)
  const setReverbMix = useStore((s) => s.setReverbMix)

  return (
    <div className="controls">
      <Field label="Instrumento">
        <select value={instrument} onChange={(e) => setInstrument(e.target.value as InstrumentKind)}>
          {['piano', 'pad', 'bass', 'organ', 'strings', 'lead'].map((x) => (
            <option key={x} value={x}>{x}</option>
          ))}
        </select>
      </Field>

      <Field label="Escala">
        <select value={scaleName} onChange={(e) => setScale(e.target.value)}>
          {Object.keys(SCALES).map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
      </Field>

      <Field label={`Tônica (MIDI ${tonic})`}>
        <input type="range" min={48} max={72} value={tonic} onChange={(e) => setTonic(Number(e.target.value))} />
      </Field>

      <Field label="Extensão (oitavas)">
        <input type="range" min={1} max={4} step={1} value={octaveRange} onChange={(e) => setOctaveRange(Number(e.target.value))} />
      </Field>

      <Field label={`Volume ${Math.round(masterVolume * 100)}%`}>
        <input type="range" min={0} max={1} step={0.01} value={masterVolume} onChange={(e) => setMasterVolume(Number(e.target.value))} />
      </Field>

      <Field label={`Reverb ${Math.round(reverbMix * 100)}%`}>
        <input type="range" min={0} max={1} step={0.01} value={reverbMix} onChange={(e) => setReverbMix(Number(e.target.value))} />
      </Field>
    </div>
  )
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="field">
      <span className="field-label">{label}</span>
      {children}
    </label>
  )
}