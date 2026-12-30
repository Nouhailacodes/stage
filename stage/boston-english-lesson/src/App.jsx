import { useEffect, useState } from 'react'
import { LessonPage } from './pages/LessonPage'
import './App.css'

const THEME_STORAGE_KEY = 'boston-lesson-theme'

function readInitialTheme() {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark'
  } catch {
    return false
  }
}

function App() {
  const [isDark, setIsDark] = useState(readInitialTheme)

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light')
    } catch {
      // Ignore storage errors (e.g. private browsing restrictions).
    }
  }, [isDark])

  return <LessonPage isDark={isDark} onToggleTheme={() => setIsDark((value) => !value)} />
}

export default App
