import { type ComponentProps, type ReactNode, useState } from 'react'

/** A titled part of a menu page. On the cover it's a card of its own (index.css). */
export function Panel({ id, title, children }: { id?: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="menu-part space-y-4">
      <h3 className="text-2xl">{title}</h3>
      {children}
    </section>
  )
}

/** `onCover` is for the wine background, where wine wouldn't show. */
export function Button({ quiet, onCover, ...props }: ComponentProps<'button'> & { quiet?: boolean; onCover?: boolean }) {
  const look = quiet
    ? `font-bold underline underline-offset-4 ${onCover ? 'text-linen hover:text-candle' : 'text-wine hover:text-ink'}`
    : `px-4 py-2.5 font-bold ${onCover ? 'bg-candle text-ink hover:bg-linen' : 'bg-wine text-linen hover:bg-ink'}`
  return <button type="button" {...props} className={`cursor-pointer rounded-lg disabled:cursor-wait disabled:opacity-60 ${look}`} />
}

export function Details({ label, children, ...props }: ComponentProps<'details'> & { label: string }) {
  return (
    <details {...props}>
      <summary className="text-wine hover:text-ink cursor-pointer font-bold">{label}</summary>
      <div className="mt-3 space-y-4">{children}</div>
    </details>
  )
}

export function Field({ label, hint, ...props }: ComponentProps<'input'> & { label: string; hint?: string }) {
  return (
    <label className="block space-y-1">
      <span className="font-bold">{label}</span>
      <input {...props} className="border-clay text-ink block w-full rounded-lg border-2 bg-white px-3 py-2" />
      {hint && <span className="text-smoke block text-sm">{hint}</span>}
    </label>
  )
}

export function ErrorNote({ error }: { error: unknown }) {
  if (!error) return null
  return (
    <p role="alert" className="border-ember text-ember bg-linen rounded-lg border-2 px-3 py-2 font-bold">
      {explain(error)}
    </p>
  )
}

/** Says what the person can do about the errors they're likely to meet. */
function explain(error: unknown): string {
  const code = errorCode(error)
  if (code === 'SpaceNotFound') {
    return "You can't open this table. Ask your partner to check they invited the handle you're signed in with."
  }
  if (code === 'SpaceDeleted') return 'This table has been deleted.'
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
