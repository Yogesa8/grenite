import { isRouteErrorResponse, useRouteError } from 'react-router-dom'

/** Last-resort error boundary for the router (e.g. a chunk failed to load after a deploy). */
export function RouteError() {
  const error = useRouteError()
  const message = isRouteErrorResponse(error) ? `${error.status} ${error.statusText}` : error instanceof Error ? error.message : 'Unexpected error'
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-ivory px-6 text-center text-ink">
      <p className="eyebrow">Something went wrong</p>
      <h1 className="mt-4 font-serif text-5xl">This page could not be drawn.</h1>
      <p className="mt-4 max-w-md text-graphite">{message}. Reloading usually fixes it.</p>
      <div className="mt-8 flex gap-3">
        <button type="button" onClick={() => window.location.reload()} className="h-12 bg-ink px-6 text-xs font-semibold uppercase tracking-[0.16em] text-ivory">
          Reload page
        </button>
        <a href="/" className="flex h-12 items-center border border-ink px-6 text-xs font-semibold uppercase tracking-[0.16em]">
          Return home
        </a>
      </div>
    </main>
  )
}
