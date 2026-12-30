import { Play, Square, Volume2 } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSpeech } from '../../hooks/useSpeech'

export function VocabCardsSlide({ slide }) {
  const { speak, speakMany, cancel, supported } = useSpeech()
  const [activeAudioTermId, setActiveAudioTermId] = useState(null)
  const [listeningAll, setListeningAll] = useState(false)

  const speakTerm = (term) => {
    if (!supported) return
    if (activeAudioTermId === term.id && !listeningAll) {
      cancel()
      setActiveAudioTermId(null)
      return
    }
    setListeningAll(false)
    setActiveAudioTermId(term.id)
    speak(`${term.word}. ${term.meaning}`, () => {
      setActiveAudioTermId((current) => (current === term.id ? null : current))
    })
  }

  const toggleListenAll = () => {
    if (!supported) return
    if (listeningAll) {
      cancel()
      setListeningAll(false)
      setActiveAudioTermId(null)
      return
    }
    setListeningAll(true)
    speakMany(
      slide.vocabulary.map((term) => `${term.word}. ${term.meaning}`),
      () => {
        setListeningAll(false)
        setActiveAudioTermId(null)
      },
      (_, index) => setActiveAudioTermId(slide.vocabulary[index]?.id ?? null),
    )
  }

  useEffect(() => () => cancel(), [cancel])

  return (
    <section className="vocab-page">
      <div className="vocab-heading">
        <div>
          <span className="practice-badge">{slide.practice}</span>
          <h1>New Vocabulary: Restaurant &amp; Complaint Terms</h1>
          <p>{slide.instruction}</p>
        </div>
        {supported && (
          <button
            type="button"
            className={`listen-all vocab-listen-all ${listeningAll ? 'playing' : ''}`}
            onClick={toggleListenAll}
            aria-pressed={listeningAll}
          >
            {listeningAll ? <Square size={14} fill="currentColor" /> : <Play size={15} fill="currentColor" />}
            {listeningAll ? 'Stop Listening' : 'Listen to All'}
          </button>
        )}
      </div>

      <div className="vocab-grid">
        {slide.vocabulary.map((term) => {
          const isPlaying = activeAudioTermId === term.id
          return (
            <article className={`vocab-card ${isPlaying ? 'active' : ''}`} key={term.id}>
              <div className="vocab-card-top">
                <div className="vocab-thumb-frame">
                  <span
                    className="vocab-photo"
                    style={{
                      backgroundImage: `url(${term.image})`,
                      backgroundPosition: `center -${(term.visualIndex * 30.7).toFixed(1)}px`,
                    }}
                    role="img"
                    aria-label={`${term.word} visual`}
                  />
                </div>
                <div className="vocab-card-title">
                  <h3>{term.word}</h3>
                  <span className="vocab-ipa">{term.pronunciation}</span>
                </div>
                <button
                  type="button"
                  className={`vocab-listen-btn ${isPlaying ? 'playing' : ''}`}
                  onClick={() => speakTerm(term)}
                  disabled={!supported}
                  aria-label={isPlaying ? `Stop listening to ${term.word}` : `Listen to ${term.word}`}
                  aria-pressed={isPlaying}
                >
                  {isPlaying ? <Square size={13} fill="currentColor" /> : <Volume2 size={16} />}
                  <span>{isPlaying ? 'Stop' : 'Listen'}</span>
                </button>
              </div>
              <p className="vocab-card-meaning">{term.meaning}</p>
            </article>
          )
        })}
      </div>
    </section>
  )
}
