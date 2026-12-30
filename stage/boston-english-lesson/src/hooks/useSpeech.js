import { useCallback, useEffect, useRef, useState } from 'react'

function pickEnglishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null
  const voices = window.speechSynthesis.getVoices()
  return (
    voices.find((voice) => /^en-US$/i.test(voice.lang)) ||
    voices.find((voice) => /^en(?:-|$)/i.test(voice.lang)) ||
    null
  )
}

function createUtterance(text, voice) {
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'en-US'
  utterance.volume = 1
  utterance.rate = 0.92
  utterance.pitch = 1
  const selectedVoice = voice || pickEnglishVoice()
  if (selectedVoice) utterance.voice = selectedVoice
  return utterance
}

export function useSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false)
  const queueRef = useRef([])
  const playbackIdRef = useRef(0)
  const voiceRef = useRef(null)
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window

  useEffect(() => {
    if (!supported) return undefined
    const syncVoice = () => {
      voiceRef.current = pickEnglishVoice()
    }
    syncVoice()
    window.speechSynthesis.addEventListener?.('voiceschanged', syncVoice)
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', syncVoice)
    }
  }, [supported])

  const cancel = useCallback(() => {
    if (!supported) return
    playbackIdRef.current += 1
    queueRef.current = []
    window.speechSynthesis.cancel()
    setIsSpeaking(false)
  }, [supported])

  const speak = useCallback((text, onDone) => {
    if (!supported) {
      onDone?.()
      return
    }
    const playbackId = ++playbackIdRef.current
    queueRef.current = []
    window.speechSynthesis.cancel()
    const utterance = createUtterance(text, voiceRef.current)
    utterance.onend = () => {
      if (playbackId !== playbackIdRef.current) return
      setIsSpeaking(false)
      onDone?.()
    }
    utterance.onerror = () => {
      if (playbackId !== playbackIdRef.current) return
      setIsSpeaking(false)
      onDone?.()
    }
    setIsSpeaking(true)
    window.speechSynthesis.speak(utterance)
  }, [supported])

  const speakMany = useCallback((texts, onDone, onItem) => {
    if (!supported || texts.length === 0) {
      onDone?.()
      return
    }
    const playbackId = ++playbackIdRef.current
    queueRef.current = [...texts]
    window.speechSynthesis.cancel()
    let itemIndex = 0
    const playNext = () => {
      if (playbackId !== playbackIdRef.current) return
      const nextText = queueRef.current.shift()
      if (!nextText) {
        setIsSpeaking(false)
        onDone?.()
        return
      }
      onItem?.(nextText, itemIndex)
      itemIndex += 1
      const utterance = createUtterance(nextText, voiceRef.current)
      utterance.onend = playNext
      utterance.onerror = playNext
      setIsSpeaking(true)
      window.speechSynthesis.speak(utterance)
    }
    playNext()
  }, [supported])

  useEffect(() => cancel, [cancel])
  return { speak, speakMany, cancel, isSpeaking, supported }
}

export default useSpeech
