import type { SpaceRefString } from '@atproto/syntax'
import { useEffect, useState } from 'react'
import { type User, signIn, signOut, startup } from './atproto/auth'
import { inviteLink, parseInvite } from './atproto/invite'
import { Menu } from './Menu'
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
  // Unfold the menu for someone who's just signed in, not on every visit.
  const [unfold, setUnfold] = useState(false)
  const signingOut = useAction()

  useEffect(() => {
    let current = true
    startup
      .then((result) => {
        if (!current || !result) return
        setUser(result.user)
        setUnfold(result.returnTo !== null)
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
    history.replaceState(null, '', `/${location.hash}`)
    setInvite(null)
    setSpace(chosen)
  }

  const signOutButton = (onCover: boolean) =>
    user && (
      <div className="space-y-3">
        <ErrorNote error={signingOut.error} />
        <Button
          quiet
          onCover={onCover}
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
      </div>
    )

  if (user?.approved && space) {
    return (
      <PartyScreen
        key={space}
        user={user}
        uri={space}
        unfold={unfold}
        onLeave={() => {
          setChoosing(true)
          setSpace(null)
        }}
        signOut={signOutButton(false)}
      />
    )
  }

  // Everything before you sit down happens on the cover.
  return (
    <Menu
      cover={
        <>
          <ErrorNote error={startupError} />
          {!ready ? (
            <p className="text-center">Opening up…</p>
          ) : !user ? (
            <SignIn invite={invite} />
          ) : !user.approved ? (
            <ApproveAgain user={user} invite={invite} />
          ) : (
            <Start
              user={user}
              invite={invite}
              choosing={choosing}
              onEnter={enter}
              onDecline={() => setInvite(null)}
            />
          )}
          {signOutButton(true)}
        </>
      }
    />
  )
}

/** For people who signed in before the app needed its latest permission. */
function ApproveAgain({ user, invite }: { user: User; invite: SpaceRefString | null }) {
  const { busy, error, run } = useAction()
  const returnTo = invite ? new URL(inviteLink(location.origin, invite)).search : ''
  return (
    <Panel title="One more approval">
      <p>
        Your table can now hold savings goals, what you've each put toward them, and notes to each other. Those are new kinds
        of records, so your account needs you to approve the app again. Everything you've added stays where it is.
      </p>
      <ErrorNote error={error} />
      <Button disabled={busy} onClick={() => run(() => signIn(user.did, returnTo))}>
        {busy ? 'Opening your account…' : 'Continue'}
      </Button>
    </Panel>
  )
}
