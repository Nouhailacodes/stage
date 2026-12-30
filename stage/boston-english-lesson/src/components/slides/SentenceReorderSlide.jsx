import { RotateCcw } from 'lucide-react'
import { useMemo, useRef, useState } from 'react'
import { FeedbackBanner } from '../ui/FeedbackBanner'

const shuffle = (items) => {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]]
  }
  if (shuffled.length > 1 && shuffled.every((item, index) => item === items[index])) {
    return [...shuffled.slice(1), shuffled[0]]
  }
  return shuffled
}

export function SentenceReorderSlide({ slide }) {
  const [activeSentence, setActiveSentence] = useState(0)
  const [wordOrderBySentence, setWordOrderBySentence] = useState(() => slide.sentences.map((sentence, sentenceIndex) => shuffle(sentence.split(' ').map((_, wordIndex) => `${sentenceIndex}:${wordIndex}`))))
  const [answerBySentence, setAnswerBySentence] = useState(() => slide.sentences.map(() => []))
  const [checkedBySentence, setCheckedBySentence] = useState(() => slide.sentences.map(() => null))
  const [submittedBySentence, setSubmittedBySentence] = useState(() => slide.sentences.map(() => false))
  const [complete, setComplete] = useState(false)
  const draggedWordRef = useRef(null)

  const sentence = slide.sentences[activeSentence]
  const words = useMemo(() => sentence.split(' '), [sentence])
  const tokens = useMemo(() => words.map((text, wordIndex) => ({ id: `${activeSentence}:${wordIndex}`, text })), [activeSentence, words])
  const tokenById = useMemo(() => new Map(tokens.map((token) => [token.id, token])), [tokens])
  const answer = answerBySentence[activeSentence]
  const wordOrder = wordOrderBySentence[activeSentence]
  const unplacedWords = wordOrder.filter((id) => !answer.includes(id))
  const isSubmitted = submittedBySentence[activeSentence]
  const isCorrect = answer.length === tokens.length && answer.every((id, index) => tokenById.get(id)?.text === tokens[index].text)
  const score = checkedBySentence.filter(Boolean).length

  const updateAnswer = (nextAnswer) => {
    if (isSubmitted) return
    setAnswerBySentence((current) => current.map((items, index) => index === activeSentence ? nextAnswer(items) : items))
    setCheckedBySentence((current) => current.map((status, index) => index === activeSentence ? null : status))
  }

  const placeWord = (wordId, destinationIndex = answer.length) => {
    if (isSubmitted || !tokenById.has(wordId)) return
    updateAnswer((current) => {
      const next = [...current]
      const previousIndex = next.indexOf(wordId)
      let insertionIndex = destinationIndex
      if (previousIndex !== -1) {
        next.splice(previousIndex, 1)
        if (previousIndex < insertionIndex) insertionIndex -= 1
      }
      next.splice(Math.min(insertionIndex, next.length), 0, wordId)
      return next
    })
  }

  const returnWord = (wordId) => {
    if (isSubmitted) return
    updateAnswer((current) => current.filter((id) => id !== wordId))
  }

  const readDraggedWord = (event) => event.dataTransfer.getData('text/plain') || draggedWordRef.current
  const handleDragStart = (event, wordId) => {
    draggedWordRef.current = wordId
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('text/plain', wordId)
  }
  const handleDropOnAnswer = (event, destinationIndex) => {
    event.preventDefault()
    event.stopPropagation()
    placeWord(readDraggedWord(event), destinationIndex)
    draggedWordRef.current = null
  }

  const handleCheck = () => {
    if (isSubmitted) return
    setCheckedBySentence((current) => current.map((status, index) => index === activeSentence ? isCorrect : status))
  }

  const handleSubmit = () => {
    if (!isCorrect || checkedBySentence[activeSentence] !== true || isSubmitted) return
    const nextSubmitted = submittedBySentence.map((status, index) => index === activeSentence ? true : status)
    setSubmittedBySentence(nextSubmitted)
    if (nextSubmitted.every(Boolean)) {
      setComplete(true)
      return
    }
    const nextUnsubmitted = Array.from({ length: slide.sentences.length }, (_, offset) => (activeSentence + offset + 1) % slide.sentences.length)
      .find((index) => !nextSubmitted[index])
    if (nextUnsubmitted !== undefined) setActiveSentence(nextUnsubmitted)
  }

  const handleReset = () => {
    setAnswerBySentence((current) => current.map((items, index) => index === activeSentence ? [] : items))
    setWordOrderBySentence((current) => current.map((order, index) => index === activeSentence ? shuffle(tokens.map((token) => token.id)) : order))
    setCheckedBySentence((current) => current.map((status, index) => index === activeSentence ? null : status))
    setSubmittedBySentence((current) => current.map((status, index) => index === activeSentence ? false : status))
    setComplete(false)
  }

  const handleResetAll = () => {
    setActiveSentence(0)
    setWordOrderBySentence(slide.sentences.map((item, sentenceIndex) => shuffle(item.split(' ').map((_, wordIndex) => `${sentenceIndex}:${wordIndex}`))))
    setAnswerBySentence(slide.sentences.map(() => []))
    setCheckedBySentence(slide.sentences.map(() => null))
    setSubmittedBySentence(slide.sentences.map(() => false))
    setComplete(false)
  }

  return <section className="sentence-reorder-page">
    <div className="practice-heading reorder-heading">
      <div><span className="practice-badge">{slide.practice}</span><h1>Reorder the Sentences: Restaurant Complaints</h1><p>Drag or click the word tiles to build the correct complaint sentence on one line.</p></div>
    </div>
    <article className="sentence-reorder-card" aria-labelledby="reorder-title">
      <header className="reorder-topline">
        <h2 id="reorder-title">Sentence {activeSentence + 1} of {slide.sentences.length}</h2>
        <nav className="reorder-stepper" aria-label="Choose a sentence">
          {slide.sentences.map((_, index) => <button key={index} type="button" className={`${index === activeSentence ? 'active' : ''} ${submittedBySentence[index] ? 'submitted' : ''}`} onClick={() => setActiveSentence(index)} aria-label={`Sentence ${index + 1}${submittedBySentence[index] ? ', submitted' : ''}`} aria-current={index === activeSentence ? 'step' : undefined}>{index + 1}</button>)}
        </nav>
        <strong className="reorder-score">Score: {score}/{slide.sentences.length}</strong>
      </header>

      <div className="reorder-content">
        <div className="reorder-prompt">
          <h3>Arrange the words to make a correct complaint:</h3>
        </div>
        <div className="reorder-answer-area" onDragOver={(event) => event.preventDefault()} onDrop={(event) => handleDropOnAnswer(event, answer.length)}>
          <span className="reorder-area-label">Drag words here to form the sentence:</span>
          <div className="reorder-answer-line" aria-label="Your sentence">
            {answer.map((wordId, index) => {
              const token = tokenById.get(wordId)
              if (!token) return null
              return <button key={wordId} type="button" className="word-tile answer-tile" draggable={!isSubmitted} onDragStart={(event) => handleDragStart(event, wordId)} onDragOver={(event) => event.preventDefault()} onDrop={(event) => handleDropOnAnswer(event, index)} onClick={() => returnWord(wordId)} aria-label={`Remove ${token.text}`}>{token.text}</button>
            })}
            {answer.length === 0 && <span className="answer-placeholder">Drop or click words to begin</span>}
          </div>
        </div>
        <div className="reorder-word-bank" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); returnWord(readDraggedWord(event)); draggedWordRef.current = null }}>
          <strong>Unplaced word tiles</strong>
          <div className="reorder-tiles">
            {unplacedWords.map((wordId) => {
              const token = tokenById.get(wordId)
              if (!token) return null
              return <button key={wordId} type="button" className="word-tile" draggable={!isSubmitted} onDragStart={(event) => handleDragStart(event, wordId)} onClick={() => placeWord(wordId)}>{token.text}</button>
            })}
          </div>
        </div>
        {complete ? <FeedbackBanner type="success">Lesson complete! You scored {score}/{slide.sentences.length}.</FeedbackBanner> : checkedBySentence[activeSentence] !== null && <FeedbackBanner type={checkedBySentence[activeSentence] ? 'success' : 'error'}>{checkedBySentence[activeSentence] ? 'Correct! Your sentence is in the right order.' : 'Not quite. Rearrange the tiles and check again.'}</FeedbackBanner>}
      </div>
      <footer className="reorder-actions">
        <button type="button" className="reorder-reset" onClick={complete ? handleResetAll : handleReset}><RotateCcw size={17}/>{complete ? 'Practice All Again' : 'Reset'}</button>
        <div>
          <button type="button" className="action-button action-check" onClick={handleCheck} disabled={isSubmitted || answer.length !== tokens.length}>Check Answer</button>
          <button type="button" className="action-button action-submit" onClick={handleSubmit} disabled={isSubmitted || checkedBySentence[activeSentence] !== true}>Submit Sentence</button>
        </div>
      </footer>
    </article>
  </section>
}
