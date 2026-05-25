import { Component, type ReactNode, type ErrorInfo } from 'react'

interface Props { children: ReactNode }
interface State { error: Error | null }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[Stratum] Uncaught error:', error, info.componentStack)
  }

  render() {
    const { error } = this.state
    if (!error) return this.props.children

    return (
      <div className="min-h-screen bg-white flex items-center justify-center font-sans px-8">
        <div className="text-center max-w-sm">
          <p className="text-[10px] font-semibold tracking-widest uppercase text-red-500 mb-5">
            Application Error
          </p>
          <h1 className="text-2xl font-light text-gray-900 mb-3">Something went wrong</h1>
          <p className="text-sm text-gray-400 leading-relaxed mb-2 font-mono break-all">
            {error.message}
          </p>
          <p className="text-xs text-gray-300 mb-8">
            Check the browser console for the full stack trace.
          </p>
          <button
            onClick={() => { this.setState({ error: null }); window.location.href = '/' }}
            className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
          >
            Return to dashboard →
          </button>
        </div>
      </div>
    )
  }
}
