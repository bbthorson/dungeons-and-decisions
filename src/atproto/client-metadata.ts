import { spaceScope } from '@bbthorson/atproto-cf-auth/spaces'
import appConfig from '../../app.config.json' with { type: 'json' }

const { nsid, origin } = appConfig
const type = `${nsid}.party`

/**
 * Every collection in lexicons/party.json. Naming them in each permission lets
 * people sign in before our data types are published: otherwise their account
 * host looks the list up, and refuses if it can't.
 */
const collections = ['member', 'card', 'character', 'goal', 'contribution', 'note'].map((name) => `${nsid}.${name}`)

/** What we ask an account host for, and nothing more. */
export const SCOPE = [
  // Who the person is.
  'atproto',
  // Any party they're in: read it, and write their own records to it.
  spaceScope({ type, collections, authority: '*', actions: ['read', 'create', 'update', 'delete'] }),
  // Only parties under their own account: create one and change who's in it.
  spaceScope({ type, collections, actions: ['read_self'], manage: ['create', 'update'] }),
].join(' ')

/** Served at /client-metadata.json by the build. Its URL is our OAuth client ID. */
export const productionClientMetadata = {
  client_id: `${origin}/client-metadata.json` as `https://${string}`,
  client_name: 'Hearth & Hoard',
  client_uri: origin as `https://${string}`,
  redirect_uris: [`${origin}/`] as [`https://${string}`],
  scope: SCOPE,
  grant_types: ['authorization_code', 'refresh_token'] as ['authorization_code', 'refresh_token'],
  response_types: ['code'] as ['code'],
  token_endpoint_auth_method: 'none' as const,
  application_type: 'web' as const,
  dpop_bound_access_tokens: true,
}
