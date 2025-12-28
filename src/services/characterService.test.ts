import { describe, it, expect, vi, beforeEach } from 'vitest'
import { saveCharacter } from './characterService'
import { setDoc, doc } from 'firebase/firestore'
import { CharacterClass, CharacterRace } from '@/types'

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(),
  doc: vi.fn(() => ({})),
  setDoc: vi.fn(() => Promise.resolve()),
}))

vi.mock('../lib/firebase', () => ({
  db: {},
}))

describe('characterService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should save character data to firestore', async () => {
    const characterData = {
      uid: 'user123',
      displayName: 'Test Hero',
      class: CharacterClass.Wizard,
      race: CharacterRace.Ancient,
      experience: 0,
      level: 1,
      inventory: [],
    }

    await saveCharacter(characterData)

    expect(doc).toHaveBeenCalled()
    expect(setDoc).toHaveBeenCalledWith(expect.anything(), characterData)
  })
})
