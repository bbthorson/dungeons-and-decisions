import { type ComponentProps, type ReactNode, useState } from 'react'

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-leather/40 bg-vellum space-y-4 rounded-lg border-2 p-5 shadow-sm">
      <h2 className="text-xl">{title}</h2>
      {children}
    </section>
  )
}

export function Button({ quiet, ...props }: ComponentProps<'button'> & { quiet?: boolean }) {
  const look = quiet
    ? 'text-leather underline underline-offset-4 hover:text-ink'
    : 'bg-leather text-vellum hover:bg-ink px-4 py-2.5 font-semibold'
  return <button type="button" {...props} className={`cursor-pointer rounded disabled:cursor-wait disabled:opacity-60 ${look}`} />
}

export function Field({ label, hint, ...props }: ComponentProps<'input'> & { label: string; hint?: string }) {
  return (
    <label className="block space-y-1">
      <span className="font-semibold">{label}</span>
      <input {...props} className="border-leather/60 block w-full rounded border-2 bg-white px-3 py-2" />
      {hint && <span className="text-faded block text-sm">{hint}</span>}
    </label>
  )
}

export function ErrorNote({ error }: { error: unknown }) {
  if (!error) return null
  return (
    <p role="alert" className="rounded border-2 border-red-800/50 bg-red-50 px-3 py-2 text-red-900">
      {explain(error)}
    </p>
  )
}

/** Says what the person can do about the errors they're likely to meet. */
function explain(error: unknown): string {
  const code = errorCode(error)
  if (code === 'SpaceNotFound') {
    return "You can't open this party. Ask your partner to check they invited the handle you're signed in with."
  }
  if (code === 'SpaceDeleted') return 'This party has been deleted.'
  return error instanceof Error ? error.message : 'Something went wrong. Please try again.'
}

function errorCode(error: unknown): unknown {
  return typeof error === 'object' && error && 'error' in error ? error.error : null
}

/** Hosts say "not found" for a party you're not in, so nobody learns it exists. */
export function lostAccess(error: unknown): boolean {
  return ['SpaceNotFound', 'SpaceDeleted'].includes(String(errorCode(error)))
}

/** Runs one action at a time, keeping its error. `run` says whether it worked. */
export function useAction() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<unknown>(null)
  async function run(action: () => Promise<unknown>): Promise<boolean> {
    setBusy(true)
    setError(null)
    try {
      await action()
      return true
    } catch (caught) {
      console.error(caught)
      setError(caught)
      return false
    } finally {
      setBusy(false)
    }
  }
  return { busy, error, run }
}
