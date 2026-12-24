import { describe, expect, it } from 'vitest'
import { parseDay, perMonth, tallyGoals } from './goals'
import { formatMoney, parseMoney } from './money'

describe('money', () => {
  it('reads amounts as cents', () => {
    expect(['3000', '$1,200', ' 45.5 ', '19.99', '1.15'].map(parseMoney)).toEqual([300_000, 120_000, 4550, 1999, 115])
  })

  it('refuses anything else', () => {
    for (const text of ['', '0', '0.00', '-5', '1,20', '1.234', 'lots', '1e5', '9999999999999']) {
      expect(parseMoney(text), text).toBeNull()
    }
  })

  it('writes them back', () => {
    expect([300_000, 4550, 1].map(formatMoney)).toEqual(['$3,000', '$45.50', '$0.01'])
  })
})

const at = (day: number) => `2026-12-0${day}T10:00:00Z`
const lisbon = { rkey: 'a', name: 'Lisbon', target: 300_000, createdAt: at(1) }
const sofa = { rkey: 'a', name: 'Sofa', target: 90_000, createdAt: at(2) }
const put = (rkey: string, goalOwner: string, goalKey: string, amount: number, day: number) => ({
  rkey,
  goalOwner,
  goalKey,
  amount,
  createdAt: at(day),
})
const sam = {
  did: 'did:sam',
  goals: [lisbon],
  contributions: [put('1', 'did:sam', 'a', 20_000, 2), put('2', 'did:robin', 'a', 500, 3), put('3', 'did:sam', 'gone', 7, 3)],
}
// Robin's goal has the same key as Sam's: only the owner tells them apart.
const robin = { did: 'did:robin', goals: [sofa], contributions: [put('1', 'did:sam', 'a', 6000, 4)] }

describe('tallyGoals', () => {
  it("adds up both people's contributions to the right goal", () => {
    const goals = tallyGoals([sam, robin])
    expect(goals.map(({ name, total }) => [name, total])).toEqual([
      ['Lisbon', 26_000],
      ['Sofa', 500],
    ])
    expect(goals[0]?.shares).toEqual([
      { who: sam, amount: 20_000 },
      { who: robin, amount: 6000 },
    ])
    expect(goals[0]?.contributions.map(({ amount }) => amount)).toEqual([6000, 20_000])
  })

  it('lists goals the same way for both people', () => {
    const names = (goals: { name: string }[]) => goals.map(({ name }) => name)
    expect(names(tallyGoals([robin, sam]))).toEqual(names(tallyGoals([sam, robin])))
  })
})

describe('dates', () => {
  it('accepts only real days', () => {
    expect(parseDay('2027-05-01')).toEqual(new Date(2027, 4, 1))
    for (const text of [undefined, '', '2027-02-30', '2027-13-01', '05/01/2027', 'whenever..']) {
      expect(parseDay(text)).toBeNull()
    }
  })

  it('splits what remains over the full months left', () => {
    const now = new Date(2026, 11, 24)
    expect(perMonth(100_000, new Date(2027, 3, 24), now)).toBe(25_000)
    expect(perMonth(100_000, new Date(2027, 3, 23), now)).toBe(33_400)
    expect(perMonth(100_000, new Date(2027, 1, 23), now)).toBeNull()
    expect(perMonth(100_000, new Date(2026, 5, 1), now)).toBeNull()
  })
})
