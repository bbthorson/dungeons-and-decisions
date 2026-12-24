import type { SpaceRefString } from '@atproto/syntax'
import { useEffect, useState } from 'react'
import { type User, resolveAccount } from '../atproto/auth'
import { partyOwner } from '../atproto/invite'
import { createParty, findParties, openParty } from '../atproto/party'
import { Button, ErrorNote, Panel, useAction } from '../ui'

type Props = {
  user: User
  invite: SpaceRefString | null
  /** Always show the list, even when there's only one party to open. */
  choosing: boolean
  onEnter: (space: SpaceRefString) => void
  onDecline: () => void
}

/** Decides which party to open: the one invited to, an existing one, or a new one. */
export function Start({ user, invite, choosing, onEnter, onDecline }: Props) {
  if (invite && partyOwner(invite) !== user.did) {
    return <Invitation user={user} invite={invite} onEnter={onEnter} onDecline={onDecline} />
  }
  return <MyParties user={user} choosing={choosing} onEnter={onEnter} />
}

type InvitationProps = Pick<Props, 'user' | 'onEnter' | 'onDecline'> & { invite: SpaceRefString }

function Invitation({ user, invite, onEnter, onDecline }: InvitationProps) {
  const owner = partyOwner(invite)
  const name = useAccountName(owner)
  const { busy, error, run } = useAction()

  return (
    <Panel title="There's a seat saved for you">
      <p>
        <strong>{name}</strong> invited you to their table. If you join, they'll see every card you
        add here. Only join if you know them.
      </p>
      <ErrorNote error={error} />
      <div className="flex items-center gap-4">
        <Button
          disabled={busy}
          onClick={() =>
            run(async () => {
              await openParty(user, invite).authorize()
              onEnter(invite)
            })
          }
        >
          {busy ? 'Joining…' : 'Join the table'}
        </Button>
        <Button quiet onClick={onDecline}>
          Not now
        </Button>
      </div>
    </Panel>
  )
}

function MyParties({ user, choosing, onEnter }: Pick<Props, 'user' | 'choosing' | 'onEnter'>) {
  const [parties, setParties] = useState<SpaceRefString[] | null>(null)
  const [loadError, setLoadError] = useState<unknown>(null)
  const { busy, error, run } = useAction()

  useEffect(() => {
    let current = true
    findParties(user)
      .then((found) => {
        if (!current) return
        const [only, ...others] = found
        if (only && others.length === 0 && !choosing) onEnter(only)
        else setParties(found)
      })
      .catch((caught) => current && setLoadError(caught))
    return () => {
      current = false
    }
    // Only when the person changes: `onEnter` is a new function on every render.
  }, [user])

  if (loadError) return <ErrorNote error={loadError} />
  if (!parties) return <p className="text-center">Finding your table…</p>
  // Each account can own one party.
  const ownsOne = parties.some((party) => partyOwner(party) === user.did)
  return (
    <>
      {parties.length > 0 && (
        <Panel title="Which table?">
          <ul className="space-y-3">
            {parties.map((party) => (
              <li key={party}>
                <PartyChoice user={user} party={party} onEnter={onEnter} />
              </li>
            ))}
          </ul>
        </Panel>
      )}
      {!ownsOne && (
        <Panel title="Let's get you a table">
          <p>
            One of you starts the table, then invites the other. If your partner already has, open the
            link they sent you.
          </p>
          <ErrorNote error={error} />
          <Button disabled={busy} onClick={() => run(async () => onEnter(await createParty(user)))}>
            {busy ? 'Starting…' : 'Start a table'}
          </Button>
        </Panel>
      )}
    </>
  )
}

function PartyChoice({ user, party, onEnter }: { user: User; party: SpaceRefString; onEnter: Props['onEnter'] }) {
  const owner = partyOwner(party)
  const name = useAccountName(owner)
  return <Button onClick={() => onEnter(party)}>{owner === user.did ? 'Your table' : `${name}'s table`}</Button>
}

function useAccountName(did: User['did']): string {
  const [name, setName] = useState<string>(did)
  useEffect(() => {
    let current = true
    resolveAccount(did)
      .then(({ handle }) => current && handle && setName(`@${handle}`))
      .catch(() => {})
    return () => {
      current = false
    }
  }, [did])
  return name
}
