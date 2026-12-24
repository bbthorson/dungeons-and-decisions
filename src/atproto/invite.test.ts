import { describe, expect, it } from 'vitest'
import { party } from '../lexicons'
import { inviteLink, parseInvite, partyOwner } from './invite'

const did = 'did:plc:z72i7hdynmk6r22z27h6tvur'
const space = `at:space/${did}/${party.$spaceType}/self` as const

describe('invite links', () => {
  it('round-trips a party', () => {
    const link = new URL(inviteLink('https://example.com', space))
    expect(parseInvite(link.search)).toBe(space)
    expect(partyOwner(space)).toBe(did)
  })

  it('ignores anything that is not one of our parties', () => {
    expect(parseInvite('')).toBeNull()
    expect(parseInvite('?join=javascript:alert(1)')).toBeNull()
    expect(parseInvite(`?join=${encodeURIComponent(`at:space/${did}/com.example.other/self`)}`)).toBeNull()
    expect(parseInvite(`?join=${encodeURIComponent(`at:space/${did}/${party.$spaceType}/other`)}`)).toBeNull()
  })
})
