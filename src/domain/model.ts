/**
 * The money personality model: what we ask, and how answers become a character.
 * The questions are ours, inspired by research but untested. docs/model.md says
 * what they're after and what we can and can't claim.
 */
import type { CLASSES, PLANNERS, TABLES } from './characters'
import { SIMPLICITY, type Simplicity } from './simplicity'

/** Change this whenever a question, a formula or a cutoff changes. */
export const METHOD_VERSION = 2

export type ClassKey = keyof typeof CLASSES
/** How spending feels. */
export type Spending = 'hard' | 'between' | 'easy'
export type Planning = 'ahead' | 'byEar'

type Question<Value> = {
  id: string
  text: string
  /** In the order shown, which changes between questions so one position never means one type. */
  choices: readonly { text: string; value: Value }[]
}

/** 0 when spending is hard, 2 when it's easy. */
export const SPENDING_QUESTIONS = [
  {
    id: 'coat',
    text: "You've found a coat you love. You need one, it fits, and you can afford it. What happens next?",
    choices: [
      { text: 'I go home to think about it, and I may never go back.', value: 0 },
      { text: 'I check the price is fair, then buy it.', value: 1 },
      { text: 'I wear it out of the shop.', value: 2 },
    ],
  },
  {
    id: 'dinner',
    text: 'It was a lovely dinner, and here comes your share of the bill. What do you feel?',
    choices: [
      { text: 'Not much. It was a lovely dinner.', value: 2 },
      { text: "A small wince, then it's gone.", value: 1 },
      { text: "I'm still adding it up on the way home.", value: 0 },
    ],
  },
  {
    id: 'lookingBack',
    text: 'Which do you catch yourself saying more often?',
    choices: [
      { text: '“I should have just bought it.”', value: 0 },
      { text: 'Neither one, really.', value: 1 },
      { text: '“I didn\'t need to buy that.”', value: 2 },
    ],
  },
  {
    id: 'justForYou',
    text: "Here's $100. It has to go on something just for you, by Sunday. How does that sound?",
    choices: [
      { text: 'Easy. I knew what I wanted before you finished asking.', value: 2 },
      { text: "Nice. I'll find something.", value: 1 },
      { text: "Harder than you'd think. Can I save it instead?", value: 0 },
    ],
  },
] as const satisfies readonly Question<number>[]

/** 0 for taking it as it comes, 3 for planning well ahead. */
export const PLANNING_QUESTIONS = [
  {
    id: 'nextMonth',
    text: "How much of next month's money already has a job to do?",
    choices: [
      { text: 'Nearly all of it.', value: 3 },
      { text: "The bills, and a few things I'm looking forward to.", value: 2 },
      { text: 'The bills. The rest will sort itself out.', value: 1 },
      { text: 'Ask me next month.', value: 0 },
    ],
  },
  {
    id: 'weekendAway',
    text: "Friends want a weekend away, six weeks from now. You're going. What about the money?",
    choices: [
      { text: "I'll see where things stand afterward.", value: 0 },
      { text: "I'll check the week before.", value: 1 },
      { text: "I'll make a rough guess now and keep it in mind.", value: 2 },
      { text: "I'll work out the cost and start setting it aside.", value: 3 },
    ],
  },
  {
    id: 'tonight',
    text: "Suppose we went over next month's money tonight, just you and me. How's that?",
    choices: [
      { text: 'Lovely. I like knowing.', value: 3 },
      { text: "Fine. I'd be glad once it was done.", value: 2 },
      { text: 'Maybe another night.', value: 1 },
      { text: "I'd rather wash every mug in the place.", value: 0 },
    ],
  },
] as const satisfies readonly Question<number>[]

export const CARDS_QUESTION = {
  id: 'cards',
  text: 'How many cards would you two happily juggle?',
  choices: [
    { text: 'Two at most. Keep it simple.', value: 'simple' },
    { text: 'Up to four, if they earn their place.', value: 'balanced' },
    { text: 'As many as it takes. I like getting every last point.', value: 'everyEdge' },
  ],
} as const satisfies Question<Simplicity>

type SpendingAnswers = Record<(typeof SPENDING_QUESTIONS)[number]['id'], number>
type PlanningAnswers = Record<(typeof PLANNING_QUESTIONS)[number]['id'], number>
/** The value of the choice picked, by question. */
export type Answers = SpendingAnswers & PlanningAnswers & { cards: Simplicity }

/**
 * All a partner needs to see. Answers and scores stay with the person who gave them.
 * It holds traits and not a class, so a class can be renamed after people have saved results.
 */
export type Result = { spending: Spending; planning: Planning; cards: Simplicity }

const CLASS_FOR: Record<Spending, Record<Planning, ClassKey>> = {
  hard: { ahead: 'paladin', byEar: 'monk' },
  between: { ahead: 'wizard', byEar: 'bard' },
  easy: { ahead: 'rogue', byEar: 'barbarian' },
}

/** 0 to 8. Higher means spending comes more easily. */
export function spendingScore(answers: SpendingAnswers): number {
  return total(SPENDING_QUESTIONS, answers)
}

/** 0 to 9. Higher means more planning. */
export function planningScore(answers: PlanningAnswers): number {
  return total(PLANNING_QUESTIONS, answers)
}

/** Our own cutoffs: a person who always picks the middle choice is in the middle. */
export function toSpending(score: number): Spending {
  return score <= 2 ? 'hard' : score <= 5 ? 'between' : 'easy'
}

/** Half of the range is 4.5, so nobody lands exactly in the middle. */
export function toPlanning(score: number): Planning {
  return score >= 5 ? 'ahead' : 'byEar'
}

export function toResult(answers: Answers): Result {
  return {
    spending: toSpending(spendingScore(answers)),
    planning: toPlanning(planningScore(answers)),
    cards: answers.cards,
  }
}

export function classOf({ spending, planning }: Pick<Result, 'spending' | 'planning'>): ClassKey {
  return CLASS_FOR[spending][planning]
}

export type Pair = {
  table: keyof typeof TABLES
  planners: keyof typeof PLANNERS
  /** What both would be happy to juggle: the smaller answer. */
  cards: Simplicity
}

/** The same whichever partner comes first. */
export function comparePartners(a: Result, b: Result): Pair {
  const ahead = [a, b].filter(({ planning }) => planning === 'ahead').length
  return {
    table: tableFor(a.spending, b.spending),
    planners: ahead === 2 ? 'both' : ahead === 1 ? 'one' : 'neither',
    cards: SIMPLICITY[a.cards].maxCards <= SIMPLICITY[b.cards].maxCards ? a.cards : b.cards,
  }
}

function tableFor(a: Spending, b: Spending): keyof typeof TABLES {
  // Anyone in between is at most a step from their partner.
  if (a === 'between' || b === 'between') return 'windowSeat'
  if (a !== b) return 'saltAndHoney'
  return a === 'hard' ? 'quietCorner' : 'longTable'
}

function total<Id extends string>(
  questions: readonly (Question<number> & { id: Id })[],
  answers: Record<Id, number>,
): number {
  let sum = 0
  for (const { id, choices } of questions) {
    // A missing or impossible answer must never quietly become a class.
    if (!choices.some(({ value }) => value === answers[id])) throw new RangeError(`No such answer to ${id}`)
    sum += answers[id]
  }
  return sum
}
