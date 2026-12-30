/* oxlint-disable react(set-state-in-effect) -- connector coordinates must follow DOM layout measurements. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CarFront, Check, Coffee, PawPrint, RotateCcw, WashingMachine, Volume2 } from 'lucide-react'
import { FeedbackBanner } from '../ui/FeedbackBanner'

const icons = { music: Volume2, paw: PawPrint, smell: Coffee, car: CarFront, washing: WashingMachine }

const shuffleResponses = (responses, complaintPairIds) => {
  const shuffled = [...responses]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const randomIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]]
  }
  const responseOrder = shuffled.map((response) => response.pairId).join('|')
  const complaintOrder = complaintPairIds.join('|')
  if (shuffled.length > 1 && responseOrder === complaintOrder) {
    return [...shuffled.slice(1), shuffled[0]]
  }
  return shuffled
}

export function MatchingSlide({ slide, onComplete }) {
  const complaintPairIds = useMemo(() => slide.complaints.map((complaint) => complaint.pairId), [slide.complaints])
  const [responses, setResponses] = useState(() => shuffleResponses(slide.responses, slide.complaints.map((complaint) => complaint.pairId)))
  const [matches, setMatches] = useState({})
  const [selectedLeftId, setSelectedLeftId] = useState(null)
  const [statusByPairId, setStatusByPairId] = useState({})
  const [submitted, setSubmitted] = useState(false)
  const [elapsedSeconds, setElapsedSeconds] = useState(0)
  const [timerStarted, setTimerStarted] = useState(false)
  const [lines, setLines] = useState([])
  const boardRef = useRef(null)
  const leftDotRefs = useRef({})
  const rightDotRefs = useRef({})

  const responseByPairId = useMemo(() => new Map(responses.map((response) => [response.pairId, response])), [responses])
  const matchedCount = Object.keys(matches).length
  const total = slide.complaints.length
  const score = useMemo(() => slide.complaints.reduce((count, complaint) => count + (statusByPairId[complaint.pairId] === 'correct' ? 1 : 0), 0), [slide.complaints, statusByPairId])
  const formattedTime = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:${String(elapsedSeconds % 60).padStart(2, '0')}`

  const evaluate = useCallback(() => {
    const nextStatus = slide.complaints.reduce((result, complaint) => {
      const matchedResponseId = matches[complaint.pairId]
      const matchedResponse = responseByPairId.get(matchedResponseId)
      result[complaint.pairId] = matchedResponse && complaint.pairId === matchedResponse.pairId ? 'correct' : 'incorrect'
      return result
    }, {})
    const nextScore = Object.values(nextStatus).filter((status) => status === 'correct').length
    return { nextStatus, nextScore }
  }, [matches, responseByPairId, slide.complaints])

  const handleSubmit = useCallback(() => {
    if (submitted) return
    setTimerStarted(true)
    const { nextStatus, nextScore } = evaluate()
    setStatusByPairId(nextStatus)
    setSubmitted(true)
    setSelectedLeftId(null)
    onComplete?.({ slideId: slide.id, score: nextScore, total, autoSubmitted: false })
  }, [evaluate, onComplete, slide.id, submitted, total])

  useEffect(() => {
    if (!timerStarted || submitted) return undefined
    const timer = window.setInterval(() => setElapsedSeconds((current) => current + 1), 1000)
    return () => window.clearInterval(timer)
  }, [submitted, timerStarted])

  const updateLines = useCallback(() => {
    const board = boardRef.current
    if (!board) return
    const boardRect = board.getBoundingClientRect()
    const nextLines = Object.entries(matches).flatMap(([leftPairId, rightPairId]) => {
      const leftDot = leftDotRefs.current[leftPairId]
      const rightDot = rightDotRefs.current[rightPairId]
      if (!leftDot || !rightDot) return []
      const leftRect = leftDot.getBoundingClientRect()
      const rightRect = rightDot.getBoundingClientRect()
      return [{
        id: `${leftPairId}-${rightPairId}`,
        x1: leftRect.left + leftRect.width / 2 - boardRect.left,
        y1: leftRect.top + leftRect.height / 2 - boardRect.top,
        x2: rightRect.left + rightRect.width / 2 - boardRect.left,
        y2: rightRect.top + rightRect.height / 2 - boardRect.top,
        status: statusByPairId[leftPairId] || 'pending',
      }]
    })
    // SVG geometry is derived from live DOM measurements after layout.
    // oxlint-disable-next-line react(set-state-in-effect)
    setLines(nextLines)
  }, [matches, statusByPairId])

  useEffect(() => {
    // The measurement pass intentionally synchronizes SVG geometry with the rendered DOM.
    // oxlint-disable-next-line react(set-state-in-effect)
    updateLines()
    const rafId = window.requestAnimationFrame(updateLines)
    const board = boardRef.current
    if (!board) return () => window.cancelAnimationFrame(rafId)
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(updateLines) : null
    observer?.observe(board)
    window.addEventListener('resize', updateLines)
    return () => {
      window.cancelAnimationFrame(rafId)
      observer?.disconnect()
      window.removeEventListener('resize', updateLines)
    }
  }, [updateLines, responses])

  const assignResponse = (responsePairId) => {
    if (submitted || !selectedLeftId) return
    setTimerStarted(true)
    setMatches((current) => {
      const next = { ...current }
      Object.entries(next).forEach(([complaintPairId, existingResponseId]) => {
        if (existingResponseId === responsePairId && complaintPairId !== selectedLeftId) delete next[complaintPairId]
      })
      next[selectedLeftId] = responsePairId
      return next
    })
    setSelectedLeftId(null)
    setStatusByPairId({})
  }

  const selectResponse = (responsePairId) => {
    if (submitted) return
    setTimerStarted(true)
    if (selectedLeftId) {
      assignResponse(responsePairId)
      return
    }
    const linkedComplaintId = Object.entries(matches).find(([, responseId]) => responseId === responsePairId)?.[0]
    if (linkedComplaintId) {
      setMatches((current) => { const next = { ...current }; delete next[linkedComplaintId]; return next })
      setStatusByPairId({})
    }
  }

  const handleCheck = () => {
    setTimerStarted(true)
    setStatusByPairId(evaluate().nextStatus)
  }

  const selectComplaint = (pairId) => {
    setTimerStarted(true)
    setSelectedLeftId((current) => current === pairId ? null : pairId)
  }

  const handleReset = () => {
    setMatches({})
    setSelectedLeftId(null)
    setStatusByPairId({})
    setSubmitted(false)
    setElapsedSeconds(0)
    setTimerStarted(false)
    setResponses(shuffleResponses(slide.responses, complaintPairIds))
  }

  return <section className="matching-card" aria-labelledby="matching-title">
    <div className="matching-card-head"><h2 id="matching-title">{slide.activityTitle}</h2><div className="matching-tools"><span className="timer-badge">◴ <strong>{formattedTime}</strong></span><span className="matched-badge">Matched: {matchedCount}/{total}</span><span className="score-badge">Score: {score}/{total}</span><button className="reset-button" onClick={handleReset} aria-label="Reset answers"><RotateCcw size={18}/></button></div></div>
    <p className="matching-instruction">Click or drag a complaint, then select its matching response.</p>
    <div className="matching-board" ref={boardRef}>
      <svg className="matching-connectors" aria-hidden="true">
        <defs>
          <marker id="matching-arrowhead-pending" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="#7aa1d4"/></marker>
          <marker id="matching-arrowhead-correct" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="#10b981"/></marker>
          <marker id="matching-arrowhead-incorrect" markerWidth="8" markerHeight="8" refX="7" refY="3.5" orient="auto"><path d="M0,0 L7,3.5 L0,7 z" fill="#ef4444"/></marker>
        </defs>
        {lines.map((line) => <line key={line.id} x1={line.x1} y1={line.y1} x2={line.x2} y2={line.y2} className={`arrow-line arrow-${line.status}`} markerEnd={`url(#matching-arrowhead-${line.status})`}/>)}
      </svg>
      <section className="matching-step complaints-step">
        <h3 className="matching-step-title">1. Select Complaint:</h3>
        <div className="complaints-column">{slide.complaints.map((complaint, index) => { const Icon = icons[complaint.icon] || Volume2; const status = statusByPairId[complaint.pairId]; const isMatched = Boolean(matches[complaint.pairId]); return <button key={complaint.pairId} disabled={submitted} draggable={!submitted} onDragStart={() => { setTimerStarted(true); setSelectedLeftId(complaint.pairId) }} className={`complaint-tile tile-${complaint.color} ${selectedLeftId === complaint.pairId ? 'selected' : ''} ${status === 'correct' ? 'is-correct' : ''} ${status === 'incorrect' ? 'is-wrong' : ''}`} onClick={() => selectComplaint(complaint.pairId)} aria-pressed={selectedLeftId === complaint.pairId}><span className="tile-icon"><Icon size={25}/></span><span>{complaint.text}</span>{isMatched && <span className={`pair-badge pair-badge-${complaint.color}`} aria-label={`Matched pair ${index + 1}`}>{index + 1}</span>}<span className="connector-dot" ref={(node) => { leftDotRefs.current[complaint.pairId] = node }}/></button> })}</div>
      </section>
      <section className="matching-step responses-step">
        <h3 className="matching-step-title">2. Match with Response:</h3>
        <div className="responses-column">{responses.map((response) => { const linkedComplaintId = Object.entries(matches).find(([, responseId]) => responseId === response.pairId)?.[0]; const linkedIndex = linkedComplaintId ? slide.complaints.findIndex((item) => item.pairId === linkedComplaintId) : -1; const linkedComplaint = linkedIndex >= 0 ? slide.complaints[linkedIndex] : null; const status = linkedComplaintId ? statusByPairId[linkedComplaintId] : null; return <button key={response.pairId} disabled={submitted} onDragOver={(event) => event.preventDefault()} onDrop={() => assignResponse(response.pairId)} className={`response-tile ${linkedComplaintId ? 'matched' : ''} ${status === 'correct' ? 'is-correct' : ''} ${status === 'incorrect' ? 'is-wrong' : ''}`} onClick={() => selectResponse(response.pairId)} aria-pressed={Boolean(linkedComplaintId)}><span className="response-dot" ref={(node) => { rightDotRefs.current[response.pairId] = node }}>{status === 'correct' ? <Check size={17}/> : ''}</span><span>{response.text}</span>{linkedComplaint && <span className={`pair-badge pair-badge-${linkedComplaint.color}`} aria-label={`Matched pair ${linkedIndex + 1}`}>{linkedIndex + 1}</span>}{status === 'correct' && <em>✓ Correct</em>}</button> })}</div>
      </section>
    </div>
    {statusByPairId && Object.keys(statusByPairId).length > 0 && <FeedbackBanner type={score === total ? 'success' : 'error'}>{submitted ? `Submitted: ${score}/${total}.` : score === total ? 'Perfect! All answers are correct.' : `${score} of ${total} answers are correct. You can keep editing and check again.`}</FeedbackBanner>}
    <div className="matching-actions"><button className="action-button action-check" onClick={handleCheck} disabled={submitted || !matchedCount}>Check Answers</button><button className="action-button action-submit" onClick={handleSubmit} disabled={submitted || !matchedCount}>Submit Answers</button></div>
  </section>
}
