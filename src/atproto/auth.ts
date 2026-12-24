import { createDidResolver } from '@atproto-labs/did-resolver'
import { Client } from '@atproto/lex'
import { Spaces } from '@atproto/lex-space'
import { BrowserOAuthClient } from '@atproto/oauth-client-browser'
import type { DidString } from '@atproto/syntax'
import { SCOPE, productionClientMetadata } from './client-metadata'

// Set only for the local test network (.env.devnet).
const plcDirectoryUrl: string | undefined = import.meta.env.VITE_PLC_URL
const handleResolver: string = import.meta.env.VITE_HANDLE_RESOLVER ?? 'https://bsky.social'

/** A development server has no public URL, so it uses atproto's loopback client. */
function loopbackClientMetadata() {
  const redirectUri = `http://127.0.0.1:${location.port}/` as const
  const params = new URLSearchParams({ redirect_uri: redirectUri, scope: SCOPE })
  return {
    ...productionClientMetadata,
    client_id: `http://localhost?${params}` as const,
    client_uri: undefined,
    client_name: undefined,
    redirect_uris: [redirectUri] as [typeof redirectUri],
    application_type: 'native' as const,
  }
}

const oauth = new BrowserOAuthClient({
  clientMetadata: import.meta.env.DEV ? loopbackClientMetadata() : productionClientMetadata,
  handleResolver,
  plcDirectoryUrl,
  allowHttp: import.meta.env.MODE === 'devnet',
})

/** Opens spaces. Shared so every space uses one identity cache. */
export const spaces = new Spaces({
  didResolver: createDidResolver({
    plcDirectoryUrl,
    allowHttp: import.meta.env.MODE === 'devnet',
  }),
})

export type User = { did: DidString; client: Client }

/**
 * Finishes a sign-in redirect or restores the last session. `returnTo` is what
 * was passed to `signIn`. Runs once per page load: a sign-in code works once.
 */
export const startup: Promise<{ user: User; returnTo: string | null } | null> = oauth
  .init()
  .then((result) => {
    if (!result) return null
    const { session } = result
    return {
      user: { did: session.did, client: new Client(session) },
      returnTo: result.state ?? null,
    }
  })

/** Leaves the page for the person's account host. */
export async function signIn(handle: string, returnTo: string): Promise<void> {
  await oauth.signInRedirect(handle, { state: returnTo })
}

export async function signOut(user: User): Promise<void> {
  await oauth.revoke(user.did)
}

/** Looks up an account by handle or DID, checking that each points to the other. */
export async function resolveAccount(identifier: string): Promise<{ did: DidString; handle: string | null }> {
  const { did, handle } = await oauth.identityResolver.resolve(identifier)
  return { did, handle: handle === 'handle.invalid' ? null : handle }
}
