export function BostonBrand({ className }) {
  return <div className={className}>
    <svg className="brand-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="14" fill="#5143ED"/>
      <path d="m14 18 10-5 10 5-10 5-10-5Z" stroke="white" strokeWidth="2.8" strokeLinejoin="round"/>
      <path d="m14 23 10 5 10-5M14 28l10 5 10-5" stroke="white" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
    <span className="brand-name">Boston English Center</span>
  </div>
}
