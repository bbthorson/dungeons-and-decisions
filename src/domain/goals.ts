type GoalRecord = { rkey: string; name: string; target: number; by?: string; createdAt: string }
type Contribution = { rkey: string; goalOwner: string; goalKey: string; amount: number; createdAt: string }
type Person = { did: string; goals: readonly GoalRecord[]; contributions: readonly Contribution[] }

export type Goal<P> = GoalRecord & {
  owner: P
  total: number
  /** Newest first. */
  contributions: (Contribution & { who: P })[]
  /** What each person has put in, leaving out anyone who hasn't yet. */
  shares: { who: P; amount: number }[]
}

/**
 * Every goal at the table, oldest first, with what both people have put in.
 * A contribution to a goal that's gone is left out: only its author can remove it.
 */
export function tallyGoals<P extends Person>(people: readonly P[]): Goal<P>[] {
  const everything = people.flatMap((who) => who.contributions.map((contribution) => ({ ...contribution, who })))
  return people
    .flatMap((owner) =>
      owner.goals.map((goal) => {
        const contributions = everything
          .filter(({ goalOwner, goalKey }) => goalOwner === owner.did && goalKey === goal.rkey)
          .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        const sum = (list: { amount: number }[]) => list.reduce((total, { amount }) => total + amount, 0)
        const shares = people
          .map((who) => ({ who, amount: sum(contributions.filter((each) => each.who === who)) }))
          .filter(({ amount }) => amount > 0)
        return { ...goal, owner, contributions, shares, total: sum(contributions) }
      }),
    )
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt) || (a.rkey < b.rkey ? -1 : 1))
}

/** A day someone picked, at the start of it where they are. Null if it isn't a real day. */
export function parseDay(text: string | undefined): Date | null {
  const [, year, month, day] = /^(\d{4})-(\d\d)-(\d\d)$/.exec(text ?? '')?.map(Number) ?? []
  if (!year || !month || !day) return null
  const date = new Date(year, month - 1, day)
  // An impossible day, like February 30, rolls over into another month.
  return date.getMonth() === month - 1 ? date : null
}

/** What's needed each month to get there, rounded up to whole dollars. Null with under two months left, or none. */
export function perMonth(remaining: number, by: Date, now: Date): number | null {
  let months = (by.getFullYear() - now.getFullYear()) * 12 + by.getMonth() - now.getMonth()
  if (by.getDate() < now.getDate()) months--
  return months >= 2 ? Math.ceil(remaining / months / 100) * 100 : null
}
