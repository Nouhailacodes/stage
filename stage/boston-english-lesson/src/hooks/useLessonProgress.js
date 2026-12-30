import { useCallback, useState } from 'react'

export function useLessonProgress(initialSlide = 0, totalSlides = 7) {
  const [activeSlide, setActiveSlide] = useState(initialSlide)
  const goToSlide = useCallback((slide) => setActiveSlide(Math.max(0, Math.min(totalSlides - 1, slide))), [totalSlides])
  return { activeSlide, goToSlide, next: () => goToSlide(activeSlide + 1), previous: () => goToSlide(activeSlide - 1), totalSlides }
}
