/**
 * The money personality model: what we ask, and how answers become a character.
 * The evidence, and what we can and can't claim, are in docs/model.md.
 *
 * Questions 1 to 10 are published scales. Their wording and scoring are only
 * tested as they stand, so don't reword, reorder or drop any.
 */
import type { CLASSES } from './characters'
import { SIMPLICITY, type Simplicity } from './simplicity'

/** Change this whenever a question, a formula or a cutoff changes. */
export const METHOD_VERSION = 1

export type ClassKey = keyof typeof CLASSES
/** How spending feels. */
export type Spending = 'hard' | 'between' | 'easy'
export type Planning = 'ahead' | 'byEar'

/** A question answered with a whole number from 1 to `max`. */
type Scale = {
  id: string
  /** Read before the question. */
  intro?: readonly string[]
  text: string
  max: number
  /** What the numbers mean. Numbers left out have no label. */
  labels: Readonly<Record<number, string>>
}

const FREQUENCY = { 1: 'Never', 2: 'Rarely', 3: 'Sometimes', 4: 'Often', 5: 'Always' }
const AGREEMENT = { 1: 'Strongly disagree', 6: 'Strongly agree' }

/** The Spendthrift-Tightwad scale: Rick, Cryder & Loewenstein (2008), appendix. */
export const SPENDING_QUESTIONS = [
  {
    id: 'fitsBetter',
    text: 'Which of the following descriptions fits you better?',
    max: 11,
    labels: {
      1: 'Tightwad (difficulty spending money)',
      6: 'About the same or neither',
      11: 'Spendthrift (difficulty controlling spending)',
    },
  },
  {
    id: 'troubleLimiting',
    intro: [
      'Some people have trouble limiting their spending: they often spend money—for example on clothes, meals, vacations, phone calls—when they would do better not to.',
      "Other people have trouble spending money. Perhaps because spending money makes them anxious, they often don't spend money on things they should spend it on.",
    ],
    text: 'How well does the first description fit you? That is, do you have trouble limiting your spending?',
    max: 5,
    labels: FREQUENCY,
  },
  {
    id: 'troubleSpending',
    text: 'How well does the second description fit you? That is, do you have trouble spending money?',
    max: 5,
    labels: FREQUENCY,
  },
  {
    id: 'shoppers',
    intro: [
      'Following is a scenario describing the behavior of two shoppers. After reading about each shopper, please answer the question that follows.',
      "Mr. A is accompanying a good friend who is on a shopping spree at a local mall. When they enter a large department store, Mr. A sees that the store has a “one-day-only-sale” where everything is priced 10-60% off. He realizes he doesn't need anything, yet can't resist and ends up spending almost $100 on stuff.",
      'Mr. B is accompanying a good friend who is on a shopping spree at a local mall. When they enter a large department store, Mr. B sees that the store has a “one-day-only-sale” where everything is priced 10-60% off. He figures he can get great deals on many items that he needs, yet the thought of spending the money keeps him from buying the stuff.',
    ],
    text: 'In terms of your own behavior, who are you more similar to, Mr. A or Mr. B?',
    max: 5,
    labels: { 1: 'Mr. A', 3: 'About the same or neither', 5: 'Mr. B' },
  },
] as const satisfies readonly Scale[]

/** Propensity to Plan for Money, Long Run: Lynch, Netemeyer, Spiller & Zammit (2010), appendix B. */
export const PLANNING_QUESTIONS = [
  {
    id: 'setGoals',
    text: 'I set financial goals for the next 1–2 months for what I want to achieve with my money.',
    max: 6,
    labels: AGREEMENT,
  },
  {
    id: 'decideBeforehand',
    text: 'I decide beforehand how my money will be used in the next 1–2 months.',
    max: 6,
    labels: AGREEMENT,
  },
  {
    id: 'considerSteps',
    text: 'I actively consider the steps I need to take to stick to my budget in the next 1–2 months.',
    max: 6,
    labels: AGREEMENT,
  },
  {
    id: 'consultBudget',
    text: 'I consult my budget to see how much money I have left for the next 1–2 months.',
    max: 6,
    labels: AGREEMENT,
  },
  {
    id: 'lookToBudget',
    text: 'I like to look to my budget for the next 1–2 months in order to get a better view of my spending in the future.',
    max: 6,
    labels: AGREEMENT,
  },
  {
    id: 'feelBetter',
    text: 'It makes me feel better to have my finances planned out in the next 1–2 months.',
    max: 6,
    labels: AGREEMENT,
  },
] as const satisfies readonly Scale[]

/** Ours, not from research. The choices are `SIMPLICITY_KEYS`. */
export const CARDS_QUESTION = 'Between the two of you, how many cards would you happily juggle?'

type ScaleId = (typeof SPENDING_QUESTIONS | typeof PLANNING_QUESTIONS)[number]['id']
export type Answers = Record<ScaleId, number> & { cards: Simplicity }

/** All a partner needs to see. Answers and scores stay with the person who gave them. */
export type Result = { class: ClassKey; cards: Simplicity }

/** Our invention: the scales are tested, the classes are not. */
const CLASS_FOR: Record<Spending, Record<Planning, ClassKey>> = {
  hard: { ahead: 'paladin', byEar: 'monk' },
  between: { ahead: 'wizard', byEar: 'bard' },
  easy: { ahead: 'rogue', byEar: 'barbarian' },
}

/** 4 to 26. Higher means spending comes more easily. */
export function spendingScore(answers: Answers): number {
  check(SPENDING_QUESTIONS, answers)
  // The last two are reverse-scored, as published.
  return answers.fitsBetter + answers.troubleLimiting + (6 - answers.troubleSpending) + (6 - answers.shoppers)
}

/** 6 to 36. Higher means more planning. */
export function planningScore(answers: Answers): number {
  check(PLANNING_QUESTIONS, answers)
  return PLANNING_QUESTIONS.reduce((sum, { id }) => sum + answers[id], 0)
}

/** The paper's own cutoffs. */
export function toSpending(score: number): Spending {
  return score <= 11 ? 'hard' : score <= 18 ? 'between' : 'easy'
}

/** The paper has no cutoff. 21 is the middle of the scale. */
export function toPlanning(score: number): Planning {
  return score >= 21 ? 'ahead' : 'byEar'
}

export function toResult(answers: Answers): Result {
  const spending = toSpending(spendingScore(answers))
  const planning = toPlanning(planningScore(answers))
  return { class: CLASS_FOR[spending][planning], cards: answers.cards }
}

/** Where a class sits, so partners can be compared without seeing each other's scores. */
export function traitsOf(key: ClassKey): { spending: Spending; planning: Planning } {
  for (const spending of ['hard', 'between', 'easy'] as const) {
    for (const planning of ['ahead', 'byEar'] as const) {
      if (CLASS_FOR[spending][planning] === key) return { spending, planning }
    }
  }
  throw new Error(`No traits for ${key}`)
}

export type Pair = {
  /** 0 alike, 1 a step apart, 2 opposites. Bigger differences go with more conflict over money. */
  spendingApart: 0 | 1 | 2
  planningDiffers: boolean
  /** What both would be happy to juggle: the smaller answer. */
  cards: Simplicity
}

/** The same whichever partner comes first. */
export function comparePartners(a: Result, b: Result): Pair {
  const [traitsA, traitsB] = [traitsOf(a.class), traitsOf(b.class)]
  const step = { hard: 0, between: 1, easy: 2 }
  return {
    spendingApart: Math.abs(step[traitsA.spending] - step[traitsB.spending]) as Pair['spendingApart'],
    planningDiffers: traitsA.planning !== traitsB.planning,
    cards: SIMPLICITY[a.cards].maxCards <= SIMPLICITY[b.cards].maxCards ? a.cards : b.cards,
  }
}

/** A missing or impossible answer must never quietly become a class. */
function check(questions: readonly { id: ScaleId; max: number }[], answers: Answers): void {
  for (const { id, max } of questions) {
    const answer = answers[id]
    if (!Number.isInteger(answer) || answer < 1 || answer > max) {
      throw new RangeError(`${id} must be a whole number from 1 to ${max}`)
    }
  }
}
