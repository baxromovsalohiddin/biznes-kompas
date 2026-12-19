import type { ReactNode } from 'react'
import { motion, useReducedMotion } from 'motion/react'

function polar(cx: number, cy: number, r: number, angleDeg: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const
}

function polygon(cx: number, cy: number, r: number, sides: number, offset = 0) {
  return (
    Array.from({ length: sides }, (_, i) => {
      const [x, y] = polar(cx, cy, r, offset + (360 / sides) * i)
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
    }).join(' ') + ' Z'
  )
}

function starPath(cx: number, cy: number, outer: number, inner: number, points: number) {
  const steps = points * 2
  return (
    Array.from({ length: steps }, (_, i) => {
      const r = i % 2 === 0 ? outer : inner
      const [x, y] = polar(cx, cy, r, (360 / steps) * i)
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
    }).join(' ') + ' Z'
  )
}

function petal(cx: number, cy: number, angle: number, base: number, tip: number, halfWidth: number) {
  const [tx, ty] = polar(cx, cy, tip, angle)
  const [b1x, b1y] = polar(cx, cy, base, angle - halfWidth)
  const [b2x, b2y] = polar(cx, cy, base, angle + halfWidth)
  const [c1x, c1y] = polar(cx, cy, tip * 0.72, angle - halfWidth * 1.15)
  const [c2x, c2y] = polar(cx, cy, tip * 0.72, angle + halfWidth * 1.15)
  return `M${b1x.toFixed(2)} ${b1y.toFixed(2)} Q${c1x.toFixed(2)} ${c1y.toFixed(2)} ${tx.toFixed(2)} ${ty.toFixed(2)} Q${c2x.toFixed(2)} ${c2y.toFixed(2)} ${b2x.toFixed(2)} ${b2y.toFixed(2)} Z`
}

function diamond(cx: number, cy: number, angle: number, radius: number, size: number) {
  const [x, y] = polar(cx, cy, radius, angle)
  const [ux, uy] = polar(x, y, size, angle)
  const [lx, ly] = polar(x, y, size, angle + 180)
  const [rx, ry] = polar(x, y, size * 0.55, angle + 90)
  const [sx, sy] = polar(x, y, size * 0.55, angle - 90)
  return `M${ux.toFixed(2)} ${uy.toFixed(2)} L${rx.toFixed(2)} ${ry.toFixed(2)} L${lx.toFixed(2)} ${ly.toFixed(2)} L${sx.toFixed(2)} ${sy.toFixed(2)} Z`
}

export function GirihField({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`girih-field ${className}`}
      aria-hidden="true"
      focusable="false"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id="bk-girih-grid" width="120" height="120" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.7">
            <rect x="43" y="43" width="34" height="34" transform="rotate(0 60 60)" />
            <rect x="43" y="43" width="34" height="34" transform="rotate(45 60 60)" />
            <rect x="52" y="52" width="16" height="16" transform="rotate(0 60 60)" />
            <path d="M60 18 L60 35 M60 85 L60 102 M18 60 L35 60 M85 60 L102 60" />
            <path d="M0 0 L9 9 M120 0 L111 9 M0 120 L9 111 M120 120 L111 111" />
            <rect x="2" y="2" width="7" height="7" transform="rotate(45 5.5 5.5)" />
            <rect x="111" y="2" width="7" height="7" transform="rotate(45 114.5 5.5)" />
            <rect x="2" y="111" width="7" height="7" transform="rotate(45 5.5 114.5)" />
            <rect x="111" y="111" width="7" height="7" transform="rotate(45 114.5 114.5)" />
          </g>
        </pattern>
        <radialGradient id="bk-girih-fade" cx="50%" cy="30%" r="80%">
          <stop offset="0%" stopColor="white" stopOpacity="0.9" />
          <stop offset="55%" stopColor="white" stopOpacity="0.45" />
          <stop offset="100%" stopColor="white" stopOpacity="0.12" />
        </radialGradient>
        <mask id="bk-girih-mask">
          <rect width="100%" height="100%" fill="url(#bk-girih-fade)" />
        </mask>
      </defs>
      <rect width="100%" height="100%" fill="url(#bk-girih-grid)" mask="url(#bk-girih-mask)" />
    </svg>
  )
}

export function GirihRosette({ children }: { children?: ReactNode }) {
  const reduced = useReducedMotion() ?? false
  const cx = 260
  const cy = 260
  const draw = (delay: number, duration = 1.5) =>
    reduced
      ? {}
      : {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: {
            pathLength: { duration, ease: [0.22, 1, 0.36, 1] as const, delay },
            opacity: { duration: 0.5, delay },
          },
        }

  const petals = Array.from({ length: 8 }, (_, i) => petal(cx, cy, i * 45 + 22.5, 86, 150, 17))
  const diamonds = Array.from({ length: 16 }, (_, i) => diamond(cx, cy, i * 22.5, 188, 11))
  const radials = Array.from({ length: 16 }, (_, i) => {
    const angle = i * 22.5
    const [x1, y1] = polar(cx, cy, 154, angle)
    const [x2, y2] = polar(cx, cy, 208, angle)
    return `M${x1.toFixed(2)} ${y1.toFixed(2)} L${x2.toFixed(2)} ${y2.toFixed(2)}`
  })

  return (
    <div className="rosette">
      <svg
        className={`rosette-svg ${reduced ? '' : 'rosette-spin'}`}
        viewBox="0 0 520 520"
        role="presentation"
        aria-hidden="true"
        focusable="false"
      >
        <g fill="none" stroke="var(--gold)" strokeLinecap="round" strokeLinejoin="round">
          <motion.circle cx={cx} cy={cy} r={248} strokeOpacity={0.32} strokeWidth={1} {...draw(0.1, 1.6)} />
          <motion.circle cx={cx} cy={cy} r={232} strokeOpacity={0.55} strokeWidth={1.5} {...draw(0.2, 1.6)} />
          <motion.path d={polygon(cx, cy, 208, 4)} strokeWidth={1.4} strokeOpacity={0.9} {...draw(0.35)} />
          <motion.path d={polygon(cx, cy, 208, 4, 45)} strokeWidth={1.4} strokeOpacity={0.9} {...draw(0.5)} />
          <motion.path d={starPath(cx, cy, 152, 78, 8)} strokeWidth={1.6} strokeOpacity={0.95} {...draw(0.6)} />
          <motion.circle cx={cx} cy={cy} r={156} strokeOpacity={0.35} strokeWidth={1} {...draw(0.7)} />
          <motion.circle cx={cx} cy={cy} r={96} strokeOpacity={0.7} strokeWidth={1.2} {...draw(0.75)} />
          <g strokeOpacity={0.55} strokeWidth={1}>
            {radials.map((d, i) => (
              <motion.path key={i} d={d} {...draw(0.8 + i * 0.015, 1)} />
            ))}
          </g>
          <g strokeOpacity={0.75} strokeWidth={1.1}>
            {petals.map((d, i) => (
              <motion.path key={i} d={d} {...draw(0.85 + i * 0.035, 1.2)} />
            ))}
          </g>
          <g fill="var(--gold)" fillOpacity={0.55} stroke="none">
            {diamonds.map((d, i) => (
              <motion.path
                key={i}
                d={d}
                initial={reduced ? undefined : { opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, delay: 1 + i * 0.035 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              />
            ))}
          </g>
        </g>
      </svg>
      <div className="rosette-center">{children}</div>
    </div>
  )
}
