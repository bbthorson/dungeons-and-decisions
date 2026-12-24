import { CLASSES } from './characters'
import { type Result, classOf } from './model'

type Person = {
  did: string
  joinedAt: string | null
  cards: readonly { rkey: string; name: string; createdAt: string }[]
  result: Result | null
  resultAt: string | null
}

export type FeedItem<P> = { key: string; who: P; at: string; did: string }

/**
 * What each person has done, newest first. Built from the dates on what they've
 * saved, so anything removed or replaced leaves no trace here.
 */
export function buildFeed<P extends Person>(people: readonly P[], options: { owner: string; showClasses: boolean }) {
  const items: FeedItem<P>[] = []
  for (const who of people) {
    const add = (key: string, at: string, did: string) => items.push({ key: `${who.did} ${key}`, who, at, did })
    if (who.joinedAt) add('member', who.joinedAt, who.did === options.owner ? 'started the table' : 'joined the table')
    for (const { rkey, name, createdAt } of who.cards) add(rkey, createdAt, `added a card: ${name}`)
    if (who.result && who.resultAt) {
      const character = CLASSES[classOf(who.result)].name
      add('quiz', who.resultAt, options.showClasses ? `took the quiz and sat down as a ${character}` : 'took the quiz')
    }
  }
  return items.sort((a, b) => Date.parse(b.at) - Date.parse(a.at))
}

const DAY = 24 * 60 * 60 * 1000

/** Today, Yesterday, a weekday within the week, then a date. In the reader's own time zone. */
export function dayOf(at: string, now: Date): string {
  const then = new Date(at)
  const midnight = (date: Date) => new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime()
  // Rounded, because a day is an hour off when the clocks change.
  const days = Math.round((midnight(now) - midnight(then)) / DAY)
  if (days === 0) return 'Today'
  if (days === 1) return 'Yesterday'
  if (days > 1 && days < 7) return then.toLocaleDateString('en-US', { weekday: 'long' })
  const year = then.getFullYear() === now.getFullYear() ? undefined : 'numeric'
  return then.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year })
}
