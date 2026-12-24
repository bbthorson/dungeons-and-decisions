import { type ReactNode, type RefObject, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react'
import { BackFaq, BackPrivacy } from './screens/Back'

/*
 * The whole app is one menu, folded in three. Six faces:
 *
 *   inside:  you | your table | lately
 *   outside: questions | privacy | the cover
 *
 * On a wide screen it's a real folded sheet, in CSS (index.css). Otherwise the
 * inside is one panel at a time, to swipe or tab between.
 */

const PANELS = ['you', 'table', 'lately'] as const
export type PanelKey = (typeof PANELS)[number]

/** Brings a panel into view, then puts the cursor in one of its fields if asked. */
export function goTo(panel: PanelKey, fieldIn?: string) {
  const page = document.getElementById(`panel-${panel}`)
  const sheet = page?.closest('.menu-sheet')
  // On a wide screen every panel is already showing.
  if (page && sheet) sheet.scrollTo({ left: PANELS.indexOf(panel) * sheet.clientWidth })
  if (fieldIn) document.querySelector<HTMLInputElement>(`#${fieldIn} input`)?.focus()
}

/** In the address, so the browser's Back button turns the menu back. */
const BACK = '#back'
const watchHash = (changed: () => void) => {
  window.addEventListener('hashchange', changed)
  return () => window.removeEventListener('hashchange', changed)
}

type Inside = Record<PanelKey, ReactNode>

type Props = {
  /** On the cover, under the name. */
  cover?: ReactNode
  /** Leave out to keep the menu closed. */
  inside?: Inside | null
  /** Play the unfolding when it opens. */
  unfold?: boolean
}

export function Menu({ cover, inside, unfold = true }: Props) {
  const over = useSyncExternalStore(watchHash, () => location.hash === BACK)
  const sheet = useRef<HTMLDivElement>(null)
  const isOpen = Boolean(inside)
  const state = over ? 'over' : isOpen ? 'open' : 'closed'

  // The table comes first, wherever the panels are swiped to later.
  useLayoutEffect(() => {
    if (state === 'open') goTo('table')
    else sheet.current?.scrollTo({ left: 0 })
  }, [state])

  return (
    <div className="menu" data-state={state} data-still={!unfold || undefined}>
      <header className="flex h-14 shrink-0 items-center justify-center gap-6 px-4">
        <h1 className={state === 'open' ? 'text-2xl' : 'sr-only'}>Hearth &amp; Hoard</h1>
        <a href={over ? '#' : BACK} className="text-wine hover:text-ink font-bold underline underline-offset-4">
          {over ? 'Turn it back' : 'Turn it over'}
        </a>
      </header>
      <main className="menu-desk">
        <div ref={sheet} className="menu-sheet">
          <section id="panel-you" className="menu-panel menu-left">
            <div className="menu-face menu-in" inert={state !== 'open'}>
              {inside?.you}
            </div>
            <div className="menu-face menu-out menu-cover" inert={state === 'open'}>
              <Cover>{cover}</Cover>
            </div>
          </section>
          <section id="panel-table" className="menu-panel menu-middle">
            <div className="menu-face menu-in" inert={state !== 'open'}>
              {inside?.table}
            </div>
            <div className="menu-face menu-out" inert={!over}>
              <BackPrivacy />
            </div>
          </section>
          <section id="panel-lately" className="menu-panel menu-right">
            <div className="menu-face menu-in" inert={state !== 'open'}>
              {inside?.lately}
            </div>
            <div className="menu-face menu-out" inert={!over}>
              <BackFaq />
            </div>
          </section>
        </div>
      </main>
      {state === 'open' && <Tabs sheet={sheet} />}
    </div>
  )
}

function Cover({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <div className="space-y-5 text-center">
        <svg viewBox="0 0 96 80" width="84" className="mx-auto" aria-hidden="true">
          <path d="M12 80V38a36 36 0 0 1 72 0v42Z" className="fill-linen" />
          <path d="M24 80V40a24 24 0 0 1 48 0v40Z" className="fill-ink" />
          <circle cx="48" cy="59" r="15" className="fill-candle" />
        </svg>
        {/* The page's own heading is above, where it stays put. */}
        <p className="font-display text-5xl leading-none font-bold" aria-hidden="true">
          Hearth
          <br />
          &amp; Hoard
        </p>
        <p className="font-display text-xl font-medium text-balance italic">
          A table for two, to sort out your money together.
        </p>
      </div>
      {children}
    </div>
  )
}

const TABS: Record<PanelKey, string> = { you: 'You', table: 'Table', lately: 'Lately' }

function Tabs({ sheet }: { sheet: RefObject<HTMLDivElement | null> }) {
  const [current, setCurrent] = useState<PanelKey>('table')

  useLayoutEffect(() => {
    const element = sheet.current
    if (!element) return
    const look = () => setCurrent(PANELS[Math.round(element.scrollLeft / element.clientWidth)] ?? 'table')
    element.addEventListener('scroll', look, { passive: true })
    return () => element.removeEventListener('scroll', look)
  }, [sheet])

  return (
    <nav aria-label="Panels" className="menu-tabs border-clay bg-linen border-t">
      {PANELS.map((panel) => (
        <button
          key={panel}
          type="button"
          aria-current={panel === current}
          className="text-smoke aria-[current=true]:bg-wine aria-[current=true]:text-linen flex-1 cursor-pointer font-bold -outline-offset-4"
          onClick={() => goTo(panel)}
        >
          {TABS[panel]}
        </button>
      ))}
    </nav>
  )
}
