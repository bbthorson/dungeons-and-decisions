import { type ReactNode, useEffect, useRef, useState } from 'react'
import type { Partner } from '../atproto/party'
import { CLASSES, REVEALS } from '../domain/characters'
import {
  type Answers,
  CARDS_QUESTION,
  PLANNING_QUESTIONS,
  type Result,
  SPENDING_QUESTIONS,
  classOf,
  planningScore,
  spendingScore,
  toPlanning,
  toResult,
  toSpending,
} from '../domain/model'
import { nameOf } from '../domain/names'
import type { Simplicity } from '../domain/simplicity'
import { Button, ErrorNote, Panel, useAction } from '../ui'
import { Character, TableAdvice, tableOf } from './Characters'

type Part = keyof typeof REVEALS

const TITLES: Record<Part, string> = {
  spending: 'Part 1 of 3: Spending',
  planning: 'Part 2 of 3: Planning',
  cards: 'Part 3 of 3: Cards',
}

/** One question a page. */
const PAGES = [
  ...SPENDING_QUESTIONS.map((question) => ({ part: 'spending' as const, question })),
  ...PLANNING_QUESTIONS.map((question) => ({ part: 'planning' as const, question })),
  { part: 'cards' as const, question: CARDS_QUESTION },
]

type Props = { partner: Partner | undefined; onSave: (result: Result) => Promise<unknown>; onClose: () => void }

/** Answers live only here, and are gone once the quiz closes. */
export function Quiz({ partner, onSave, onClose }: Props) {
  const [answers, setAnswers] = useState<Partial<Answers>>({})
  const [index, setIndex] = useState(0)
  /** Showing what the part just finished says. */
  const [revealing, setRevealing] = useState(false)
  const { busy, error, run } = useAction()
  const top = useRef<HTMLDivElement>(null)
  const { part, question } = PAGES[index]!
  const startsPart = PAGES[index - 1]?.part !== part
  const endsPart = PAGES[index + 1]?.part !== part

  useEffect(() => {
    top.current?.focus({ preventScroll: true })
    top.current?.scrollIntoView()
  }, [index, revealing])

  function next() {
    setRevealing(false)
    setIndex(index + 1)
  }

  // Picking a choice answers the page and moves on, so by each reveal its part is complete.
  function pick(value: number | Simplicity) {
    const answered = { ...answers, [question.id]: value }
    setAnswers(answered)
    if (!endsPart) next()
    else if (part !== 'cards') setRevealing(true)
    else
      void run(async () => {
        await onSave(toResult(answered as Answers))
        setRevealing(true)
      })
  }

  let content: ReactNode
  if (revealing) {
    content = (
      <Reveal part={part} answers={answers as Answers} partner={partner}>
        <div className="flex items-center gap-4">
          <Button onClick={part === 'cards' ? onClose : next}>
            {part === 'spending' ? 'On to planning' : part === 'planning' ? 'One question left' : 'Done'}
          </Button>
          {/* One tap ends a part, so leave a way back from the wrong one. The last part is already saved. */}
          {part !== 'cards' && (
            <Button quiet onClick={() => setRevealing(false)}>
              Back
            </Button>
          )}
        </div>
      </Reveal>
    )
  } else {
    content = (
      <Panel title={TITLES[part]}>
        {index === 0 && (
          <p>
            Answer for yourself, not as a couple. Nobody sees your answers, not even your partner. We only save what
            they come to: how spending feels, whether you plan ahead, and how many cards you'd juggle. If you stop
            partway, you'll start again next time.
          </p>
        )}
        <p className="text-smoke text-sm">
          Question {index + 1} of {PAGES.length}
        </p>
        {/* New buttons for each question, so none keeps the last one's focus. */}
        <fieldset key={question.id} disabled={busy} className="space-y-3">
          <legend className="font-display mb-4 text-xl font-medium italic">{question.text}</legend>
          {question.choices.map(({ text, value }) => (
            <button
              key={value}
              type="button"
              aria-pressed={answers[question.id] === value}
              className="border-clay hover:border-wine aria-pressed:bg-wine aria-pressed:text-linen block w-full cursor-pointer rounded-lg border bg-white px-4 py-3 text-left disabled:cursor-wait disabled:opacity-60"
              onClick={() => pick(value)}
            >
              {text}
            </button>
          ))}
        </fieldset>
        <ErrorNote error={error} />
        {busy && <p role="status">Saving…</p>}
        <Button quiet disabled={busy} onClick={() => (startsPart ? onClose() : setIndex(index - 1))}>
          {!startsPart ? 'Back' : index === 0 ? 'Not now' : 'Stop here'}
        </Button>
      </Panel>
    )
  }

  return (
    <div ref={top} tabIndex={-1} className="scroll-mt-4 space-y-5 outline-none">
      {content}
    </div>
  )
}

type RevealProps = { part: Part; answers: Answers; partner: Partner | undefined; children: ReactNode }

function Reveal({ part, answers, partner, children }: RevealProps) {
  // Only what's been answered so far can be scored.
  if (part === 'spending') {
    return (
      <Heard {...REVEALS.spending[toSpending(spendingScore(answers))]}>
        <p>That's half of your character. How you plan is the other half.</p>
        {children}
      </Heard>
    )
  }
  const spending = toSpending(spendingScore(answers))
  const planning = toPlanning(planningScore(answers))
  if (part === 'planning') {
    return (
      <>
        <Heard {...REVEALS.planning[planning]} />
        <Panel title="Which makes you">
          <Character traits={{ spending, planning }} size={176} />
          <p>{CLASSES[classOf({ spending, planning })].description}</p>
          {children}
        </Panel>
      </>
    )
  }
  const mine = toResult(answers)
  if (partner?.result) {
    return (
      <>
        <Heard {...REVEALS.cards[mine.cards]} />
        <Panel title="Your table">
          <h4 className="text-3xl">{tableOf([mine, partner.result]).name}</h4>
          <TableAdvice results={[mine, partner.result]} />
          {children}
        </Panel>
      </>
    )
  }
  return (
    <Heard {...REVEALS.cards[mine.cards]}>
      <p>
        Your character is saved. You'll see your table once {partner ? nameOf(partner) : 'your partner'} has taken the
        quiz too.
      </p>
      {children}
    </Heard>
  )
}

function Heard({ title, description, children }: { title: string; description: string; children?: ReactNode }) {
  return (
    <Panel title="What I heard">
      <h4 className="text-3xl">{title}</h4>
      <p>{description}</p>
      {children}
    </Panel>
  )
}
