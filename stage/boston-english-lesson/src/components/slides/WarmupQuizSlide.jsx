import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, Check, RotateCcw } from 'lucide-react'
import { FeedbackBanner } from '../ui/FeedbackBanner'

const normalize = (value) => value.trim().toLowerCase()

export function WarmupQuizSlide({ slide }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [answers, setAnswers] = useState({})
  const [statusByQuestionId, setStatusByQuestionId] = useState({})
  const [completed, setCompleted] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [timerStarted, setTimerStarted] = useState(false)
  const question = slide.questions[currentIndex]
  const total = slide.questions.length
  const currentAnswer = answers[question.id] || ''
  const currentStatus = statusByQuestionId[question.id]
  const remainingQuestions = slide.questions.slice(currentIndex + 1)
  const score = useMemo(() => Object.values(statusByQuestionId).filter((status) => status === 'correct').length, [statusByQuestionId])
  const answeredCount = Object.keys(statusByQuestionId).length
  const formattedTime = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:${String(elapsedSeconds % 60).padStart(2, '0')}`

  useEffect(() => {
    if (!timerStarted || completed) return undefined
    const timer = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000)
    return () => window.clearInterval(timer)
  }, [completed, timerStarted])

  const selectAnswer = (answer) => {
    if (currentStatus) return
    setTimerStarted(true)
    setAnswers((current) => ({ ...current, [question.id]: answer }))
  }
  const checkAnswer = () => {
    if (!currentAnswer || currentStatus) return
    setTimerStarted(true)
    const isCorrect = normalize(currentAnswer) === normalize(question.answer)
    setStatusByQuestionId((current) => ({ ...current, [question.id]: isCorrect ? 'correct' : 'incorrect' }))
  }
  const nextQuestion = () => {
    if (!currentStatus) return
    if (currentIndex === total - 1) setCompleted(true)
    else setCurrentIndex((current) => current + 1)
  }
  const handleReset = () => {
    setCurrentIndex(0)
    setAnswers({})
    setStatusByQuestionId({})
    setCompleted(false)
    setElapsedSeconds(0)
    setTimerStarted(false)
  }
  const handleInputKeyDown = (event) => {
    if (event.key !== 'Enter') return
    event.preventDefault()
    if (!currentStatus && currentAnswer.trim()) checkAnswer()
    else if (currentStatus) nextQuestion()
  }
  const renderAnswerControl = () => {
    if (question.type === 'fill-in') return <div className="quiz-input-wrap"><input value={currentAnswer} disabled={Boolean(currentStatus)} onChange={(event) => selectAnswer(event.target.value)} onKeyDown={handleInputKeyDown} placeholder="Type your answer..." aria-label="Your answer"/></div>
    return <div className="quiz-options">{question.options.map((option) => <button key={option} disabled={Boolean(currentStatus)} className={`quiz-option ${currentAnswer === option ? 'selected' : ''} ${currentStatus && normalize(option) === normalize(question.answer) ? 'correct' : ''} ${currentStatus === 'incorrect' && currentAnswer === option ? 'incorrect' : ''}`} onClick={() => selectAnswer(option)}><span className="quiz-radio">{currentAnswer === option && <Check size={15}/>}</span><span>{option}</span></button>)}</div>
  }

  return <div className="quiz-page">
    <div className="practice-heading quiz-heading"><div><span className="practice-badge">{slide.practice}</span><h1>Video Comprehension Quiz: Restaurant Complaints</h1><p>{slide.instruction}</p></div><div className="timer-badge">◴ <strong>{formattedTime}</strong></div></div>
    <section className="quiz-card-shell">
      <div className="quiz-topline">
        <strong>Question {currentIndex + 1} of {total}</strong>
        <div className="quiz-stepper">{slide.questions.map((item, index) => <button key={item.id} className={`${index === currentIndex && !completed ? 'active' : ''} ${statusByQuestionId[item.id] || ''}`} onClick={() => { if (statusByQuestionId[item.id]) { setCompleted(false); setCurrentIndex(index) } }} aria-label={`Question ${index + 1}`}>{index + 1}</button>)}</div>
        <strong>Score: {score}/{total}</strong>
      </div>
      {completed ? <div className="quiz-summary"><FeedbackBanner type={score === total ? 'success' : 'info'}>{score === total ? `Excellent! You scored ${score}/${total}.` : `Quiz complete. You scored ${score}/${total}.`}</FeedbackBanner><h2>Video Comprehension Quiz Complete</h2><p>You answered all {total} questions.</p><button type="button" className="action-button quiz-retake-button" onClick={handleReset}><RotateCcw size={16}/>Retake Quiz</button></div> : <>
        <div className="quiz-body">
          <h2>{question.part}</h2>
          <div className="quiz-question-card">
            <h3>Question {currentIndex + 1}: {question.question}</h3>
            {renderAnswerControl()}
          </div>
        </div>
        {currentStatus && <FeedbackBanner type={currentStatus === 'correct' ? 'success' : 'error'}>{currentStatus === 'correct' ? 'Correct answer!' : `Not quite. The correct answer is “${question.answer}”.`}</FeedbackBanner>}
        <div className="quiz-actions">
          <button className="action-button" onClick={checkAnswer} disabled={!currentAnswer || Boolean(currentStatus)}>Check Answer</button>
          <button className="action-button action-next" onClick={nextQuestion} disabled={!currentStatus}>{currentIndex === total - 1 ? 'See Results' : 'Next Question'}<ArrowRight size={17}/></button>
          <span className="quiz-progress-note">Answered: {answeredCount}/{total} · Remaining: {total - answeredCount}</span>
        </div>
      </>}
    </section>
    {!completed && remainingQuestions.length > 0 && <div className="quiz-preview">
      <strong>Preview ({remainingQuestions.length} Remaining Sections):</strong>
      <ul>{remainingQuestions.map((item, index) => <li key={item.id}>{currentIndex + index + 2}. {item.question} ({item.type === 'multiple-choice' ? 'Multiple Choice' : item.type === 'fill-in' ? 'Completion' : 'T/F'})</li>)}</ul>
    </div>}
  </div>
}
