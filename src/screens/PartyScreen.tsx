import type { SpaceRefString } from '@atproto/syntax'
import { useCallback, useEffect, useMemo, useState } from 'react'
import type { User } from '../atproto/auth'
import { inviteLink, partyOwner } from '../atproto/invite'
import {
  type Partner,
  type PartyClient,
  invitePartner,
  listInvited,
  openParty,
  readParty,
  removeCard,
  removePartner,
  saveResult,
  setDisplayName,
} from '../atproto/party'
import { comparePartners } from '../domain/model'
import { nameOf } from '../domain/names'
import { CATEGORIES, CATEGORY_KEYS, formatRate } from '../domain/rates'
import { Button, ErrorNote, Field, Panel, lostAccess, useAction } from '../ui'
import { AddCard } from './AddCard'
import { Characters } from './Characters'
import { Loadout } from './Loadout'
import { Quiz } from './Quiz'

type View = { partners: Partner[]; invited: User['did'][] }

type Props = { user: User; uri: SpaceRefString; onLeave: () => void }

export function PartyScreen({ user, uri, onLeave }: Props) {
  const space = useMemo(() => openParty(user, uri), [user, uri])
  const isOwner = partyOwner(uri) === user.did
  const [view, setView] = useState<View | null>(null)
  const [quizzing, setQuizzing] = useState(false)
  const [quizzed, setQuizzed] = useState(false)
  const { busy, error, run } = useAction()

  const refresh = useCallback(
    () =>
      run(async () => {
        try {
          const [partners, invited] = await Promise.all([readParty(space), isOwner ? listInvited(user, uri) : []])
          setView({ partners, invited })
        } catch (caught) {
          // Don't keep showing a partner's cards after losing access to them.
          if (lostAccess(caught)) setView(null)
          throw caught
        }
      }),
    // `run` only sets state, so an older copy of it works the same.
    [space, user, uri, isOwner],
  )

  // Nothing tells the browser about a partner's changes, so look again on return.
  useEffect(() => {
    void refresh()
    const onFocus = () => void refresh()
    window.addEventListener('focus', onFocus)
    return () => window.removeEventListener('focus', onFocus)
  }, [refresh])

  if (!view) {
    if (!error) return <p>Setting your table…</p>
    return (
      <>
        <ErrorNote error={error} />
        <Button onClick={refresh}>Try again</Button>
        <p>
          <Button quiet onClick={onLeave}>
            Choose another table
          </Button>
        </p>
      </>
    )
  }

  const me = view.partners.find(({ did }) => did === user.did)
  if (me && !me.error && !me.displayName) return <NameYourself space={space} onDone={refresh} />
  const partners = view.partners.filter(({ did }) => did !== user.did)
  // A table seats two.
  const partner = partners[0]

  if (quizzing) {
    return (
      <Quiz
        onCancel={() => setQuizzing(false)}
        onDone={async (result) => {
          await saveResult(space, result)
          await refresh()
          setQuizzed(true)
          setQuizzing(false)
        }}
      />
    )
  }

  return (
    <>
      <ErrorNote error={error} />
      <Loadout
        partners={view.partners}
        me={user.did}
        suggested={me?.result && partner?.result ? comparePartners(me.result, partner.result).cards : null}
      />
      {me && !me.error && <Characters me={me} partner={partner} arriving={quizzed} onQuiz={() => setQuizzing(true)} />}
      {me && <Cards partner={me} title="Your cards" space={space} onChange={refresh} />}
      {me && <AddCard space={space} onAdded={refresh} />}
      {partners.map((partner) => (
        <Cards key={partner.did} partner={partner} title={`${nameOf(partner)}'s cards`} />
      ))}
      {isOwner && <Invites user={user} uri={uri} view={view} onChange={refresh} />}
      <Button quiet disabled={busy} onClick={refresh}>
        {busy ? 'Checking…' : 'Check for updates'}
      </Button>
    </>
  )
}

function NameYourself({ space, onDone }: { space: PartyClient; onDone: () => Promise<unknown> }) {
  const [name, setName] = useState('')
  const { busy, error, run } = useAction()
  return (
    <Panel title="What should we call you?">
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          void run(async () => {
            await setDisplayName(space, name.trim())
            await onDone()
          })
        }}
      >
        <Field
          label="Your name"
          hint="Only your partner sees this."
          required
          pattern=".*\S.*"
          maxLength={50}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <ErrorNote error={error} />
        <Button type="submit" disabled={busy}>
          Continue
        </Button>
      </form>
    </Panel>
  )
}

/** Pass `space` for the person's own cards: nobody can remove their partner's. */
function Cards(props: { partner: Partner; title: string; space?: PartyClient; onChange?: () => Promise<unknown> }) {
  const { partner, title, space, onChange } = props
  const { busy, error, run } = useAction()
  return (
    <Panel title={title}>
      <ErrorNote error={partner.error ?? error} />
      {!partner.error && partner.cards.length === 0 && <p className="text-smoke">No cards yet.</p>}
      <ul className="divide-clay/40 divide-y">
        {partner.cards.map((card) => (
          <li key={card.rkey} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0 break-words">
              <h3 className="text-lg">{card.name}</h3>
              <p className="text-smoke text-sm">
                {[
                  card.issuer,
                  ...CATEGORY_KEYS.flatMap((key) => {
                    const rate = card.categoryRates?.[key]
                    return rate === undefined ? [] : `${CATEGORIES[key]} ${formatRate(rate)}`
                  }),
                  `everything else ${formatRate(card.baseRate)}`,
                ].join(' · ')}
              </p>
            </div>
            {space && (
              <Button
                quiet
                disabled={busy}
                aria-label={`Remove ${card.name}`}
                onClick={() =>
                  run(async () => {
                    await removeCard(space, card.rkey)
                    await onChange?.()
                  })
                }
              >
                Remove
              </Button>
            )}
          </li>
        ))}
      </ul>
    </Panel>
  )
}

type InvitesProps = { user: User; uri: SpaceRefString; view: View; onChange: () => Promise<unknown> }

function Invites({ user, uri, view, onChange }: InvitesProps) {
  const [handle, setHandle] = useState('')
  const [confirming, setConfirming] = useState(false)
  const { busy, error, run } = useAction()
  const partner = view.invited[0]

  if (!partner) {
    return (
      <Panel title="Invite your partner">
        <form
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            void run(async () => {
              await invitePartner(user, uri, handle.trim().replace(/^@/, ''))
              setHandle('')
              await onChange()
            })
          }}
        >
          <Field
            label="Their handle"
            placeholder="them.bsky.social"
            hint="They'll be able to see every card at this table."
            autoCapitalize="none"
            spellCheck={false}
            required
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
          />
          <ErrorNote error={error} />
          <Button type="submit" disabled={busy}>
            {busy ? 'Inviting…' : 'Invite'}
          </Button>
        </form>
      </Panel>
    )
  }

  const joined = view.partners.some(({ did }) => did === partner)
  return (
    <Panel title={joined ? "You're both here" : 'Send them this link'}>
      {!joined && (
        <Field
          label="Invite link"
          hint="It only works for the account you invited."
          readOnly
          value={inviteLink(location.origin, uri)}
          onFocus={(event) => event.target.select()}
        />
      )}
      <ErrorNote error={error} />
      {confirming ? (
        <div className="space-y-3">
          <p>
            You'll stop seeing each other's cards. If they have the table open right now, it can take up
            to 10 minutes to close to them.
          </p>
          <div className="flex items-center gap-4">
            <Button
              disabled={busy}
              onClick={() =>
                run(async () => {
                  await removePartner(user, uri, partner)
                  setConfirming(false)
                  await onChange()
                })
              }
            >
              Remove them
            </Button>
            <Button quiet onClick={() => setConfirming(false)}>
              Keep them
            </Button>
          </div>
        </div>
      ) : (
        <Button quiet onClick={() => setConfirming(true)}>
          {joined ? 'Remove partner' : 'Cancel invite'}
        </Button>
      )}
    </Panel>
  )
}
