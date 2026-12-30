export function ProgressBar({ current, total }) {
  return <div className="progress-track" aria-label={`Lesson progress ${current} of ${total}`}><div className="progress-fill" style={{ width: `${(current / total) * 100}%` }} /></div>
}
