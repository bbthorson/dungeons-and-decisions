import type { ReactNode } from 'react'
import type { Partner } from '../atproto/party'
import { CLASSES, PLANNERS, TABLES } from '../domain/characters'
import { classOf, comparePartners, type Result } from '../domain/model'
import { nameOf } from '../domain/names'
import { SIMPLICITY } from '../domain/simplicity'
import { Button, Panel } from '../ui'

type Props = { me: Partner; partner: Partner | undefined; onQuiz: () => void }

/** Each person's character, then the two together. A partner's stays hidden until you have your own. */
export function Characters({ me, partner, onQuiz }: Props) {
  // Their quiz may be saved but unreadable just now, so don't say it isn't there.
  const waitingFor = partner && !partner.error && !partner.result

  if (!me.result) {
    return (
      <Panel title="Who are you at this table?">
        <p>Eleven questions in three short parts. You'll learn something after each. There are no wrong answers, only regulars I haven't met yet.</p>
        {partner?.result && <p>{nameOf(partner)} has a character already. You'll see it once you have yours.</p>}
        <Button onClick={onQuiz}>Take the quiz</Button>
      </Panel>
    )
  }

  return (
    <>
      <Character title="Your character" traits={me.result}>
        {waitingFor && <p>You'll see your table once {nameOf(partner)} has taken the quiz too.</p>}
        <Button quiet onClick={onQuiz}>
          Take it again
        </Button>
      </Character>
      {partner?.result && (
        <>
          {/* The writing says "you", so make clear who it's talking to. */}
          <Character title={`What I told ${nameOf(partner)}`} traits={partner.result} />
          <Table results={[me.result, partner.result]} />
        </>
      )}
    </>
  )
}

type CharacterProps = { title: string; traits: Pick<Result, 'spending' | 'planning'>; children?: ReactNode }

export function Character({ title, traits, children }: CharacterProps) {
  const character = CLASSES[classOf(traits)]
  return (
    <Panel title={title}>
      <div>
        <h3 className="text-3xl">{character.name}</h3>
        <p className="font-display text-xl font-medium italic">{character.title}</p>
      </div>
      <p>{character.description}</p>
      {children}
    </Panel>
  )
}

export function Table({ results: [mine, theirs], children }: { results: [Result, Result]; children?: ReactNode }) {
  const pair = comparePartners(mine, theirs)
  const table = TABLES[pair.table]
  return (
    <Panel title="Your table">
      <h3 className="text-3xl">{table.name}</h3>
      <p>{table.description}</p>
      <p>{PLANNERS[pair.planners]}</p>
      <p>
        You'll go by the smaller of your two answers on cards: {SIMPLICITY[pair.cards].detail}.
      </p>
      {children}
    </Panel>
  )
}
