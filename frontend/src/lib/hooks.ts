import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'motion/react'

export function useReduced() {
  return useReducedMotion() ?? false
}

export function useCountUp(target: number | null | undefined, duration = 1100, delay = 200) {
  const reduced = useReduced()
  const [animated, setAnimated] = useState<{ target: number; value: number } | null>(null)

  useEffect(() => {
    if (target === null || target === undefined || reduced) return
    let frame = 0
    let start: number | null = null
    const run = (now: number) => {
      if (start === null) start = now
      const elapsed = now - start
      const progress = Math.min(1, elapsed / duration)
      const eased = 1 - Math.pow(1 - progress, 3)
      setAnimated({ target, value: Math.round(target * eased) })
      if (progress < 1) frame = requestAnimationFrame(run)
    }
    const timer = window.setTimeout(() => {
      frame = requestAnimationFrame(run)
    }, delay)
    return () => {
      window.clearTimeout(timer)
      cancelAnimationFrame(frame)
    }
  }, [target, duration, delay, reduced])

  if (target === null || target === undefined) return null
  if (reduced) return target
  if (!animated || animated.target !== target) return 0
  return animated.value
}

export function useElementWidth<T extends HTMLElement>() {
  const ref = useRef<T | null>(null)
  const [width, setWidth] = useState(0)

  useEffect(() => {
    const node = ref.current
    if (!node) return
    const measure = () => setWidth(Math.round(node.getBoundingClientRect().width))
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(node)
    return () => observer.disconnect()
  }, [])

  return [ref, width] as const
}
