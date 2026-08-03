import type { InstrumentConfig, InstrumentKind } from '@/types'

export const INSTRUMENTS: InstrumentConfig[] = [
  {
    id: 'piano',
    label: 'Piano',
    description: 'Ataque percussivo, brilhante e claro',
  },
  {
    id: 'pad',
    label: 'Pad Ambient',
    description: 'Suave, atmosférico e contínuo',
  },
  {
    id: 'bass',
    label: 'Baixo',
    description: 'Graves profundos e rítmicos',
  },
  {
    id: 'organ',
    label: 'Órgão',
    description: 'Timbres retro de harmônio',
  },
  {
    id: 'strings',
    label: 'Strings',
    description: 'Orquestral, lento e amplo',
  },
  {
    id: 'lead',
    label: 'Lead Synth',
    description: 'Solista e agressivo',
  },
]

export const DEFAULT_INSTRUMENT: InstrumentKind = 'piano'

export function getInstrumentConfig(id: InstrumentKind): InstrumentConfig {
  return INSTRUMENTS.find((i) => i.id === id) ?? INSTRUMENTS[0]
}