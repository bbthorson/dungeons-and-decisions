import { describe, expect, it } from 'vitest'
import { CLASSES } from './characters'
import {
  type Answers,
  type ClassKey,
  comparePartners,
  planningScore,
  spendingScore,
  toPlanning,
  toResult,
  toSpending,
  traitsOf,
} from './model'

/** Every answer in the middle, or as near as the scale allows. */
const middling: Answers = {
  fitsBetter: 6,
  troubleLimiting: 3,
  troubleSpending: 3,
  shoppers: 3,
  setGoals: 4,
  decideBeforehand: 3,
  considerSteps: 4,
  consultBudget: 3,
  lookToBudget: 4,
  feelBetter: 3,
  cards: 'balanced',
}
const spendsHard = { fitsBetter: 1, troubleLimiting: 1, troubleSpending: 5, shoppers: 5 }
const spendsEasily = { fitsBetter: 11, troubleLimiting: 5, troubleSpending: 1, shoppers: 1 }
const planning = (n: number) => ({
  setGoals: n,
  decideBeforehand: n,
  considerSteps: n,
  consultBudget: n,
  lookToBudget: n,
  feelBetter: n,
})

describe('scores', () => {
  it('spans the published ranges, with the last two spending questions reversed', () => {
    expect(spendingScore({ ...middling, ...spendsHard })).toBe(4)
    expect(spendingScore(middling)).toBe(15)
    expect(spendingScore({ ...middling, ...spendsEasily })).toBe(26)
    expect(planningScore({ ...middling, ...planning(1) })).toBe(6)
    expect(planningScore({ ...middling, ...planning(6) })).toBe(36)
  })

  it('cuts where the doc says', () => {
    expect([11, 12, 18, 19].map(toSpending)).toEqual(['hard', 'between', 'between', 'easy'])
    expect([20, 21].map(toPlanning)).toEqual(['byEar', 'ahead'])
  })

  it('refuses missing or impossible answers', () => {
    for (const bad of [0, 12, 2.5, NaN, undefined]) {
      expect(() => toResult({ ...middling, fitsBetter: bad as number })).toThrow(RangeError)
    }
    expect(() => toResult({ ...middling, feelBetter: 7 })).toThrow(RangeError)
  })
})

describe('classes', () => {
  it('gives each mix of spending and planning its own class', () => {
    const classOf = (spending: object, n: number) => toResult({ ...middling, ...spending, ...planning(n) }).class
    expect([classOf(spendsHard, 6), classOf(spendsHard, 1)]).toEqual(['paladin', 'monk'])
    expect([classOf({}, 6), classOf({}, 1)]).toEqual(['wizard', 'bard'])
    expect([classOf(spendsEasily, 6), classOf(spendsEasily, 1)]).toEqual(['rogue', 'barbarian'])
  })

  it('can place every class we have written', () => {
    const places = (Object.keys(CLASSES) as ClassKey[]).map((key) => JSON.stringify(traitsOf(key)))
    expect(new Set(places).size).toBe(6)
  })

  it('shares only the class and the card choice', () => {
    expect(toResult(middling)).toEqual({ class: 'wizard', cards: 'balanced' })
  })
})

describe('comparePartners', () => {
  it('is the same from both sides, and keeps the smaller card choice', () => {
    const monk = { class: 'monk', cards: 'everyEdge' } as const
    const rogue = { class: 'rogue', cards: 'simple' } as const
    const pair = { spendingApart: 2, planningDiffers: true, cards: 'simple' }
    expect(comparePartners(monk, rogue)).toEqual(pair)
    expect(comparePartners(rogue, monk)).toEqual(pair)
    expect(comparePartners(monk, monk)).toEqual({ spendingApart: 0, planningDiffers: false, cards: 'everyEdge' })
  })
})
