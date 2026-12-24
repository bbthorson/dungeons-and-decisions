import { ScopePermissions } from '@atproto/oauth-scopes'
import { describe, expect, it } from 'vitest'
import { card, member, party } from '../lexicons'
import { SCOPE } from './client-metadata'

const me = 'did:plc:aaaaaaaaaaaaaaaaaaaaaaaa'
const partner = 'did:plc:bbbbbbbbbbbbbbbbbbbbbbbb'

// Host-side expansion: `self` becomes the user, and no `collection` means the
// collections the space type declares.
const permissions = new ScopePermissions(
  SCOPE.replace('?authority=*', `?authority=*&collection=${card.$nsid}&collection=${member.$nsid}`).replace(
    '?action=read_self',
    `?authority=${me}&action=read_self`,
  ),
)
const space = (authority: `did:plc:${string}`) => `at:space/${authority}/${party.$nsid}/self` as const

describe('SCOPE', () => {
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
