import { SpaceRef, type SpaceRefString } from '@atproto/syntax'
import { party } from '../lexicons'

const PARAM = 'join'

/**
 * The link only says which party to open. It isn't a secret: the owner has
 * already let this partner in by account, and nobody else gets anything from it.
 */
export function inviteLink(origin: string, space: SpaceRefString): string {
  return `${origin}/?${new URLSearchParams({ [PARAM]: space })}`
}

/** The party a URL's query string invites to, or null if it isn't a valid invite. */
export function parseInvite(search: string): SpaceRefString | null {
  const value = new URLSearchParams(search).get(PARAM)
  if (!value) return null
  try {
    const ref = SpaceRef.parse(value)
    return ref.spaceType === party.$spaceType && ref.skey === 'self' ? ref.toString() : null
  } catch {
    return null
  }
}

export function partyOwner(space: SpaceRefString) {
  return SpaceRef.parse(space).spaceDid
}
