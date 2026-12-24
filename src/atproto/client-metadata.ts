import appConfig from '../../app.config.json' with { type: 'json' }

const { nsid, origin } = appConfig
const party = `${nsid}.party`

/**
 * What we ask an account host for, and nothing more:
 *  - `atproto`: who the person is.
 *  - Any party they're in: read it, and write their own records to it.
 *  - Only parties under their own account: create one and change who's in it.
 */
export const SCOPE = [
  'atproto',
  `space:${party}?authority=*`,
  `space:${party}?action=read_self&manage=create&manage=update`,
].join(' ')

/** Served at /client-metadata.json by the build. Its URL is our OAuth client ID. */
export const productionClientMetadata = {
  client_id: `${origin}/client-metadata.json` as `https://${string}`,
  client_name: 'Dungeons & Decisions',
  client_uri: origin as `https://${string}`,
  redirect_uris: [`${origin}/`] as [`https://${string}`],
  scope: SCOPE,
  grant_types: ['authorization_code', 'refresh_token'] as ['authorization_code', 'refresh_token'],
  response_types: ['code'] as ['code'],
  token_endpoint_auth_method: 'none' as const,
  application_type: 'web' as const,
  dpop_bound_access_tokens: true,
}
