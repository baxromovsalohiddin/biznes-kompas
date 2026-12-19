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

function starPath(cx: number, cy: number, outer: number, inner: number, points: number, offset = 0) {
  const steps = points * 2
  return (
    Array.from({ length: steps }, (_, i) => {
      const r = i % 2 === 0 ? outer : inner
      const [x, y] = polar(cx, cy, r, offset + (360 / steps) * i)
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(2)} ${y.toFixed(2)}`
    }).join(' ') + ' Z'
  )
}

function petal(cx: number, cy: number, angle: number, base: number, tip: number, halfWidth: number) {
  const [tx, ty] = polar(cx, cy, tip, angle)
  const [b1x, b1y] = polar(cx, cy, base, angle - halfWidth)
  const [b2x, b2y] = polar(cx, cy, base, angle + halfWidth)
  const [c1x, c1y] = polar(cx, cy, tip * 0.7, angle - halfWidth * 1.1)
  const [c2x, c2y] = polar(cx, cy, tip * 0.7, angle + halfWidth * 1.1)
  return `M${b1x.toFixed(2)} ${b1y.toFixed(2)} Q${c1x.toFixed(2)} ${c1y.toFixed(2)} ${tx.toFixed(2)} ${ty.toFixed(2)} Q${c2x.toFixed(2)} ${c2y.toFixed(2)} ${b2x.toFixed(2)} ${b2y.toFixed(2)} Z`
}

function diamond(cx: number, cy: number, angle: number, radius: number, size: number) {
  const [x, y] = polar(cx, cy, radius, angle)
  const [ux, uy] = polar(x, y, size, angle)
  const [lx, ly] = polar(x, y, size, angle + 180)
  const [rx, ry] = polar(x, y, size * 0.56, angle + 90)
  const [sx, sy] = polar(x, y, size * 0.56, angle - 90)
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
        <pattern id="bk-girih-grid" width="96" height="96" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="0.6">
            <path d="M48 0 L96 48 L48 96 L0 48 Z" />
            <path d="M0 0 L96 96 M96 0 L0 96" />
            <rect x="34" y="34" width="28" height="28" transform="rotate(45 48 48)" />
            <rect x="40" y="40" width="16" height="16" />
            <circle cx="48" cy="48" r="4" />
            <path d="M48 14 L48 26 M48 70 L48 82 M14 48 L26 48 M70 48 L82 48" />
          </g>
        </pattern>
        <radialGradient id="bk-girih-fade" cx="68%" cy="34%" r="72%">
          <stop offset="0%" stopColor="white" stopOpacity="0.85" />
          <stop offset="58%" stopColor="white" stopOpacity="0.34" />
          <stop offset="100%" stopColor="white" stopOpacity="0.06" />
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
  const draw = (delay: number, duration = 1.4) =>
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

  const petals = Array.from({ length: 8 }, (_, i) => petal(cx, cy, i * 45 + 22.5, 88, 158, 16))
  const diamonds = Array.from({ length: 16 }, (_, i) => diamond(cx, cy, i * 22.5, 198, 10))
  const radials = Array.from({ length: 16 }, (_, i) => {
    const angle = i * 22.5
    const [x1, y1] = polar(cx, cy, 160, angle)
    const [x2, y2] = polar(cx, cy, 180, angle)
    return `M${x1.toFixed(2)} ${y1.toFixed(2)} L${x2.toFixed(2)} ${y2.toFixed(2)}`
  })
  const nodes = Array.from({ length: 8 }, (_, i) => polar(cx, cy, 232, i * 45))

  return (
    <div className="rosette">
      <div className="rosette-glow" aria-hidden="true" />
      <svg
        className={`rosette-svg ${reduced ? '' : 'rosette-spin'}`}
        viewBox="0 0 520 520"
        role="presentation"
        aria-hidden="true"
        focusable="false"
      >
        <g fill="none" stroke="var(--gold)" strokeLinecap="round" strokeLinejoin="round">
          <motion.circle cx={cx} cy={cy} r={248} strokeOpacity={0.2} strokeWidth={0.8} {...draw(0.1, 1.5)} />
          <motion.circle
            cx={cx}
            cy={cy}
            r={238}
            strokeOpacity={0.36}
            strokeWidth={0.9}
            strokeDasharray="2 7"
            {...draw(0.16, 1.5)}
          />
          <motion.path d={polygon(cx, cy, 214, 4)} strokeWidth={1.2} strokeOpacity={0.8} {...draw(0.3)} />
          <motion.path d={polygon(cx, cy, 214, 4, 45)} strokeWidth={1.2} strokeOpacity={0.8} {...draw(0.42)} />
          <motion.path d={starPath(cx, cy, 172, 118, 8, 22.5)} strokeWidth={1} strokeOpacity={0.5} {...draw(0.5)} />
          <motion.path d={starPath(cx, cy, 158, 80, 8)} strokeWidth={1.4} strokeOpacity={0.95} {...draw(0.58)} />
          <motion.circle cx={cx} cy={cy} r={164} strokeOpacity={0.3} strokeWidth={0.9} {...draw(0.66)} />
          <motion.circle cx={cx} cy={cy} r={100} strokeOpacity={0.55} strokeWidth={1.1} {...draw(0.72)} />
          <motion.circle cx={cx} cy={cy} r={92} strokeOpacity={0.28} strokeWidth={0.8} {...draw(0.76)} />
          <g strokeOpacity={0.55} strokeWidth={0.9}>
            {radials.map((d, i) => (
              <motion.path key={i} d={d} {...draw(0.8 + i * 0.012, 0.9)} />
            ))}
          </g>
          <g strokeOpacity={0.7} strokeWidth={1.05}>
            {petals.map((d, i) => (
              <motion.path key={i} d={d} {...draw(0.86 + i * 0.03, 1.1)} />
            ))}
          </g>
          <g fill="var(--gold)" fillOpacity={0.6} stroke="none">
            {diamonds.map((d, i) => (
              <motion.path
                key={i}
                d={d}
                initial={reduced ? undefined : { opacity: 0, scale: 0.4 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.45, delay: 1 + i * 0.03 }}
                style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
              />
            ))}
          </g>
          <g fill="var(--gold)" fillOpacity={0.85} stroke="none">
            {nodes.map(([x, y], i) => (
              <motion.circle
                key={i}
                cx={x}
                cy={y}
                r={2.4}
                initial={reduced ? undefined : { opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.4, delay: 1.15 + i * 0.04 }}
              />
            ))}
          </g>
        </g>
      </svg>
      <div className="rosette-center">{children}</div>
    </div>
  )
}
