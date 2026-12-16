import type { FC } from "react"
import { useAnimatedNumber } from "../hooks/useAnimatedNumber"

interface AnimatedValueProps {
  value: number
  format: (value: number) => string
  className?: string
}

// Screen readers get the final value once, not every animation frame.
const AnimatedValue: FC<AnimatedValueProps> = ({ value, format, className }) => {
  const displayed = useAnimatedNumber(value)
  return (
    <span className={className}>
      <span aria-hidden="true">{format(displayed)}</span>
      <span className="sr-only">{format(value)}</span>
    </span>
  )
}

export default AnimatedValue
