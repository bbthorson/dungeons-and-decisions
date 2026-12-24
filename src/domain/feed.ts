import { CLASSES } from './characters'
import { tallyGoals } from './goals'
import { type Result, classOf } from './model'
import { formatMoney } from './money'

type Person = {
  did: string
  joinedAt: string | null
  cards: readonly { rkey: string; name: string; createdAt: string }[]
  result: Result | null
  resultAt: string | null
  goals: readonly { rkey: string; name: string; target: number; createdAt: string }[]
  contributions: readonly { rkey: string; goalOwner: string; goalKey: string; amount: number; createdAt: string }[]
  notes: readonly { rkey: string; text: string; createdAt: string }[]
}

export type FeedItem<P> = {
  key: string
  who: P
  at: string
  did: string
  /** Set when what they did was leave a note. */
  note?: { rkey: string; text: string }
}

/**
 * What each person has done, newest first. Built from the dates on what they've
 * saved, so anything removed or replaced leaves no trace here.
 */
export function buildFeed<P extends Person>(people: readonly P[], options: { owner: string; showClasses: boolean }) {
  const items: FeedItem<P>[] = []
  for (const who of people) {
    const add = (key: string, at: string, did: string, note?: FeedItem<P>['note']) =>
      items.push({ key: `${who.did} ${key}`, who, at, did, note })
    if (who.joinedAt) add('member', who.joinedAt, who.did === options.owner ? 'started the table' : 'joined the table')
    for (const { rkey, name, createdAt } of who.cards) add(`card ${rkey}`, createdAt, `added a card: ${name}`)
    for (const { rkey, text, createdAt } of who.notes) add(`note ${rkey}`, createdAt, 'left a note', { rkey, text })
    if (who.result && who.resultAt) {
      const character = CLASSES[classOf(who.result)].name
      add('quiz', who.resultAt, options.showClasses ? `took the quiz and sat down as a ${character}` : 'took the quiz')
    }
  }
  for (const { owner, rkey, name, target, createdAt, contributions } of tallyGoals(people)) {
    const started = `started saving for ${name}: ${formatMoney(target)}`
    items.push({ key: `${owner.did} goal ${rkey}`, who: owner, at: createdAt, did: started })
    for (const { who, rkey, amount, createdAt } of contributions) {
      items.push({ key: `${who.did} put ${rkey}`, who, at: createdAt, did: `put ${formatMoney(amount)} toward ${name}` })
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
