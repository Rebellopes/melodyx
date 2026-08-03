import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { DEFAULT_AUDIO_STATE } from '@/config/audio'
import type { AudioEngineState } from '@/config/audio'

interface MelodyxState extends AudioEngineState {
  cameraEnabled: boolean
  scaleName: string
  tonic: number
  lastNote: number | null
  lastGesture: Record<string, number>
  octaveRange: number

  setInstrument: (instrument: AudioEngineState['instrument']) => void
  setBpm: (bpm: number) => void
  setMasterVolume: (v: number) => void
  setDelay: (time: number, feedback: number) => void
  setReverbMix: (v: number) => void
  setFilter: (cutoff: number, q: number) => void
  setEnabled: (enabled: boolean) => void
  setCamera: (enabled: boolean) => void
  setScale: (name: string) => void
  setTonic: (tonic: number) => void
  setOctaveRange: (n: number) => void
  setLastNote: (note: number | null) => void
  setLastGesture: (g: Record<string, number>) => void
}

type PersistedState = Pick<
  MelodyxState,
  'instrument' | 'bpm' | 'masterVolume' | 'scaleName' | 'tonic' | 'octaveRange'
>

export const useStore = create<MelodyxState>()(
  persist(
    (set) => ({
      ...DEFAULT_AUDIO_STATE,
      cameraEnabled: false,
      scaleName: 'maior',
      tonic: 60,
      lastNote: null,
      lastGesture: {},
      octaveRange: 3,

      setInstrument: (instrument) => set({ instrument }),
      setBpm: (bpm) => set({ bpm }),
      setMasterVolume: (masterVolume) => set({ masterVolume }),
      setDelay: (delayTime, delayFeedback) => set({ delayTime, delayFeedback }),
      setReverbMix: (reverbMix) => set({ reverbMix }),
      setFilter: (filterCutoff, filterQ) => set({ filterCutoff, filterQ }),
      setEnabled: (enabled) => set({ enabled }),
      setCamera: (cameraEnabled) => set({ cameraEnabled }),
      setScale: (scaleName) => set({ scaleName }),
      setTonic: (tonic) => set({ tonic }),
      setOctaveRange: (octaveRange) => set({ octaveRange }),
      setLastNote: (lastNote) => set({ lastNote }),
      setLastGesture: (lastGesture) => set({ lastGesture }),
    }),
    {
      name: 'melodyx-settings',
      storage: createJSONStorage(() => localStorage),
      partialize: (s): PersistedState => ({
        instrument: s.instrument,
        bpm: s.bpm,
        masterVolume: s.masterVolume,
        scaleName: s.scaleName,
        tonic: s.tonic,
        octaveRange: s.octaveRange,
      }),
    },
  ),
)