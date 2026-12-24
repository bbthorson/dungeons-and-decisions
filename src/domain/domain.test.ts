import { describe, expect, it } from 'vitest'
import { COMPOSITIONS } from './characters'
import { buildLoadout } from './loadout'
import { formatRate, parseRate } from './rates'
import { toSimplicity } from './simplicity'

const everyday = { name: 'Everyday', baseRate: 200 }
const foodie = { name: 'Foodie', baseRate: 100, categoryRates: { dining: 400, groceries: 400 } }
const flyer = { name: 'Flyer', baseRate: 100, categoryRates: { travel: 500 } }

const plan = (maxCards: number) =>
  Object.fromEntries(buildLoadout([everyday, foodie, flyer], maxCards).map((e) => [e.category, e.card.name]))

describe('buildLoadout', () => {
  it('picks the best card for each category', () => {
    expect(plan(COMPOSITIONS.rivalry.maxCards)).toMatchObject({
      dining: 'Foodie',
      groceries: 'Foodie',
      travel: 'Flyer',
      gas: 'Everyday',
      other: 'Everyday',
    })
  })

  it('drops the least useful card for couples who want it simple', () => {
    expect(plan(COMPOSITIONS.dualAvoider.maxCards)).toMatchObject({ dining: 'Foodie', travel: 'Everyday' })
  })

  it('has nothing to say without cards', () => {
    expect(buildLoadout([], 2)).toEqual([])
  })
})

describe('toSimplicity', () => {
  it('falls back when nothing usable was saved', () => {
    expect(toSimplicity('simple')).toBe('simple')
    expect(toSimplicity(null)).toBe('balanced')
    expect(toSimplicity('toString')).toBe('balanced')
  })
})

describe('rates', () => {
  it('stores hundredths', () => {
    expect(parseRate('1.5')).toBe(150)
    expect(parseRate(' 3 ')).toBe(300)
    expect(parseRate('1.15')).toBe(115)
    expect(formatRate(150)).toBe('1.5x')
  })

  it('rejects anything else', () => {
    for (const text of ['', 'lots', '-1', '1.555', '101']) expect(parseRate(text)).toBeNull()
  })
})
