import { useState } from 'react'
import { type PartyClient, addCard } from '../atproto/party'
import { CATEGORIES, CATEGORY_KEYS, type Category, parseRate } from '../domain/rates'
import { Button, ErrorNote, Field, Panel, useAction } from '../ui'

const BLANK = { name: '', issuer: '', baseRate: '1' }

export function AddCard({ space, onAdded }: { space: PartyClient; onAdded: () => Promise<unknown> }) {
  const [card, setCard] = useState(BLANK)
  const [rates, setRates] = useState<Partial<Record<Category, string>>>({})
  const { busy, error, run } = useAction()

  async function save() {
    const baseRate = parseRate(card.baseRate)
    if (baseRate === null) throw new Error('Enter the everyday rate as a number, like 1.5.')
    const categoryRates: Partial<Record<Category, number>> = {}
    for (const key of CATEGORY_KEYS) {
      const text = rates[key]?.trim()
      if (!text) continue
      const rate = parseRate(text)
      if (rate === null) throw new Error(`Enter the ${CATEGORIES[key]} rate as a number, like 3.`)
      categoryRates[key] = rate
    }
    await addCard(space, { name: card.name.trim(), issuer: card.issuer.trim(), baseRate, categoryRates })
    setCard(BLANK)
    setRates({})
    await onAdded()
  }

  return (
    <Panel title="Add a card">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          void run(save)
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            label="Card name"
            placeholder="Sapphire Preferred"
            hint="Just the name. Never the card number."
            autoComplete="off"
            required
            pattern=".*\S.*"
            maxLength={80}
            value={card.name}
            onChange={(event) => setCard({ ...card, name: event.target.value })}
          />
          <Field
            label="Issuer"
            placeholder="Chase"
            autoComplete="off"
            required
            pattern=".*\S.*"
            maxLength={80}
            value={card.issuer}
            onChange={(event) => setCard({ ...card, issuer: event.target.value })}
          />
        </div>
        <Field
          label="Everyday rate"
          hint="Points or percent back per dollar."
          inputMode="decimal"
          required
          value={card.baseRate}
          onChange={(event) => setCard({ ...card, baseRate: event.target.value })}
        />
        <details>
          <summary className="cursor-pointer font-bold">Bonus categories</summary>
          <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {CATEGORY_KEYS.map((key) => (
              <Field
                key={key}
                label={CATEGORIES[key]}
                inputMode="decimal"
                value={rates[key] ?? ''}
                onChange={(event) => setRates({ ...rates, [key]: event.target.value })}
              />
            ))}
          </div>
        </details>
        <ErrorNote error={error} />
        <Button type="submit" disabled={busy}>
          {busy ? 'Adding…' : 'Add card'}
        </Button>
      </form>
    </Panel>
  )
}
