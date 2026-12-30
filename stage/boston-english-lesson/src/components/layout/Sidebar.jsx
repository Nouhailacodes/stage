import { Check, ChevronRight, Moon, Sun, X } from 'lucide-react'
import { BostonBrand } from './BostonBrand'
import { lessonSlides } from '../../data/lessonSlides'

const activeSublabels = {
  1: 'Warm-Up',
  2: 'Listening & Dialogue',
  6: 'Sentence Reordering',
}

export function Sidebar({ active, onSelect, progress, onClose, dark, onToggleTheme }) {
  return (
    <aside className="sidebar-drawer" id="lesson-navigation" aria-label="Lesson navigation">
      <div className="sidebar-brand-row">
        <BostonBrand className="brand" />
        <button className="sidebar-close" type="button" onClick={onClose} aria-label="Close lesson menu">
          <X size={20} />
        </button>
      </div>

      <div className="sidebar-theme-row">
        <span>Appearance</span>
        <button className="theme-toggle sidebar-theme-toggle" type="button" onClick={onToggleTheme} aria-label="Toggle light and dark mode">
          <span className={!dark ? 'on' : ''}><Sun size={17} /></span>
          <span className={dark ? 'on' : ''}><Moon size={16} /></span>
        </button>
      </div>

      <div className="progress-head">
        <span>Lesson Progress</span>
        <span>{active + 1} / {lessonSlides.length}</span>
      </div>
      {progress}

      <nav className="nav-list" aria-label="Lesson slides">
        {lessonSlides.map((slide, index) => (
          <button
            key={slide.id}
            type="button"
            className={`nav-item ${active === index ? 'active' : ''}`}
            onClick={() => onSelect(index)}
            aria-current={active === index ? 'step' : undefined}
          >
            <span className="step-no">{String(index + 1).padStart(2, '0')}</span>
            <span className="nav-item-text">
              {slide.title}
              {active === index && activeSublabels[index] && <small>{activeSublabels[index]}</small>}
            </span>
            <span className="nav-arrow">{active > index ? <Check size={14} /> : <ChevronRight size={15} />}</span>
          </button>
        ))}
      </nav>
    </aside>
  )
}
