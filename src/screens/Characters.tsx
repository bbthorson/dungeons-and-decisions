import type { ReactNode } from 'react'
import type { Partner } from '../atproto/party'
import { CLASSES, PLANNERS, TABLES } from '../domain/characters'
import { type Result, classOf, comparePartners } from '../domain/model'
import { nameOf } from '../domain/names'
import { SIMPLICITY } from '../domain/simplicity'
import { Emblem } from '../Emblem'
import { Button, Details, Panel } from '../ui'

type Traits = Pick<Result, 'spending' | 'planning'>

/** An emblem over the class and its title. */
export function Character({ traits, size }: { traits: Traits; size: number }) {
  const key = classOf(traits)
  return (
    <div className="flex flex-col items-center text-center">
      <Emblem of={key} size={size} />
      <h3 className="mt-3 text-3xl">{CLASSES[key].name}</h3>
      <p className="font-display text-xl font-medium italic">{CLASSES[key].title}</p>
    </div>
  )
}

/** The writing says "you", so `label` has to make clear who it's talking to. */
export function CharacterDetails({ label, traits, children }: { label: string; traits: Traits; children?: ReactNode }) {
  return (
    <Details label={label}>
      <p>{CLASSES[classOf(traits)].description}</p>
      {children}
    </Details>
  )
}

export function QuizInvitation({ partner, onQuiz }: { partner: Partner | undefined; onQuiz: () => void }) {
  return (
    <Panel title="Who are you at this table?">
      <p>
        Eight questions in three short parts. You'll learn something after each. There are no wrong answers, only regulars
        I haven't met yet.
      </p>
      {partner?.result && <p>{nameOf(partner)} has a character already. You'll see it once you have yours.</p>}
      <Button onClick={onQuiz}>Take the quiz</Button>
    </Panel>
  )
}

export function tableOf([mine, theirs]: [Result, Result]) {
  return TABLES[comparePartners(mine, theirs).table]
}

/** What the two of them make together. The table's name goes above it. */
export function TableAdvice({ results }: { results: [Result, Result] }) {
  const pair = comparePartners(...results)
  return (
    <>
      <p className="font-display text-xl font-medium italic">{TABLES[pair.table].description}</p>
      <p>{PLANNERS[pair.planners]}</p>
      <p>You'll go by the smaller of your two answers on cards: {SIMPLICITY[pair.cards].detail}.</p>
    </>
  )
}
