import { useEffect, useRef, useState } from 'react'
import {
  type Answers,
  CARDS_QUESTION,
  PLANNING_QUESTIONS,
  type Result,
  SPENDING_QUESTIONS,
  type ScaleQuestion,
  toResult,
} from '../domain/model'
import { SIMPLICITY, SIMPLICITY_KEYS } from '../domain/simplicity'
import { Button, ErrorNote, Panel, useAction } from '../ui'

const PARTS: { title: string; questions: readonly ScaleQuestion[] }[] = [
  { title: 'Spending', questions: SPENDING_QUESTIONS },
  { title: 'Planning', questions: PLANNING_QUESTIONS },
  { title: 'Cards', questions: [] },
]

type Props = { onDone: (result: Result) => Promise<unknown>; onCancel: () => void }

/** Answers live only here, and are gone once the quiz closes. */
export function Quiz({ onDone, onCancel }: Props) {
  const [answers, setAnswers] = useState<Partial<Answers>>({})
  const [part, setPart] = useState(0)
  const { busy, error, run } = useAction()
  const top = useRef<HTMLDivElement>(null)
  const { title, questions } = PARTS[part]!
  const last = part === PARTS.length - 1

  useEffect(() => {
    top.current?.focus({ preventScroll: true })
    top.current?.scrollIntoView()
  }, [part])

  return (
    <div ref={top} tabIndex={-1} className="outline-none">
      <Panel title={`Part ${part + 1} of ${PARTS.length}: ${title}`}>
        {part === 0 && (
          <p>
            Answer for yourself, not as a couple. Nobody sees your answers, not even your partner. We only save what
            they come to: how spending feels, whether you plan ahead, and how many cards you'd juggle.
          </p>
        )}
        <form
          // A new form for each part, so the browser checks only what's on screen.
          key={part}
          className="space-y-8"
          onSubmit={(event) => {
            event.preventDefault()
            if (!last) setPart(part + 1)
            // Every part is required, and `toResult` refuses anything missing.
            else void run(() => onDone(toResult(answers as Answers)))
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
          {last && (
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
              {!last ? 'Next' : busy ? 'Saving…' : 'See my character'}
            </Button>
            <Button quiet disabled={busy} onClick={() => (part === 0 ? onCancel() : setPart(part - 1))}>
              {part === 0 ? 'Not now' : 'Back'}
            </Button>
          </div>
        </form>
      </Panel>
    </div>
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
