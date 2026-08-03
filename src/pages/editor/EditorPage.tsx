import { useState } from 'react'
import { HandStage } from '@/components/HandStage'
import { InstrumentSelector } from '@/components/InstrumentSelector'
import { Controls } from '@/components/Controls'
import { useMusicPerformance } from '@/hooks/useMusicPerformance'

export function EditorPage() {
  const [enabled, setEnabled] = useState(false)
  const { onHands } = useMusicPerformance()

  return (
    <div className="editor">
      <header className="editor-header">
        <div className="brand">
          <span className="brand-mark">M</span>
          <span className="brand-name">Melodyx</span>
        </div>
        <button className={enabled ? 'primary' : ''} onClick={() => setEnabled((v) => !v)}>
          {enabled ? 'Desligar câmera' : 'Ligar câmera'}
        </button>
      </header>

      <div className="editor-body">
        <HandStage enabled={enabled} onHands={onHands} />

        <aside className="editor-side">
          <section>
            <h3>Instrumento</h3>
            <InstrumentSelector />
          </section>
          <section>
            <h3>Parâmetros</h3>
            <Controls />
          </section>
        </aside>
      </div>
    </div>
  )
}