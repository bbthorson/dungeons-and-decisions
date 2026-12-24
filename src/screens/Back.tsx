import type { ReactNode } from 'react'
import { Panel } from '../ui'

/** The back of the menu. Keep it plain, and true: check it whenever what we store or who we contact changes. */
export function BackPrivacy() {
  return (
    <>
      <h2 className="text-center text-3xl">The small print</h2>
      <Panel title="Privacy">
        <p>
          <strong>What you add is kept in your own account,</strong> not with us: your name, cards, character, goals, what
          you've put toward them, and notes. We don't have a server that stores it.
        </p>
        <p>
          <strong>Your partner can read it.</strong> Nobody but you can change it. If one of you is removed from the
          table, a page that's already open can keep showing it for up to 10 minutes.
        </p>
        <p>
          <strong>It's private, but not encrypted.</strong> Whoever runs your account's server could technically read it.
          So never put in card numbers, account numbers or passwords.
        </p>
        <p>
          <strong>Your quiz answers are never saved.</strong> Only what they come to: how spending feels, whether you plan
          ahead, and how many cards you'd juggle.
        </p>
        <p>
          <strong>We don't use ads or trackers.</strong> Cloudflare sends you these pages, so it sees your internet
          address, as any website would. To find accounts, the app asks Bluesky and the public account directory.
        </p>
      </Panel>
      <Panel title="Terms">
        <p>
          We haven't written these yet. This is an early version, made for trying out. Things may break or be reset, so
          don't keep your only copy of anything here.
        </p>
      </Panel>
    </>
  )
}

const QUESTIONS: [question: string, answer: ReactNode][] = [
  [
    'What is this?',
    'A private place for two people to see which card to use, save for things together, and learn how each other thinks about money.',
  ],
  ['Why do I need a Bluesky account?', "It's where your things are kept. Any account on the Atmosphere network works."],
  ['Do you connect to our banks?', "No. You type in what you want to share. Goals are only a tally: we can't see or move your money."],
  [
    'Can my partner see my quiz answers?',
    "No. They see your character, how you spend and plan, and how many cards you'd juggle.",
  ],
  [
    'Is the quiz scientific?',
    "It's inspired by research, but nobody has tested it. Take it as a way to start talking.",
  ],
  ['Is this financial advice?', "No. It's a tidy way to look at things together."],
]

export function BackFaq() {
  return (
    <>
      <h2 className="text-center text-3xl">Ask the keeper</h2>
      {QUESTIONS.map(([question, answer]) => (
        <div key={question} className="space-y-1">
          <h3 className="text-xl">{question}</h3>
          <p>{answer}</p>
        </div>
      ))}
    </>
  )
}
