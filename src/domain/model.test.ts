import { describe, expect, it } from 'vitest'
import {
  type Answers,
  classOf,
  comparePartners,
  type Planning,
  planningScore,
  type Result,
  type Spending,
  spendingScore,
  toPlanning,
  toResult,
  toSpending,
} from './model'
import type { Simplicity } from './simplicity'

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
    const from = (spending: object, n: number) => classOf(toResult({ ...middling, ...spending, ...planning(n) }))
    expect([from(spendsHard, 6), from(spendsHard, 1)]).toEqual(['paladin', 'monk'])
    expect([from({}, 6), from({}, 1)]).toEqual(['wizard', 'bard'])
    expect([from(spendsEasily, 6), from(spendsEasily, 1)]).toEqual(['rogue', 'barbarian'])
  })

  it('shares only traits and the card choice', () => {
    expect(toResult(middling)).toEqual({ spending: 'between', planning: 'ahead', cards: 'balanced' })
  })
})

describe('comparePartners', () => {
  const person = (spending: Spending, planning: Planning = 'ahead', cards: Simplicity = 'balanced'): Result => ({
    spending,
    planning,
    cards,
  })

  it.each([
    ['hard', 'hard', 'quietCorner'],
    ['hard', 'between', 'windowSeat'],
    ['between', 'between', 'windowSeat'],
    ['between', 'easy', 'windowSeat'],
    ['easy', 'easy', 'longTable'],
    ['hard', 'easy', 'saltAndHoney'],
  ] as const)('seats %s and %s at %s, from either side', (a, b, table) => {
    expect(comparePartners(person(a), person(b)).table).toBe(table)
    expect(comparePartners(person(b), person(a)).table).toBe(table)
  })

  it('counts the planners and keeps the smaller card choice', () => {
    const planner = person('hard', 'ahead', 'everyEdge')
    const improviser = person('hard', 'byEar', 'simple')
    expect(comparePartners(planner, planner)).toMatchObject({ planners: 'both', cards: 'everyEdge' })
    expect(comparePartners(planner, improviser)).toMatchObject({ planners: 'one', cards: 'simple' })
    expect(comparePartners(improviser, planner)).toMatchObject({ planners: 'one', cards: 'simple' })
    expect(comparePartners(improviser, improviser)).toMatchObject({ planners: 'neither', cards: 'simple' })
  })
})
