import { Component, type ErrorInfo, type ReactNode } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Button } from './ui'

interface State {
  error: Error | null
}

/**
 * Last line of defence: a rendering error shows a calm message with a reload
 * button instead of leaving the user on a blank page. Stored data is untouched.
 */
export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Vokabula ist auf einen Fehler gestoßen:', error, info.componentStack)
  }

  render() {
    if (!this.state.error) return this.props.children

    return (
      <div className="app-screen grid place-items-center bg-canvas px-4 py-10">
        <div className="card w-full max-w-md p-6 text-center">
          <div className="mx-auto mb-3 grid size-12 place-items-center rounded-2xl bg-danger-soft text-danger-ink">
            <AlertTriangle className="size-6" />
          </div>
          <h1 className="text-lg font-bold tracking-tight text-ink">Das hat nicht geklappt</h1>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Deine Listen und dein Lernstand liegen weiterhin auf diesem Gerät. Lade die App neu – in den
            meisten Fällen reicht das schon.
          </p>
          <Button variant="primary" className="mt-4 w-full" onClick={() => window.location.reload()}>
            Neu laden
          </Button>
          <a
            href="./"
            className="mt-3 inline-block text-xs font-semibold text-accent hover:underline"
            onClick={() => this.setState({ error: null })}
          >
            Zur Startseite
          </a>
        </div>
      </div>
    )
  }
}
