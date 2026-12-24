import { describe, expect, it } from 'vitest'
import {
  type Answers,
  CARDS_QUESTION,
  classOf,
  comparePartners,
  type Planning,
  PLANNING_QUESTIONS,
  planningScore,
  type Result,
  SPENDING_QUESTIONS,
  type Spending,
  spendingScore,
  toPlanning,
  toResult,
  toSpending,
} from './model'
import { SIMPLICITY_KEYS, type Simplicity } from './simplicity'

const spending = (n: number) => ({ coat: n, dinner: n, lookingBack: n, justForYou: n })
const planning = (n: number) => ({ nextMonth: n, weekendAway: n, tonight: n })
const middling: Answers = { ...spending(1), ...planning(2), cards: 'balanced' }

describe('questions', () => {
  it('offers each value once', () => {
    for (const { choices } of SPENDING_QUESTIONS) expect(choices.map(({ value }) => value).sort()).toEqual([0, 1, 2])
    for (const { choices } of PLANNING_QUESTIONS) expect(choices.map(({ value }) => value).sort()).toEqual([0, 1, 2, 3])
    expect(CARDS_QUESTION.choices.map(({ value }) => value)).toEqual(SIMPLICITY_KEYS)
  })

  it("doesn't let one position decide a type", () => {
    for (const questions of [SPENDING_QUESTIONS, PLANNING_QUESTIONS]) {
      expect(new Set(questions.map(({ choices }) => choices[0].value)).size).toBeGreaterThan(1)
    }
  })
})

describe('scores', () => {
  it('spans the ranges in the doc', () => {
    expect([0, 1, 2].map((n) => spendingScore(spending(n)))).toEqual([0, 4, 8])
    expect([0, 3].map((n) => planningScore(planning(n)))).toEqual([0, 9])
  })

  it('cuts where the doc says', () => {
    expect([2, 3, 5, 6].map(toSpending)).toEqual(['hard', 'between', 'between', 'easy'])
    expect([4, 5].map(toPlanning)).toEqual(['byEar', 'ahead'])
  })

  it('refuses missing or impossible answers', () => {
    for (const bad of [-1, 3, 0.5, NaN, undefined]) {
      expect(() => toResult({ ...middling, coat: bad as number })).toThrow(RangeError)
    }
    expect(() => toResult({ ...middling, tonight: 4 })).toThrow(RangeError)
  })
})

describe('classes', () => {
  it('gives each mix of spending and planning its own class', () => {
    const from = (s: number, p: number) => classOf(toResult({ ...middling, ...spending(s), ...planning(p) }))
    expect([from(0, 3), from(0, 0)]).toEqual(['paladin', 'monk'])
    expect([from(1, 3), from(1, 0)]).toEqual(['wizard', 'bard'])
    expect([from(2, 3), from(2, 0)]).toEqual(['rogue', 'barbarian'])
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
