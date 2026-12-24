import { type ReactNode, useEffect, useRef } from 'react'
import type { Partner } from '../atproto/party'
import { CLASSES, PLANNERS, TABLES } from '../domain/characters'
import { classOf, comparePartners, type Result } from '../domain/model'
import { nameOf } from '../domain/names'
import { Button, Panel } from '../ui'

type Props = { me: Partner; partner: Partner | undefined; arriving: boolean; onQuiz: () => void }

/** Each person's character, then the two together. A partner's stays hidden until you have your own. */
export function Characters({ me, partner, arriving, onQuiz }: Props) {
  const top = useRef<HTMLDivElement>(null)
  // Straight from the quiz, go to what it said.
  useEffect(() => {
    if (arriving) top.current?.scrollIntoView()
  }, [arriving])

  // Their quiz may be saved but unreadable just now, so don't say it isn't there.
  const waitingFor = partner && !partner.error && !partner.result

  if (!me.result) {
    return (
      <Panel title="Who are you at this table?">
        <p>Eleven questions, about three minutes. There are no wrong answers, only regulars I haven't met yet.</p>
        {partner?.result && <p>{nameOf(partner)} has a character already. You'll see it once you have yours.</p>}
        <Button onClick={onQuiz}>Take the quiz</Button>
      </Panel>
    )
  }

  return (
    <div ref={top} className="space-y-6">
      <Character title="Your character" result={me.result}>
        {waitingFor && <p>You'll see your table once {nameOf(partner)} has taken the quiz too.</p>}
        <Button quiet onClick={onQuiz}>
          Take it again
        </Button>
      </Character>
      {partner?.result && (
        <>
          {/* The writing says "you", so make clear who it's talking to. */}
          <Character title={`What I told ${nameOf(partner)}`} result={partner.result} />
          <Table results={[me.result, partner.result]} />
        </>
      )}
    </div>
  )
}

function Character({ title, result, children }: { title: string; result: Result; children?: ReactNode }) {
  const character = CLASSES[classOf(result)]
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

function Table({ results: [mine, theirs] }: { results: [Result, Result] }) {
  const pair = comparePartners(mine, theirs)
  const table = TABLES[pair.table]
  return (
    <Panel title="Your table">
      <h3 className="text-3xl">{table.name}</h3>
      <p>{table.description}</p>
      <p>{PLANNERS[pair.planners]}</p>
    </Panel>
  )
}
