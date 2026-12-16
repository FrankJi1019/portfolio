import { useEffect, useRef, useState } from "react"

const DURATION_MS = 700

const easeOutCubic = (progress: number) => 1 - (1 - progress) ** 3

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

// Animates from the previously shown value to `target`, so a change (like switching device) is visible.
export const useAnimatedNumber = (target: number): number => {
  const [displayed, setDisplayed] = useState(() => (prefersReducedMotion() ? target : 0))
  const displayedRef = useRef(displayed)

  useEffect(() => {
    if (prefersReducedMotion()) {
      displayedRef.current = target
      setDisplayed(target)
      return
    }

    const start = displayedRef.current
    const startTime = performance.now()
    let frameId = 0

    const step = (now: number) => {
      const progress = Math.min((now - startTime) / DURATION_MS, 1)
      const value = start + (target - start) * easeOutCubic(progress)
      displayedRef.current = value
      setDisplayed(value)
      if (progress < 1) frameId = requestAnimationFrame(step)
    }

    frameId = requestAnimationFrame(step)
    return () => cancelAnimationFrame(frameId)
  }, [target])

  return displayed
}
