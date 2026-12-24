import { useState } from 'react'
import type { User } from '../atproto/auth'
import { type Partner, type PartyClient, addNote, removeNote } from '../atproto/party'
import { type FeedItem, buildFeed, dayOf } from '../domain/feed'
import { classOf } from '../domain/model'
import { nameOf } from '../domain/names'
import { Emblem } from '../Emblem'
import { Button, ErrorNote, useAction } from '../ui'

const PAGE = 20

type Props = {
  partners: Partner[]
  me: User['did']
  owner: string
  showClasses: boolean
  space: PartyClient
  onChange: () => Promise<unknown>
}

export function Lately({ partners, me, owner, showClasses, space, onChange }: Props) {
  const [most, setMost] = useState(PAGE)
  const feed = buildFeed(partners, { owner, showClasses })
  const now = new Date()
  return (
    <>
      <h2 className="text-center text-3xl">Lately</h2>
      <NewNote space={space} onChange={onChange} />
      <ul className="divide-clay/40 divide-y">
        {feed.slice(0, most).map((item) => (
          <li key={item.key} className="flex items-start gap-3 py-3">
            {item.who.result && showClasses ? (
              <Emblem of={classOf(item.who.result)} size={36} />
            ) : (
              <span className="bg-plaster size-9 shrink-0 rounded-full" />
            )}
            <div className="min-w-0 grow break-words">
              <p>
                <strong>{item.who.did === me ? 'You' : nameOf(item.who)}</strong> {item.did}
              </p>
              {item.note && <p className="whitespace-pre-wrap">{item.note.text}</p>}
              <div className="flex items-baseline justify-between gap-3">
                <p className="text-smoke text-sm">{dayOf(item.at, now)}</p>
                {item.note && item.who.did === me && <RemoveNote item={item} space={space} onChange={onChange} />}
              </div>
            </div>
          </li>
        ))}
      </ul>
      {feed.length > most && (
        <Button quiet onClick={() => setMost(most + PAGE)}>
          Show older
        </Button>
      )}
      {partners.some(({ error }) => error) && <p className="text-sm">Some of this couldn't be loaded.</p>}
    </>
  )
}

type Writing = Pick<Props, 'space' | 'onChange'>

function NewNote({ space, onChange }: Writing) {
  const [text, setText] = useState('')
  const { busy, error, run } = useAction()
  return (
    <form
      className="space-y-3"
      onSubmit={(event) => {
        event.preventDefault()
        void run(async () => {
          await addNote(space, text.trim())
          setText('')
          await onChange()
        })
      }}
    >
      <label className="block space-y-1">
        <span className="font-bold">Leave a note</span>
        <textarea
          className="border-clay block w-full rounded-lg border-2 bg-white px-3 py-2"
          rows={2}
          required
          maxLength={500}
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <span className="text-smoke block text-sm">Your partner sees it next time they look in. We don't send alerts.</span>
      </label>
      <ErrorNote error={error} />
      <Button type="submit" disabled={busy || !text.trim()}>
        {busy ? 'Leaving it…' : 'Leave it'}
      </Button>
    </form>
  )
}

function RemoveNote({ item, space, onChange }: Writing & { item: FeedItem<Partner> }) {
  const { busy, error, run } = useAction()
  const { note } = item
  if (!note) return null
  return (
    <>
      <ErrorNote error={error} />
      <Button
        quiet
        disabled={busy}
        aria-label={`Remove your note: ${note.text}`}
        onClick={() =>
          run(async () => {
            await removeNote(space, note.rkey)
            await onChange()
          })
        }
      >
        Remove
      </Button>
    </>
  )
}
