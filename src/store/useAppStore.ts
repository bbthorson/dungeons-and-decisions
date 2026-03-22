'use client'

import { create } from 'zustand'
import { Character, Party, Card, CharacterClass, CharacterRace, PartyComposition } from '@/types'
import { v4 as uuidv4 } from 'uuid'
import { saveCharacter } from '@/services/characterService'
import { createParty as createPartyFirestore, getParty, acceptInvite, addMemberToParty } from '@/services/partyService'
import { doc, getDoc } from 'firebase/firestore'
import { db } from '@/lib/firebase'

interface AppState {
  // Character
  character: Character | null
  createCharacter: (uid: string, data: { displayName: string; class: CharacterClass; race: CharacterRace }) => Promise<void>
  loadCharacter: (uid: string) => Promise<boolean>
  addCard: (card: Card) => void
  removeCard: (cardId: string) => void

  // Party
  party: Party | null
  partnerCharacter: Character | null
  setParty: (party: Party) => void
  setPartnerCharacter: (character: Character) => void
  createPartyLocal: (name: string, composition: PartyComposition) => Promise<void>
  joinPartyViaInvite: (token: string) => Promise<string>
  loadParty: (partyId: string) => Promise<boolean>
}

export const useAppStore = create<AppState>((set, get) => ({
  character: null,
  party: null,
  partnerCharacter: null,

  createCharacter: async (uid, data) => {
    const character: Character = {
      uid,
      displayName: data.displayName,
      class: data.class,
      race: data.race,
      experience: 0,
      level: 1,
      inventory: [],
    }
    await saveCharacter(character)
    set({ character })
  },

  loadCharacter: async (uid) => {
    const charRef = doc(db, 'characters', uid)
    const snap = await getDoc(charRef)
    if (snap.exists()) {
      const character = snap.data() as Character
      set({ character })
      return true
    }
    return false
  },

  addCard: (card) => {
    const { character } = get()
    if (!character) return
    const updated = {
      ...character,
      inventory: [...character.inventory, card],
    }
    set({ character: updated })
    saveCharacter(updated)
  },

  removeCard: (cardId) => {
    const { character } = get()
    if (!character) return
    const updated = {
      ...character,
      inventory: character.inventory.filter((c) => c.id !== cardId),
    }
    set({ character: updated })
    saveCharacter(updated)
  },

  setParty: (party) => set({ party }),
  setPartnerCharacter: (character) => set({ partnerCharacter: character }),

  createPartyLocal: async (name, composition) => {
    const { character } = get()
    if (!character) return
    const partyData = {
      name,
      composition,
      members: [character.uid],
      lootGoals: [],
    }
    const partyId = await createPartyFirestore(partyData)
    const updated = { ...character, partyId }
    await saveCharacter(updated)
    set({ character: updated, party: { id: partyId, ...partyData } })
  },

  joinPartyViaInvite: async (token) => {
    const { character } = get()
    if (!character) throw new Error('No character')
    const inviterUid = await acceptInvite(token, character.uid)
    return inviterUid
  },

  loadParty: async (partyId) => {
    const party = await getParty(partyId)
    if (party) {
      set({ party })
      return true
    }
    return false
  },
}))
