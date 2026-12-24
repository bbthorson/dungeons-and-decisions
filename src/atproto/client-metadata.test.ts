import { ScopePermissions, SpacePermission } from '@atproto/oauth-scopes'
import { describe, expect, it } from 'vitest'
import partyLexicon from '../../lexicons/party.json'
import appConfig from '../../app.config.json'
import { card, party } from '../lexicons'
import { SCOPE } from './client-metadata'

const me = 'did:plc:aaaaaaaaaaaaaaaaaaaaaaaa'
const partner = 'did:plc:bbbbbbbbbbbbbbbbbbbbbbbb'

// The host replaces a missing authority, meaning `self`, with the person's account.
const permissions = new ScopePermissions(
  SCOPE.split(' ')
    .map((scope) => SpacePermission.fromString(scope)?.withResolvedAuthority(me).toString() ?? scope)
    .join(' '),
)
const space = (authority: `did:plc:${string}`) => `at:space/${authority}/${party.$nsid}/self` as const

describe('SCOPE', () => {
  it('names every collection a party holds, in every permission', () => {
    const declared = partyLexicon.defs.main.collections.map((id) => id.replace('{{nsid}}', appConfig.nsid))
    const spaceScopes = SCOPE.split(' ').flatMap((scope) => SpacePermission.fromString(scope) ?? [])
    expect(spaceScopes).toHaveLength(2)
    for (const { collection } of spaceScopes) expect([...(collection ?? [])].sort()).toEqual(declared.sort())
  })

  it('reads and writes records in any party', () => {
    for (const authority of [me, partner] as const) {
      expect(permissions.allowsSpace(space(authority), { action: 'read' })).toBe(true)
      expect(permissions.allowsSpace(space(authority), { action: 'create', collection: card.$nsid })).toBe(true)
    }
  })

  it("manages only the person's own party, and can't delete it", () => {
    expect(permissions.allowsSpace(space(me), { manage: 'create' })).toBe(true)
    expect(permissions.allowsSpace(space(me), { manage: 'update' })).toBe(true)
    expect(permissions.allowsSpace(space(me), { manage: 'delete' })).toBe(false)
    expect(permissions.allowsSpace(space(partner), { manage: 'update' })).toBe(false)
  })
})
