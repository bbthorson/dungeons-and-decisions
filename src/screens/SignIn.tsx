import type { SpaceRefString } from '@atproto/syntax'
import { useState } from 'react'
import { signIn } from '../atproto/auth'
import { inviteLink } from '../atproto/invite'
import { Button, ErrorNote, Field, Panel, useAction } from '../ui'

export function SignIn({ invite }: { invite: SpaceRefString | null }) {
  const [handle, setHandle] = useState('')
  const { busy, error, run } = useAction()
  const returnTo = invite ? new URL(inviteLink(location.origin, invite)).search : ''

  return (
    <Panel title={invite ? "There's a seat saved for you" : 'Come in, you two'}>
      <p>
        {invite
          ? 'Sign in with the account they invited to join their table.'
          : 'Pool your cards and points, and always know which one to use.'}
      </p>
      <form
        className="space-y-4"
        onSubmit={(event) => {
          event.preventDefault()
          void run(() => signIn(handle.trim().replace(/^@/, ''), returnTo))
        }}
      >
        <Field
          label="Bluesky or Atmosphere handle"
          placeholder="you.bsky.social"
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          value={handle}
          onChange={(event) => setHandle(event.target.value)}
        />
        <ErrorNote error={error} />
        <Button type="submit" disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <p className="text-smoke text-sm">
        What you add stays in your own account, shared only with your partner. It's private, but not
        encrypted: never enter card or account numbers.
      </p>
    </Panel>
  )
}
