import type { SpaceRefString } from '@atproto/syntax'
import { type ReactNode, useCallback, useEffect, useMemo, useState } from 'react'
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
import { type Result, comparePartners } from '../domain/model'
import { nameOf } from '../domain/names'
import { CATEGORIES, CATEGORY_KEYS, formatRate } from '../domain/rates'
import { Menu, goTo } from '../Menu'
import { Button, Details, ErrorNote, Field, Panel, lostAccess, useAction } from '../ui'
import { AddCard } from './AddCard'
import { Character, CharacterDetails, QuizInvitation, TableAdvice, tableOf } from './Characters'
import { Goals } from './Goals'
import { Lately } from './Lately'
import { Loadout } from './Loadout'
import { Quiz } from './Quiz'

type View = { partners: Partner[]; invited: User['did'][] }

type Props = {
  user: User
  uri: SpaceRefString
  /** Play the unfolding when the table is ready. */
  unfold: boolean
  onLeave: () => void
  /** Ends the menu's left page. */
  signOut: ReactNode
}

export function PartyScreen({ user, uri, unfold, onLeave, signOut }: Props) {
  const space = useMemo(() => openParty(user, uri), [user, uri])
  const isOwner = partyOwner(uri) === user.did
  const [view, setView] = useState<View | null>(null)
  const [quizzing, setQuizzing] = useState(false)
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
    return (
      <Menu
        unfold={unfold}
        cover={
          error ? (
            <>
              <ErrorNote error={error} />
              <Button onCover disabled={busy} onClick={refresh}>
                Try again
              </Button>
              <Button quiet onCover onClick={onLeave}>
                Choose another table
              </Button>
            </>
          ) : (
            <p className="text-center">Setting your table…</p>
          )
        }
      />
    )
  }

  const me = view.partners.find(({ did }) => did === user.did)
  if (me && !me.error && !me.displayName) {
    return <Menu unfold={unfold} cover={<NameYourself space={space} onDone={refresh} />} />
  }
  const partners = view.partners.filter(({ did }) => did !== user.did)
  // A table seats two.
  const partner = partners[0]
  const results: [Result, Result] | null = me?.result && partner?.result ? [me.result, partner.result] : null
  const startQuiz = () => {
    setQuizzing(true)
    goTo('table')
  }

  const you = (
    <>
      <h2 className="text-center text-3xl break-words">{me?.displayName ?? 'You'}</h2>
      {me?.result && (
        <div className="menu-part space-y-4">
          <Character traits={me.result} size={112} />
          <CharacterDetails label="Read it again" traits={me.result}>
            <Button quiet disabled={quizzing} onClick={startQuiz}>
              Take the quiz again
            </Button>
          </CharacterDetails>
        </div>
      )}
      {me && (
        <Panel title="Your cards" id="your-cards">
          <CardList partner={me} space={space} onChange={refresh} />
          {/* Open until there's a first card. */}
          <Details label="Add a card" open={me.cards.length === 0}>
            <AddCard space={space} onAdded={refresh} />
          </Details>
        </Panel>
      )}
      {partners.map((partner) => (
        <Panel key={partner.did} title={nameOf(partner)}>
          {me?.result && partner.result && (
            <>
              <Character traits={partner.result} size={72} />
              <CharacterDetails label={`What I told ${nameOf(partner)}`} traits={partner.result} />
            </>
          )}
          <CardList partner={partner} />
        </Panel>
      ))}
      {isOwner && <Invites user={user} uri={uri} view={view} onChange={refresh} />}
      <div className="menu-part">{signOut}</div>
    </>
  )

  const table = quizzing ? (
    <Quiz
      partner={partner}
      onSave={async (result) => {
        await saveResult(space, result)
        await refresh()
      }}
      onClose={() => {
        setQuizzing(false)
        goTo('table')
      }}
    />
  ) : (
    <>
      <h2 className="text-center text-3xl">{results ? tableOf(results).name : 'Your table'}</h2>
      <ErrorNote error={error} />
      <Goals partners={view.partners} me={user.did} space={space} onChange={refresh} />
      <Loadout
        partners={view.partners}
        me={user.did}
        suggested={results && comparePartners(...results).cards}
      />
      {me && !me.error && (
        <>
          <NextSteps
            noCards={me.cards.length === 0}
            invite={!isOwner || partner ? null : view.invited.length > 0 ? 'sent' : 'needed'}
          />
          {!me.result && <QuizInvitation partner={partner} onQuiz={startQuiz} />}
        </>
      )}
      {results && (
        <Panel title="From the keeper">
          <TableAdvice results={results} />
        </Panel>
      )}
      {/* Their quiz may be saved but unreadable just now, so don't say it isn't there. */}
      {me?.result && partner && !partner.error && !partner.result && (
        <p className="menu-part">You'll see your table once {nameOf(partner)} has taken the quiz too.</p>
      )}
    </>
  )

  const lately = (
    <>
      <Lately
        partners={view.partners}
        me={user.did}
        owner={partyOwner(uri)}
        showClasses={Boolean(me?.result)}
        space={space}
        onChange={refresh}
      />
      <Button quiet disabled={busy} onClick={refresh}>
        {busy ? 'Checking…' : 'Check for updates'}
      </Button>
    </>
  )

  return <Menu unfold={unfold} inside={{ you, table, lately }} />
}

/** What's left to set up. It's done on the "you" page, which a phone doesn't show first. */
function NextSteps({ noCards, invite }: { noCards: boolean; invite: 'needed' | 'sent' | null }) {
  if (!noCards && !invite) return null
  return (
    <Panel title="Next">
      {noCards && (
        <p>
          Add the cards you carry, and I'll tell you which to use where.{' '}
          <Button quiet onClick={() => goTo('you', 'your-cards')}>
            Add your first card
          </Button>
        </p>
      )}
      {invite && (
        <p>
          {invite === 'needed' ? 'This table seats two.' : "Your partner hasn't joined yet."}{' '}
          <Button quiet onClick={() => goTo('you', 'invite')}>
            {invite === 'needed' ? 'Ask your partner to join' : 'Get their link'}
          </Button>
        </p>
      )}
    </Panel>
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
function CardList(props: { partner: Partner; space?: PartyClient; onChange?: () => Promise<unknown> }) {
  const { partner, space, onChange } = props
  const { busy, error, run } = useAction()
  return (
    <>
      <ErrorNote error={partner.error ?? error} />
      {!partner.error && partner.cards.length === 0 && <p className="text-smoke">No cards yet.</p>}
      <ul className="divide-clay/40 divide-y">
        {partner.cards.map((card) => (
          <li key={card.rkey} className="flex items-start justify-between gap-4 py-3">
            <div className="min-w-0 break-words">
              <h4 className="text-lg">{card.name}</h4>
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
    </>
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
      <Panel title="Invite your partner" id="invite">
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
    <Panel title={joined ? "You're both here" : 'Send them this link'} id="invite">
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
