import { useState } from 'react'
import type { User } from '../atproto/auth'
import { type Partner, type PartyClient, addContribution, addGoal, removeContribution, removeGoal } from '../atproto/party'
import { dayOf } from '../domain/feed'
import { type Goal, parseDay, perMonth, tallyGoals } from '../domain/goals'
import { formatMoney, parseMoney } from '../domain/money'
import { nameOf } from '../domain/names'
import { Button, Details, ErrorNote, Field, Panel, useAction } from '../ui'

type Props = { partners: Partner[]; me: User['did']; space: PartyClient; onChange: () => Promise<unknown> }

export function Goals({ partners, me, space, onChange }: Props) {
  const goals = tallyGoals(partners)
  return (
    <Panel title="The hoard">
      {goals.length === 0 && <p>What are you two saving for? A trip, a sofa, a cushion for a rainy month.</p>}
      <ul className="space-y-6">
        {goals.map((goal) => (
          <li key={`${goal.owner.did} ${goal.rkey}`}>
            <GoalItem goal={goal} me={me} space={space} onChange={onChange} />
          </li>
        ))}
      </ul>
      {partners.some(({ error }) => error) && (
        <p className="text-sm">Some of this couldn't be loaded, so the totals may be low.</p>
      )}
      <NewGoal space={space} onChange={onChange} />
    </Panel>
  )
}

type ItemProps = Omit<Props, 'partners'> & { goal: Goal<Partner> }

function GoalItem({ goal, me, space, onChange }: ItemProps) {
  const { busy, error, run } = useAction()
  const [amount, setAmount] = useState('')
  const [confirming, setConfirming] = useState(false)
  const { name, total, target, shares, contributions } = goal
  const now = new Date()

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-baseline justify-between gap-x-3">
        <h4 className="min-w-0 text-xl break-words">{name}</h4>
        <p>
          <strong>{formatMoney(total)}</strong> of {formatMoney(target)}
        </p>
      </div>
      <progress className="goal-progress" value={Math.min(total, target)} max={target} aria-label={`Saved for ${name}`} />
      {shares.length > 0 && (
        <p className="text-smoke text-sm">
          {shares.map(({ who, amount }) => `${who.did === me ? 'You' : nameOf(who)} ${formatMoney(amount)}`).join(', ')}
        </p>
      )}
      <Outlook goal={goal} now={now} />
      <Details label="Add to it">
        <form
          className="space-y-3"
          onSubmit={(event) => {
            event.preventDefault()
            void run(async () => {
              await addContribution(space, { goalOwner: goal.owner.did, goalKey: goal.rkey, amount: readMoney(amount) })
              setAmount('')
              await onChange()
            })
          }}
        >
          <Field
            label="How much?"
            hint="Just a tally. No money moves."
            placeholder="$50"
            inputMode="decimal"
            autoComplete="off"
            required
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
          <Button type="submit" disabled={busy}>
            {busy ? 'Saving…' : 'Add it'}
          </Button>
        </form>
      </Details>
      {(contributions.length > 0 || goal.owner.did === me) && (
        <Details label="What's gone in">
          <ul className="divide-clay/40 divide-y">
            {contributions.map(({ who, rkey, amount, createdAt }) => (
              <li key={`${who.did} ${rkey}`} className="flex items-baseline justify-between gap-3 py-2">
                <span>
                  <strong>{formatMoney(amount)}</strong> from {who.did === me ? 'you' : nameOf(who)}{' '}
                  <span className="text-smoke text-sm">{dayOf(createdAt, now)}</span>
                </span>
                {who.did === me && (
                  <Button
                    quiet
                    disabled={busy}
                    aria-label={`Remove your ${formatMoney(amount)} from ${name}`}
                    onClick={() =>
                      run(async () => {
                        await removeContribution(space, rkey)
                        await onChange()
                      })
                    }
                  >
                    Remove
                  </Button>
                )}
              </li>
            ))}
          </ul>
          {goal.owner.did === me &&
            (confirming ? (
              <div className="space-y-3">
                <p>This removes the goal and its tally for both of you. It can't be undone.</p>
                <div className="flex items-center gap-4">
                  <Button
                    disabled={busy}
                    onClick={() =>
                      run(async () => {
                        const mine = contributions.filter(({ who }) => who.did === me)
                        await removeGoal(space, goal.rkey, mine.map(({ rkey }) => rkey))
                        await onChange()
                      })
                    }
                  >
                    Remove the goal
                  </Button>
                  <Button quiet onClick={() => setConfirming(false)}>
                    Keep it
                  </Button>
                </div>
              </div>
            ) : (
              <Button quiet onClick={() => setConfirming(true)}>
                Remove {name}
              </Button>
            ))}
        </Details>
      )}
      <ErrorNote error={error} />
    </div>
  )
}

/** How it's going, in words. Never says anyone is behind. */
function Outlook({ goal: { name, total, target, by }, now }: { goal: Goal<Partner>; now: Date }) {
  if (total >= target) {
    return <p className="font-display text-sage text-xl font-medium italic">That's {name} paid for. Drinks are on the house.</p>
  }
  const day = parseDay(by)
  if (!day || day < now) return null
  const monthly = perMonth(target - total, day, now)
  return (
    <p>
      By {day.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}.
      {monthly && ` About ${formatMoney(monthly)} a month between you gets you there.`}
    </p>
  )
}

const BLANK = { name: '', target: '', by: '' }

function NewGoal({ space, onChange }: Pick<Props, 'space' | 'onChange'>) {
  const { busy, error, run } = useAction()
  const [goal, setGoal] = useState(BLANK)
  const [open, setOpen] = useState(false)
  return (
    <Details label="Start a goal" open={open} onToggle={(event) => setOpen(event.currentTarget.open)}>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          void run(async () => {
            await addGoal(space, { name: goal.name.trim(), target: readMoney(goal.target), by: goal.by || undefined })
            setGoal(BLANK)
            setOpen(false)
            await onChange()
          })
        }}
      >
        <Field
          label="What's it for?"
          placeholder="Lisbon in May"
          autoComplete="off"
          required
          pattern=".*\S.*"
          maxLength={80}
          value={goal.name}
          onChange={(event) => setGoal({ ...goal, name: event.target.value })}
        />
        <Field
          label="How much do you need?"
          placeholder="$3,000"
          inputMode="decimal"
          autoComplete="off"
          required
          value={goal.target}
          onChange={(event) => setGoal({ ...goal, target: event.target.value })}
        />
        <Field
          label="By when? (optional)"
          type="date"
          max="9999-12-31"
          value={goal.by}
          onChange={(event) => setGoal({ ...goal, by: event.target.value })}
        />
        <ErrorNote error={error} />
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : 'Start it'}
        </Button>
      </form>
    </Details>
  )
}

function readMoney(text: string): number {
  const cents = parseMoney(text)
  if (cents === null) throw new Error('Enter an amount in dollars, like 50 or 1,200.')
  return cents
}
