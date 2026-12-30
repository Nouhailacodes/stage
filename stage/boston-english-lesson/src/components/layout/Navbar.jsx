import { useEffect, useRef } from 'react'
import { Check, Menu, Moon, Sun } from 'lucide-react'
import { BostonBrand } from './BostonBrand'
import { lessonSlides } from '../../data/lessonSlides'

export function Navbar({ dark, onToggleTheme, activeSlide, totalSlides, onSelect, menuOpen, onMenu }) {
  const progressPct = Math.round(((activeSlide + 1) / totalSlides) * 100)
  const activeStepRef = useRef(null)

  useEffect(() => {
    activeStepRef.current?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
  }, [activeSlide])

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <div className="topbar-left">
          <BostonBrand className="brand-header" />
          <span className="header-divider" aria-hidden="true" />
          <span className="lesson-pill">Lesson 2 · Restaurant Complaints</span>
        </div>

        <div className="top-actions">
          <a
            className="school-cta"
            href="https://bostonenglishcenter.com/teaching-material?source=free-36-lessons&lesson=my-information-and-my-resume&slide=3"
          >
            Start Your School
          </a>
          <button
            type="button"
            className="theme-toggle"
            onClick={onToggleTheme}
            aria-label="Toggle light and dark mode"
          >
            <span className={!dark ? 'on' : ''}><Sun size={18} /></span>
            <span className={dark ? 'on' : ''}><Moon size={17} /></span>
          </button>
          <button
            type="button"
            className="menu-trigger"
            onClick={onMenu}
            aria-label="Open all lesson steps"
            aria-expanded={menuOpen}
            aria-controls="lesson-navigation"
          >
            <Menu size={19} />
            <span>Steps</span>
          </button>
        </div>
      </div>

      <nav className="step-rail" aria-label="Lesson steps">
        {lessonSlides.map((slide, index) => {
          const isCurrent = activeSlide === index
          const isDone = activeSlide > index
          return (
            <button
              key={slide.id}
              ref={isCurrent ? activeStepRef : null}
              type="button"
              className={`step-pill ${isCurrent ? 'active' : ''} ${isDone ? 'done' : ''}`}
              onClick={() => onSelect(index)}
              aria-current={isCurrent ? 'step' : undefined}
            >
              <span className="step-pill-num">
                {isDone ? <Check size={13} strokeWidth={3} /> : index + 1}
              </span>
              <span className="step-pill-label">{slide.shortTitle}</span>
            </button>
          )
        })}
      </nav>

      <div className="top-progress-track" aria-label={`Lesson progress ${progressPct}%`}>
        <div className="top-progress-fill" style={{ width: `${progressPct}%` }} />
      </div>
    </header>
  )
}
