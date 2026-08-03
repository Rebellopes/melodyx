import { useEffect, useRef } from 'react'
import type { Hand, MappedParameters } from '@/types'
import { GestureDetector } from '@/gestures/detector'
import { HandMapper } from '@/gestures/mapper'
import { AudioEngine } from '@/audio/engine'
import { useStore } from '@/store'

export function useMusicPerformance() {
  const gestureRef = useRef<GestureDetector | null>(null)
  const mapperRef = useRef<HandMapper | null>(null)
  const prevRef = useRef<MappedParameters | null>(null)

  const instrument = useStore((s) => s.instrument)
  const tonic = useStore((s) => s.tonic)
  const scaleName = useStore((s) => s.scaleName)
  const octaveRange = useStore((s) => s.octaveRange)
  const masterVolume = useStore((s) => s.masterVolume)
  const setLastNote = useStore((s) => s.setLastNote)
  const engineRef = useRef<AudioEngine | null>(null)

  if (!gestureRef.current) gestureRef.current = new GestureDetector()

  // sincroniza o mapper com as preferências atuais
  useEffect(() => {
    mapperRef.current = new HandMapper({ tonic, scale: scaleName, octaveRange })
  }, [tonic, scaleName, octaveRange])

  useEffect(() => {
    const engine = AudioEngine.instance()
    engineRef.current = engine
    engine.select(instrument, masterVolume)
    engine.setEnabled(true)
    engine.start()
    return () => {
      engine.releaseAll()
      engine.setEnabled(false)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [instrument])

  // volume geral do site → multiplicador do volume do gesto
  useEffect(() => {
    engineRef.current?.setMasterVolume(masterVolume)
  }, [masterVolume])

  const onHands = (hands: Hand[]): void => {
    const engine = engineRef.current ?? AudioEngine.instance()
    const gesture = gestureRef.current!
    const mapper = mapperRef.current!
    if (hands.length === 0) {
      engine.releaseAll()
      prevRef.current = null
      return
    }
    // MVP: usa a primeira mão detectada como controladora
    const target = hands[0]
    const gestures = gesture.detectHand(target)
    const params = mapper.map(target, gestures, prevRef.current)
    prevRef.current = params
    // parâmetros contínuos (volume/ganho) mudam a cada frame
    engine.update(params)
    // e a troca de nota (strike) dispara o som
    engine.trigger(params.midiNote, params)
    setLastNote(params.midiNote)
  }

  return { onHands }
}