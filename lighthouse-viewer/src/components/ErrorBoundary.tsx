import { Component, type ErrorInfo, type ReactNode } from "react"
import { ErrorState } from "./StatusMessages"

interface ErrorBoundaryProps {
  children: ReactNode
}

interface ErrorBoundaryState {
  error: Error | null
}

// React has no hook equivalent for catching render errors, so this has to be a class component.
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { error: null }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Lighthouse viewer crashed while rendering", error, info.componentStack)
  }

  render() {
    if (this.state.error) {
      return <ErrorState message={this.state.error.message} onRetry={() => window.location.reload()} />
    }
    return this.props.children
  }
}

export default ErrorBoundary
