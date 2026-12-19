import type { ReactNode } from 'react'

/* Background: a fine, static engineering grid that fades out. Replaces the earlier
   eight-point girih pattern, which read as decoration rather than a tool. */
export function GirihField({ className = '' }: { className?: string }) {
  return (
    <svg className={`girih-field grid-field ${className}`} aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <pattern id="bk-grid-minor" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0 L0 0 0 24" fill="none" stroke="currentColor" strokeWidth="0.4" strokeOpacity="0.45" />
        </pattern>
        <pattern id="bk-grid-major" width="120" height="120" patternUnits="userSpaceOnUse">
          <rect width="120" height="120" fill="url(#bk-grid-minor)" />
          <path d="M120 0 L0 0 0 120" fill="none" stroke="currentColor" strokeWidth="0.8" />
        </pattern>
        <radialGradient id="bk-grid-fade" cx="70%" cy="20%" r="75%">
          <stop offset="0%" stopColor="white" stopOpacity="0.9" />
          <stop offset="60%" stopColor="white" stopOpacity="0.25" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
        <mask id="bk-grid-mask">
          <rect width="100%" height="100%" fill="url(#bk-grid-fade)" />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="url(#bk-grid-major)" mask="url(#bk-grid-mask)" />
    </svg>
  )
}

/* Hero figure: a plain metric panel. No rotation, no star geometry. */
export function GirihRosette({ children }: { children?: ReactNode }) {
  return (
    <div className="metric-panel">
      <div className="metric-panel-grid" aria-hidden="true" />
      <div className="metric-panel-body">{children}</div>
    </div>
  )
}
