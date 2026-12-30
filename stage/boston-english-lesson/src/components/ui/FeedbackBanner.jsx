import { CheckCircle2, Info, XCircle } from 'lucide-react'

export function FeedbackBanner({ type = 'info', children }) {
  const Icon = type === 'success' ? CheckCircle2 : type === 'error' ? XCircle : Info
  return <div className={`feedback-banner feedback-${type}`} role="status"><Icon size={18} /> <span>{children}</span></div>
}
