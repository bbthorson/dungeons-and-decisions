import { type ReactNode, useEffect, useRef, useState } from 'react'
import type { Partner } from '../atproto/party'
import { REVEALS } from '../domain/characters'
import {
  type Answers,
  CARDS_QUESTION,
  PLANNING_QUESTIONS,
  type Result,
  SPENDING_QUESTIONS,
  type ScaleQuestion,
  planningScore,
  spendingScore,
  toPlanning,
  toResult,
  toSpending,
} from '../domain/model'
import { nameOf } from '../domain/names'
import { SIMPLICITY, SIMPLICITY_KEYS } from '../domain/simplicity'
import { Button, ErrorNote, Panel, useAction } from '../ui'
import { Character, Table } from './Characters'

type Part = keyof typeof REVEALS

const TITLES: Record<Part, string> = {
  spending: 'Part 1 of 3: Spending',
  planning: 'Part 2 of 3: Planning',
  cards: 'Part 3 of 3: Cards',
}

/** The questions in their published order. The second and third share one passage, so they stay together. */
const PAGES: { part: Part; numbers: string; questions: readonly ScaleQuestion[] }[] = [
  { part: 'spending', numbers: 'Question 1', questions: SPENDING_QUESTIONS.slice(0, 1) },
  { part: 'spending', numbers: 'Questions 2 and 3', questions: SPENDING_QUESTIONS.slice(1, 3) },
  { part: 'spending', numbers: 'Question 4', questions: SPENDING_QUESTIONS.slice(3) },
  { part: 'planning', numbers: 'Questions 5 and 6', questions: PLANNING_QUESTIONS.slice(0, 2) },
  { part: 'planning', numbers: 'Questions 7 and 8', questions: PLANNING_QUESTIONS.slice(2, 4) },
  { part: 'planning', numbers: 'Questions 9 and 10', questions: PLANNING_QUESTIONS.slice(4) },
  { part: 'cards', numbers: 'Question 11', questions: [] },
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
  const { part, numbers, questions } = PAGES[index]!
  // Once a part is revealed there's no going back into it, so nobody edits their way to a character.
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

  // Every question is required, and scoring refuses anything missing.
  const complete = answers as Answers

  let content: ReactNode
  if (revealing) {
    content = (
      <Reveal part={part} answers={complete} partner={partner}>
        <Button onClick={part === 'cards' ? onClose : next}>
          {part === 'spending' ? 'On to planning' : part === 'planning' ? 'One question left' : 'Done'}
        </Button>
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
        <p className="text-smoke text-sm">{numbers} of 11</p>
        <form
          // A new form for each page, so the browser checks only what's on screen.
          key={index}
          className="space-y-8"
          onSubmit={(event) => {
            event.preventDefault()
            if (!endsPart) next()
            else if (part !== 'cards') setRevealing(true)
            else
              void run(async () => {
                await onSave(toResult(complete))
                setRevealing(true)
              })
          }}
        >
          {questions.map((question) => (
            <Scale
              key={question.id}
              question={question}
              value={answers[question.id]}
              onChange={(value) => setAnswers({ ...answers, [question.id]: value })}
            />
          ))}
          {part === 'cards' && (
            <fieldset className="space-y-3">
              <legend className="font-bold">{CARDS_QUESTION}</legend>
              {SIMPLICITY_KEYS.map((key) => (
                <label key={key} className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="cards"
                    required
                    className="accent-wine"
                    checked={answers.cards === key}
                    onChange={() => setAnswers({ ...answers, cards: key })}
                  />
                  <span>
                    {SIMPLICITY[key].label} <span className="text-smoke text-sm">({SIMPLICITY[key].detail})</span>
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          <ErrorNote error={error} />
          <div className="flex items-center gap-4">
            <Button type="submit" disabled={busy}>
              {busy ? 'Saving…' : endsPart ? 'See what that says' : 'Next'}
            </Button>
            <Button quiet disabled={busy} onClick={() => (startsPart ? onClose() : setIndex(index - 1))}>
              {!startsPart ? 'Back' : index === 0 ? 'Not now' : 'Stop here'}
            </Button>
          </div>
        </form>
      </Panel>
    )
  }

  return (
    <div ref={top} tabIndex={-1} className="space-y-6 outline-none">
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
        <Character title="Which makes you" traits={{ spending, planning }}>
          {children}
        </Character>
      </>
    )
  }
  const mine = toResult(answers)
  if (partner?.result) {
    return (
      <>
        <Heard {...REVEALS.cards[mine.cards]} />
        <Table results={[mine, partner.result]}>{children}</Table>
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
      <h3 className="text-3xl">{title}</h3>
      <p>{description}</p>
      {children}
    </Panel>
  )
}

type ScaleProps = { question: ScaleQuestion; value: number | undefined; onChange: (value: number) => void }

function Scale({ question: { id, intro, text, max, labels }, value, onChange }: ScaleProps) {
  const numbers = Array.from({ length: max }, (_, index) => index + 1)
  return (
    <div className="space-y-3">
      {intro?.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
      <fieldset>
        <legend className="font-bold">{text}</legend>
        <div className="mt-2 flex gap-1">
          {numbers.map((number) => (
            <label
              key={number}
              className="border-clay has-checked:bg-wine has-checked:text-linen has-focus-visible:outline-wine relative flex-1 cursor-pointer rounded-lg border bg-white py-2 text-center outline-offset-2 has-focus-visible:outline-2"
            >
              <input
                type="radio"
                name={id}
                required
                className="absolute inset-0 cursor-pointer opacity-0"
                aria-label={labels[number] ? `${number}, ${labels[number]}` : String(number)}
                checked={value === number}
                onChange={() => onChange(number)}
              />
              {number}
            </label>
          ))}
        </div>
        <p className="text-smoke mt-2 text-sm">
          {numbers
            .filter((number) => labels[number])
            .map((number) => `${number}\u00a0=\u00a0${labels[number]}`)
            .join(' · ')}
        </p>
      </fieldset>
    </div>
  )
}
