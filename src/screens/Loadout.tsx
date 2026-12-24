import { useState } from 'react'
import type { Partner } from '../atproto/party'
import { buildLoadout } from '../domain/loadout'
import { CATEGORIES, formatRate } from '../domain/rates'
import { SIMPLICITY, SIMPLICITY_KEYS, type Simplicity, toSimplicity } from '../domain/simplicity'
import { Panel } from '../ui'

const STORAGE_KEY = 'simplicity'

type Props = { partners: Partner[]; me: Partner['did'] }

export function Loadout({ partners, me }: Props) {
  // On this device only: sharing it would need a new kind of record.
  const [simplicity, setSimplicity] = useState(() => toSimplicity(localStorage.getItem(STORAGE_KEY)))

  // Ties go to the first card, so both partners must list them in the same order.
  const cards = partners
    .flatMap((partner) => partner.cards.map((card) => ({ ...card, owner: partner })))
    .sort((a, b) => compare(a.rkey, b.rkey) || compare(a.owner.did, b.owner.did))
  if (cards.length === 0) return null

  function choose(next: Simplicity) {
    localStorage.setItem(STORAGE_KEY, next)
    setSimplicity(next)
  }

  return (
    <Panel title="Which card?">
      {/* With two cards or fewer, every choice gives the same answer. */}
      {cards.length > 2 && (
        <fieldset>
          <legend className="font-semibold">How many cards will you really juggle?</legend>
          <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
            {SIMPLICITY_KEYS.map((key) => (
              <label key={key} className="flex items-center gap-2">
                <input
                  type="radio"
                  name="simplicity"
                  className="accent-leather"
                  checked={key === simplicity}
                  onChange={() => choose(key)}
                />
                <span>
                  {SIMPLICITY[key].label} <span className="text-faded text-sm">({SIMPLICITY[key].detail})</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <table className="w-full text-left">
        <thead className="sr-only">
          <tr>
            <th scope="col">Spending</th>
            <th scope="col">Card</th>
            <th scope="col">Rate</th>
          </tr>
        </thead>
        <tbody className="divide-leather/20 divide-y">
          {buildLoadout(cards, SIMPLICITY[simplicity].maxCards).map(({ category, card, rate }) => (
            <tr key={category}>
              <th scope="row" className="py-2 pr-3 font-normal">
                {category === 'other' ? 'Everything else' : CATEGORIES[category]}
              </th>
              <td className="py-2 pr-3 break-words">
                <strong>{card.name}</strong>
                <span className="text-faded block text-sm">
                  {card.owner.did === me ? 'Yours' : `${card.owner.displayName ?? card.owner.handle ?? 'Your partner'}'s`}
                </span>
              </td>
              <td className="py-2 text-right font-semibold">{formatRate(rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {partners.some(({ error }) => error) && (
        <p className="text-sm">Some cards couldn't be loaded, so there may be a better pick.</p>
      )}
      <p className="text-faded text-sm">
        This treats every point as equal. 3x hotel points can be worth less than 2% cash back.
      </p>
    </Panel>
  )
}

function compare(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0
}
