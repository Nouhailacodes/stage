import { ArrowRight, Check, Utensils } from 'lucide-react'
import { useState } from 'react'
import restaurantFallback from '../../assets/images/restaurant-complaint-fallback.svg'

export function TitleSlide({ slide, onStart }) {
  const [selectedChoice, setSelectedChoice] = useState(null)
  const [imageFailed, setImageFailed] = useState(false)
  const selectedAnswer = slide.warmup.choices.find((choice) => choice.id === selectedChoice)

  return (
    <section className="introduction-page">
      <header className="introduction-heading">
        <div className="introduction-heading-copy">
          <span className="practice-badge">{slide.practice}</span>
          <h1>{slide.heading}</h1>
          <p>{slide.description}</p>
        </div>
        {(slide.level || slide.unit) && (
          <div className="introduction-badges">
            {slide.level && <span className="level-badge">{slide.level}</span>}
            {slide.unit && <span className="unit-badge">{slide.unit}</span>}
          </div>
        )}
      </header>

      <article className="introduction-card">
        <div className="introduction-hero">
          <div className="introduction-hero-copy">
            <span className="lesson-label">{slide.lessonLabel}</span>
            <h2>{slide.heroTitle}</h2>
            <p>{slide.heroDescription}</p>
            <button className="start-lesson-button" type="button" onClick={onStart}>
              Start Lesson
              <ArrowRight size={20} />
            </button>
          </div>
          <div className="introduction-art">
            <img
              src={imageFailed ? restaurantFallback : '/img.jpeg'}
              alt="A restaurant customer discussing a meal with a waiter"
              onError={() => setImageFailed(true)}
            />
          </div>
        </div>

        <div className="introduction-divider" />

        <div className="introduction-sections">
          <section className="introduction-panel warmup-panel" aria-labelledby="warmup-title">
            <h2 id="warmup-title"><Utensils size={20} />{slide.warmup.title}</h2>
            <p className="warmup-question"><span aria-hidden="true">🍲</span>{slide.warmup.question}</p>
            <div className="warmup-choices" role="group" aria-label={slide.warmup.question}>
              {slide.warmup.choices.map((choice) => (
                <button
                  key={choice.id}
                  type="button"
                  className={`warmup-choice ${selectedChoice === choice.id ? 'selected' : ''}`}
                  onClick={() => setSelectedChoice(choice.id)}
                  aria-pressed={selectedChoice === choice.id}
                >
                  <span className="choice-indicator">{selectedChoice === choice.id && <Check size={14} strokeWidth={3} />}</span>
                  <span>{choice.label}</span>
                </button>
              ))}
            </div>
            {selectedAnswer && <p className="warmup-feedback" role="status">{selectedAnswer.feedback}</p>}
          </section>

          <section className="introduction-panel objectives-panel" aria-labelledby="objectives-title">
            <h2 id="objectives-title">{slide.objectivesTitle}</h2>
            <p className="objectives-intro">{slide.objectivesIntro}</p>
            <ol className="objectives-list">
              {slide.objectives.map((objective, index) => (
                <li key={objective}>
                  <span className="objective-num" aria-hidden="true">{index + 1}</span>
                  <span>{objective}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </article>
    </section>
  )
}
