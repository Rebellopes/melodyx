import { useStore } from '@/store'
import { INSTRUMENTS } from '@/config/instruments'

export function InstrumentSelector() {
  const instrument = useStore((s) => s.instrument)
  const setInstrument = useStore((s) => s.setInstrument)

  return (
    <div className="instrument-grid">
      {INSTRUMENTS.map((ins) => (
        <button
          key={ins.id}
          className={instrument === ins.id ? 'inst active' : 'inst'}
          onClick={() => setInstrument(ins.id)}
          title={ins.description}
        >
          {ins.label}
        </button>
      ))}
    </div>
  )
}