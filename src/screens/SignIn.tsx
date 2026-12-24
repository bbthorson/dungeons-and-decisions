import type { SpaceRefString } from '@atproto/syntax'
import { useState } from 'react'
import { signIn } from '../atproto/auth'
import { inviteLink } from '../atproto/invite'
import { Button, ErrorNote, Field, useAction } from '../ui'

export function SignIn({ invite }: { invite: SpaceRefString | null }) {
  const [handle, setHandle] = useState('')
  const { busy, error, run } = useAction()
  const returnTo = invite ? new URL(inviteLink(location.origin, invite)).search : ''

  return (
    <div className="space-y-5">
      {invite ? (
        <div className="space-y-2 text-center">
          <h2 className="text-2xl">There's a seat saved for you</h2>
          <p>Sign in with the account they invited to join their table.</p>
        </div>
      ) : (
        <p className="text-center text-balance">
          Which card to use tonight, what you're saving for, and what you're each like with money. Come in, you two.
        </p>
      )}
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
        <Button type="submit" onCover disabled={busy}>
          {busy ? 'Signing in…' : 'Sign in'}
        </Button>
      </form>
      <p className="text-center text-sm">
        What you add stays in your own account, shared only with your partner.{' '}
        <a href="#back" className="hover:text-candle font-bold underline underline-offset-4">
          What happens to my data?
        </a>
      </p>
    </div>
  )
}
