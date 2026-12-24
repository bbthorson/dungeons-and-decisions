import { useState } from 'react'
import type { Partner } from '../atproto/party'
import { buildLoadout } from '../domain/loadout'
import { CATEGORIES, formatRate } from '../domain/rates'
import { SIMPLICITY, SIMPLICITY_KEYS, type Simplicity, toSimplicity } from '../domain/simplicity'

const STORAGE_KEY = 'simplicity'

type Props = {
  partners: Partner[]
  me: Partner['did']
  /** What the two quizzes came to, once both are done. */
  suggested: Simplicity | null
}

export function Loadout({ partners, me, suggested }: Props) {
  // On this device only: sharing it would need a new kind of record.
  const [chosen, setChosen] = useState(() => toSimplicity(localStorage.getItem(STORAGE_KEY)))
  const simplicity = chosen ?? suggested ?? 'balanced'

  // Ties go to the first card, so both partners must list them in the same order.
  const cards = partners
    .flatMap((partner) => partner.cards.map((card) => ({ ...card, owner: partner })))
    .sort((a, b) => compare(a.rkey, b.rkey) || compare(a.owner.did, b.owner.did))
  if (cards.length === 0) return null

  function choose(next: Simplicity) {
    localStorage.setItem(STORAGE_KEY, next)
    setChosen(next)
  }

  const loadout = buildLoadout(cards, SIMPLICITY[simplicity].maxCards)
  const dinner = loadout.find(({ category }) => category === 'dining')

  return (
    <section className="menu-part space-y-4">
      {dinner && (
        <p className="bg-candle rounded-lg px-4 py-3 break-words">
          <strong>Dinner tonight?</strong> Use {dinner.card.owner.did === me ? 'your' : ownedBy(dinner.card.owner)}{' '}
          {dinner.card.name}. It earns {formatRate(dinner.rate)}.
        </p>
      )}
      <h3 className="text-2xl">Which card?</h3>
      <table className="w-full text-left">
        <thead className="sr-only">
          <tr>
            <th scope="col">Spending</th>
            <th scope="col">Card</th>
            <th scope="col">Rate</th>
          </tr>
        </thead>
        <tbody>
          {loadout.map(({ category, card, rate }) => (
            <tr key={category}>
              <th scope="row" className="w-full py-1.5 align-top font-normal">
                {/* Dots lead across to the card, as on a menu. */}
                <span className="after:border-clay flex items-baseline gap-2 after:min-w-4 after:grow after:border-b-2 after:border-dotted">
                  {category === 'other' ? 'Everything else' : CATEGORIES[category]}
                </span>
              </th>
              <td className="min-w-28 px-2 py-1.5 text-right align-top break-words">
                <strong>{card.name}</strong>
                <span className="text-smoke block text-sm">
                  {card.owner.did === me ? 'Yours' : ownedBy(card.owner)}
                </span>
              </td>
              <td className="py-1.5 text-right align-top font-bold">{formatRate(rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {/* With two cards or fewer, every choice gives the same answer. */}
      {cards.length > 2 && (
        <fieldset>
          <legend className="font-bold">How many cards will you really juggle?</legend>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
            {SIMPLICITY_KEYS.map((key) => (
              <label key={key} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="simplicity"
                  className="accent-wine"
                  checked={key === simplicity}
                  onChange={() => choose(key)}
                />
                <span>
                  {SIMPLICITY[key].label} <span className="text-smoke text-sm">
                    ({SIMPLICITY[key].detail}
                    {key === suggested && ', from your quizzes'})
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      {partners.some(({ error }) => error) && (
        <p className="text-sm">Some cards couldn't be loaded, so there may be a better pick.</p>
      )}
      <p className="text-smoke text-sm">
        This assumes you pay in full each month, and treats every point as equal. 3x hotel points can be worth less than
        2% cash back.
      </p>
    </section>
  )
}

function ownedBy({ displayName, handle }: Partner): string {
  return `${displayName ?? handle ?? 'Your partner'}'s`
}

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}
