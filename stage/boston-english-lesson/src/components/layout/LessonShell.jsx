import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react'
import { Navbar } from './Navbar'
import { Sidebar } from './Sidebar'
import { ProgressBar } from './ProgressBar'
import { lessonSlides } from '../../data/lessonSlides'

export function LessonShell({ activeSlide, goToSlide, isDark, onToggleTheme, children }) {
  const current = lessonSlides[activeSlide]
  const nextSlide = lessonSlides[activeSlide + 1]
  const [menuOpen, setMenuOpen] = useState(false)
  const navigate = (slide) => {
    goToSlide(slide)
    setMenuOpen(false)
  }

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }, [activeSlide])

  useEffect(() => {
    if (!menuOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setMenuOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [menuOpen])

  return (
    <div className={`app-shell ${isDark ? 'dark' : ''} ${menuOpen ? 'sidebar-open' : ''}`}>
      <Navbar
        dark={isDark}
        onToggleTheme={onToggleTheme}
        activeSlide={activeSlide}
        totalSlides={lessonSlides.length}
        onSelect={navigate}
        menuOpen={menuOpen}
        onMenu={() => setMenuOpen(true)}
      />

      <Sidebar
        active={activeSlide}
        onSelect={navigate}
        onClose={() => setMenuOpen(false)}
        progress={<ProgressBar current={activeSlide + 1} total={lessonSlides.length} />}
        dark={isDark}
        onToggleTheme={onToggleTheme}
      />
      {menuOpen && (
        <button
          className="sidebar-backdrop"
          type="button"
          onClick={() => setMenuOpen(false)}
          aria-label="Close lesson menu"
        />
      )}

      <main className="lesson-stage" data-slide={current.kind}>
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSlide}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22 }}
          >
            {children}
          </motion.div>
        </AnimatePresence>

        <footer className="bottom-nav">
          <button
            type="button"
            className="nav-button"
            onClick={() => navigate(activeSlide - 1)}
            disabled={activeSlide === 0}
          >
            <ArrowLeft size={19} />
            <span>Previous</span>
          </button>

          <div className="bottom-nav-center">
            <div className="dots" aria-label="Slide pagination">
              {lessonSlides.map((slide, index) => (
                <button
                  key={slide.id}
                  type="button"
                  className={`dot ${activeSlide === index ? 'active' : ''}`}
                  onClick={() => navigate(index)}
                  aria-label={`Go to slide ${index + 1}: ${slide.shortTitle}`}
                  aria-current={activeSlide === index ? 'step' : undefined}
                />
              ))}
            </div>
            <span className="bottom-step-label">
              Step {activeSlide + 1} of {lessonSlides.length}
            </span>
          </div>

          <button
            type="button"
            className="nav-button next"
            onClick={() => navigate(activeSlide + 1)}
            disabled={!nextSlide}
          >
            {nextSlide ? (
              <>
                <span className="desktop-nav-label">Next: {nextSlide.shortTitle}</span>
                <span className="mobile-nav-label">Next</span>
                <ArrowRight size={19} />
              </>
            ) : (
              <>
                <CheckCircle2 size={19} />
                <span className="desktop-nav-label">Lesson Complete</span>
                <span className="mobile-nav-label">Done</span>
              </>
            )}
          </button>
        </footer>
      </main>
    </div>
  )
}
