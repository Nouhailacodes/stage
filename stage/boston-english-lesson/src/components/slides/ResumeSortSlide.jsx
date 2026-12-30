import { Check, CircleUserRound, Square, Volume2, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { useSpeech } from '../../hooks/useSpeech'

export function ResumeSortSlide({ slide }) {
  const { speak, speakMany, cancel, supported } = useSpeech()
  const [activeAudioId, setActiveAudioId] = useState(null)
  const [activeSceneId, setActiveSceneId] = useState(null)

  const listenExpression = (id, text) => {
    if (!supported) return
    if (activeAudioId === id && !activeSceneId) {
      cancel()
      setActiveAudioId(null)
      return
    }
    setActiveSceneId(null)
    setActiveAudioId(id)
    speak(text, () => setActiveAudioId((current) => (current === id ? null : current)))
  }

  const toggleScene = (scene) => {
    if (!supported) return
    if (activeSceneId === scene.id) {
      cancel()
      setActiveSceneId(null)
      setActiveAudioId(null)
      return
    }
    setActiveSceneId(scene.id)
    speakMany(
      [`${scene.title}. ${scene.subtitle}`, ...scene.expressions],
      () => {
        setActiveSceneId(null)
        setActiveAudioId(null)
      },
      (_, index) => setActiveAudioId(index === 0 ? `${scene.id}-scene` : `${scene.id}-${index - 1}-audio`),
    )
  }

  useEffect(() => () => cancel(), [cancel])

  return (
    <section className="resolutions-page">
      <div className="practice-heading resolutions-heading">
        <div>
          <span className="practice-badge">{slide.practice}</span>
          <h1>Apologies in a Restaurant: Complaints &amp; Resolutions</h1>
          <p>{slide.instruction}</p>
        </div>
      </div>

      <div className="resolution-grid">
        {slide.scenes.map((scene) => {
          const isScenePlaying = activeSceneId === scene.id
          return (
            <article className={`resolution-card resolution-${scene.color}`} key={scene.id}>
              <header className="resolution-card-head">
                <span className="resolution-icon">
                  {scene.color === 'crimson' ? <CircleUserRound size={20} /> : scene.color === 'emerald' ? <Check size={20} /> : <X size={20} />}
                </span>
                <div>
                  <h2>{scene.title}</h2>
                  <p>{scene.subtitle}</p>
                </div>
              </header>

              <div className="scene-visual">
                <img
                  src={scene.image}
                  alt={`Restaurant conversation: ${scene.title}`}
                  onError={(event) => {
                    event.currentTarget.style.display = 'none'
                    event.currentTarget.nextElementSibling.style.display = 'grid'
                  }}
                />
                <span className="scene-fallback">{scene.fallback}</span>
                <button
                  type="button"
                  className={`listen-scene ${isScenePlaying ? 'listening' : ''}`}
                  onClick={() => toggleScene(scene)}
                  disabled={!supported}
                  aria-label={isScenePlaying ? `Stop listening to scene: ${scene.title}` : `Listen to scene: ${scene.title}`}
                  aria-pressed={isScenePlaying}
                >
                  {isScenePlaying ? <Square size={14} fill="currentColor" /> : <Volume2 size={16} />}
                  {isScenePlaying ? 'Stop Scene' : 'Listen to Scene'}
                </button>
              </div>

              <div className="expressions">
                <h3>Tap any phrase to listen</h3>
                <ul className="expression-list">
                  {scene.expressions.map((phrase, phraseIndex) => {
                    const audioId = `${scene.id}-${phraseIndex}-audio`
                    const isPlaying = activeAudioId === audioId
                    return (
                      <li key={audioId}>
                        <button
                          type="button"
                          className={`expression-listen-row ${isPlaying ? 'speaking' : ''}`}
                          onClick={() => listenExpression(audioId, phrase)}
                          disabled={!supported}
                          aria-label={isPlaying ? `Stop listening to: ${phrase}` : `Listen to: ${phrase}`}
                          aria-pressed={isPlaying}
                        >
                          <span className="expression-bullet" aria-hidden="true">•</span>
                          <span className="expression-text">{phrase}</span>
                          <span className="expression-audio-icon" aria-hidden="true">
                            {isPlaying ? <Square size={13} fill="currentColor" /> : <Volume2 size={16} />}
                          </span>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </div>
            </article>
          )
        })}
      </div>
    </section>
  )
}
