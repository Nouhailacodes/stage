import { CheckCircle2, Play, Square, Volume2 } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useSpeech } from '../../hooks/useSpeech'
import { VideoPlayerCard } from '../ui/VideoPlayerCard'

export function DialogueFillSlide({ slide, onStartQuiz }) {
  const { speak, speakMany, cancel, supported } = useSpeech()
  const [activeLineId, setActiveLineId] = useState(null)
  const [listeningAll, setListeningAll] = useState(false)
  const lineRefs = useRef({})

  useEffect(() => () => cancel(), [cancel])

  useEffect(() => {
    if (!activeLineId) return
    lineRefs.current[activeLineId]?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [activeLineId])

  const speakLine = (line) => {
    if (!supported) return
    if (activeLineId === line.id && !listeningAll) {
      cancel()
      setActiveLineId(null)
      return
    }
    setListeningAll(false)
    setActiveLineId(line.id)
    speak(`${line.speaker}. ${line.text}`, () => {
      setActiveLineId((current) => (current === line.id ? null : current))
    })
  }

  const toggleListenAll = () => {
    if (!supported) return
    if (listeningAll) {
      cancel()
      setListeningAll(false)
      setActiveLineId(null)
      return
    }
    setListeningAll(true)
    speakMany(
      slide.dialogue.map((line) => `${line.speaker}. ${line.text}`),
      () => {
        setListeningAll(false)
        setActiveLineId(null)
      },
      (_, index) => setActiveLineId(slide.dialogue[index]?.id ?? null),
    )
  }

  return (
    <section className="dialogue-layout">
      <div className="dialogue-media-col">
        <VideoPlayerCard video={{ embedUrl: slide.videoUrl, title: slide.videoTitle }} />
        <div className="quiz-card">
          <div>
            <h3><CheckCircle2 size={20} />Ready for the Quiz?</h3>
            <p>Answer 7 quick questions about this conversation.</p>
          </div>
          <button type="button" onClick={onStartQuiz}>Start Quiz</button>
        </div>
      </div>

      <div className="dialogue-card">
        <div className="dialogue-card-head">
          <h2><Volume2 size={20} />Dialogue Script</h2>
          <button
            type="button"
            className={`listen-all ${listeningAll ? 'playing' : ''}`}
            onClick={toggleListenAll}
            disabled={!supported}
            aria-pressed={listeningAll}
          >
            {listeningAll ? <Square size={13} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            {listeningAll ? 'Stop Listening' : 'Listen to All'}
          </button>
        </div>
        <div className="transcript" aria-label="Dialogue transcript">
          {slide.dialogue.map((line) => {
            const isSpeakingLine = activeLineId === line.id
            const roleClass = line.speaker.toLowerCase()
            return (
              <div
                key={line.id}
                ref={(node) => { lineRefs.current[line.id] = node }}
                className={`dialogue-line dialogue-bubble-${roleClass} ${isSpeakingLine ? 'speaking' : ''}`}
              >
                <div className="dialogue-bubble-body">
                  <span className={`speaker-badge speaker-${roleClass}`}>{line.speaker}</span>
                  <p className="dialogue-text">{line.text}</p>
                </div>
                {supported && (
                  <button
                    type="button"
                    className={`line-audio ${isSpeakingLine ? 'playing' : ''}`}
                    onClick={() => speakLine(line)}
                    aria-label={isSpeakingLine ? `Stop ${line.speaker} line` : `Play ${line.speaker} line`}
                    aria-pressed={isSpeakingLine}
                  >
                    {isSpeakingLine ? <Square size={13} fill="currentColor" /> : <Volume2 size={16} />}
                  </button>
                )}
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
