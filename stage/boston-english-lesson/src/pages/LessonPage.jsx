import { LessonShell } from '../components/layout/LessonShell'
import { MatchingSlide } from '../components/slides/MatchingSlide'
import { DialogueFillSlide } from '../components/slides/DialogueFillSlide'
import { WarmupQuizSlide } from '../components/slides/WarmupQuizSlide'
import { VocabCardsSlide } from '../components/slides/VocabCardsSlide'
import { ResumeSortSlide } from '../components/slides/ResumeSortSlide'
import { SentenceReorderSlide } from '../components/slides/SentenceReorderSlide'
import { TitleSlide } from '../components/slides/TitleSlide'
import { lessonSlides } from '../data/lessonSlides'
import { useLessonProgress } from '../hooks/useLessonProgress'
import '../styles/lesson.css'

export function LessonPage({ isDark, onToggleTheme }) {
  const { activeSlide, goToSlide } = useLessonProgress(0, lessonSlides.length)
  const slide = lessonSlides[activeSlide]
  return <LessonShell activeSlide={activeSlide} goToSlide={goToSlide} isDark={isDark} onToggleTheme={onToggleTheme}>
    {slide.kind === 'matching' && (
      <>
        <div className="practice-heading matching-heading">
          <div>
            <span className="practice-badge">PRACTICE 1</span>
            <h1>Warm-Up</h1>
            <p>Match each complaint on the left with the most appropriate response on the right.</p>
          </div>
        </div>
        <MatchingSlide slide={slide}/>
      </>
    )}
    {slide.kind === 'dialogue' && <><div className="practice-heading dialogue-heading"><div><span className="practice-badge">{slide.practice}</span><h1>Let’s watch this video &amp; do the quiz: Restaurant Complaints</h1><p>{slide.instruction}</p></div></div><DialogueFillSlide slide={slide} onStartQuiz={() => goToSlide(activeSlide + 1)}/></>}
    {slide.kind === 'quiz' && <WarmupQuizSlide slide={slide}/>}
    {slide.kind === 'vocab' && <VocabCardsSlide slide={slide}/>}
    {slide.kind === 'resolutions' && <ResumeSortSlide slide={slide}/>}
    {slide.kind === 'reorder' && <SentenceReorderSlide slide={slide}/>}
    {slide.kind === 'title' && <TitleSlide slide={slide} onStart={() => goToSlide(activeSlide + 1)}/>}
    {slide.kind === 'placeholder' && <section className="content-card placeholder-slide"><h2>{slide.title}</h2><p>This lesson section is ready for the original Canva content.</p></section>}
  </LessonShell>
}
