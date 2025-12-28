import { describe, it, expect } from 'vitest'
// @ts-ignore - types don't exist yet
import { CharacterClass, CharacterRace, PartyComposition } from './index'

describe('Character & Party Schemas', () => {
  it('should have the correct character classes', async () => {
    const { CharacterClass } = await import('./index')
    expect(CharacterClass).toBeDefined()
    expect(Object.values(CharacterClass)).toContain('Wizard')
    expect(Object.values(CharacterClass)).toContain('Paladin')
    expect(Object.values(CharacterClass)).toContain('Bard')
    expect(Object.values(CharacterClass)).toContain('Monk')
    expect(Object.values(CharacterClass)).toContain('Barbarian')
    expect(Object.values(CharacterClass)).toContain('Rogue')
  })

  it('should have the correct character races', async () => {
    const { CharacterRace } = await import('./index')
    expect(CharacterRace).toBeDefined()
    expect(Object.values(CharacterRace)).toContain('Ancient')
    expect(Object.values(CharacterRace)).toContain('Merchant')
    expect(Object.values(CharacterRace)).toContain('Nomad')
  })

  it('should have the correct party compositions', async () => {
    const { PartyComposition } = await import('./index')
    expect(PartyComposition).toBeDefined()
    expect(Object.values(PartyComposition)).toContain('The Standard')
    expect(Object.values(PartyComposition)).toContain('The Rivalry')
    expect(Object.values(PartyComposition)).toContain('The Dual Avoider')
  })
})
