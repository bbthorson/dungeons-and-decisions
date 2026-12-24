import type { SpaceRefString } from '@atproto/syntax'
import { useEffect, useState } from 'react'
import { type User, signIn, signOut, startup } from './atproto/auth'
import { inviteLink, parseInvite } from './atproto/invite'
import { PartyScreen } from './screens/PartyScreen'
import { SignIn } from './screens/SignIn'
import { Start } from './screens/Start'
import { Button, ErrorNote, Panel, useAction } from './ui'

export function App() {
  const [ready, setReady] = useState(false)
  const [user, setUser] = useState<User | null>(null)
  const [startupError, setStartupError] = useState<unknown>(null)
  const [invite, setInvite] = useState(() => parseInvite(location.search))
  const [space, setSpace] = useState<SpaceRefString | null>(null)
  // After leaving a party, show the list instead of reopening the only one.
  const [choosing, setChoosing] = useState(false)
  const signingOut = useAction()

  useEffect(() => {
    let current = true
    startup
      .then((result) => {
        if (!current || !result) return
        setUser(result.user)
        // Signing in leaves the page, so the invite comes back with the session.
        if (result.returnTo) setInvite(parseInvite(result.returnTo))
      })
      .catch((error) => current && setStartupError(error))
      .finally(() => current && setReady(true))
    return () => {
      current = false
    }
  }, [])

  function enter(chosen: SpaceRefString) {
    history.replaceState(null, '', '/')
    setInvite(null)
    setSpace(chosen)
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6 px-4 py-8">
      <header className="flex flex-wrap items-baseline justify-between gap-3">
        <h1 className="text-4xl">Hearth &amp; Hoard</h1>
        {user && (
          <Button
            quiet
            disabled={signingOut.busy}
            onClick={() =>
              signingOut.run(async () => {
                await signOut(user)
                setUser(null)
                setSpace(null)
                setChoosing(false)
              })
            }
          >
            Sign out
          </Button>
        )}
      </header>
      <main className="space-y-6">
        <ErrorNote error={startupError ?? signingOut.error} />
        {!ready ? (
          <p>Opening up…</p>
        ) : !user ? (
          <SignIn invite={invite} />
        ) : !user.approved ? (
          <ApproveAgain user={user} invite={invite} />
        ) : space ? (
          <PartyScreen
            key={space}
            user={user}
            uri={space}
            onLeave={() => {
              setChoosing(true)
              setSpace(null)
            }}
          />
        ) : (
          <Start
            user={user}
            invite={invite}
            choosing={choosing}
            onEnter={enter}
            onDecline={() => setInvite(null)}
          />
        )}
      </main>
    </div>
  )
}

/** For people who signed in before the app needed its latest permission. */
function ApproveAgain({ user, invite }: { user: User; invite: SpaceRefString | null }) {
  const { busy, error, run } = useAction()
  const returnTo = invite ? new URL(inviteLink(location.origin, invite)).search : ''
  return (
    <Panel title="One more approval">
      <p>
        Hearth &amp; Hoard can now keep each person's character at your table. That's a new kind of record, so your account
        needs you to approve the app again. Your cards stay where they are.
      </p>
      <ErrorNote error={error} />
      <Button disabled={busy} onClick={() => run(() => signIn(user.did, returnTo))}>
        {busy ? 'Opening your account…' : 'Continue'}
      </Button>
    </Panel>
  )
}
