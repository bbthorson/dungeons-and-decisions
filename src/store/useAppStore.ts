'use client'

import { create } from 'zustand'
import { Character, Party, Card, CharacterClass, CharacterRace, PartyComposition } from '@/types'
import { v4 as uuidv4 } from 'uuid'

interface AppState {
  // Character
  character: Character | null
  createCharacter: (data: { displayName: string; class: CharacterClass; race: CharacterRace }) => void
  addCard: (card: Card) => void
  removeCard: (cardId: string) => void

  // Party
  party: Party | null
  partnerCharacter: Character | null
  setParty: (party: Party) => void
  setPartnerCharacter: (character: Character) => void
  createPartyLocal: (name: string, composition: PartyComposition) => void
}

export const useAppStore = create<AppState>((set, get) => ({
  character: null,
  party: null,
  partnerCharacter: null,

  createCharacter: (data) => {
    const character: Character = {
      uid: uuidv4(),
      displayName: data.displayName,
      class: data.class,
      race: data.race,
      experience: 0,
      level: 1,
      inventory: [],
    }
    set({ character })
  },

  addCard: (card) => {
    const { character } = get()
    if (!character) return
    set({
      character: {
        ...character,
        inventory: [...character.inventory, card],
      },
    })
  },

  removeCard: (cardId) => {
    const { character } = get()
    if (!character) return
    set({
      character: {
        ...character,
        inventory: character.inventory.filter((c) => c.id !== cardId),
      },
    })
  },

  setParty: (party) => set({ party }),
  setPartnerCharacter: (character) => set({ partnerCharacter: character }),

  createPartyLocal: (name, composition) => {
    const { character } = get()
    if (!character) return
    const party: Party = {
      id: uuidv4(),
      name,
      composition,
      members: [character.uid],
      lootGoals: [],
    }
    set({ party })
  },
}))
