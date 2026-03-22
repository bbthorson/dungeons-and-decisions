'use client'

import { create } from 'zustand'
import { Character, Party, Card, LootGoal, CharacterClass, CharacterRace, PartyComposition } from '@/types'
import { saveCharacter } from '@/services/characterService'
import {
  createParty as createPartyFirestore,
  getParty,
  acceptInvite,
  addMemberToParty,
  findPartyByMember,
  updateLootGoals,
} from '@/services/partyService'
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
  partyCharacters: Character[]
  linkedPartnerUid: string | null // set after accepting invite, before party creation
  setParty: (party: Party) => void
  createPartyWithPartner: (name: string, composition: PartyComposition) => Promise<void>
  createPartySolo: (name: string, composition: PartyComposition) => Promise<void>
  acceptInviteToken: (token: string) => Promise<void>
  loadParty: (partyId: string) => Promise<boolean>
  loadPartyByMember: (uid: string) => Promise<boolean>
  loadPartyMembers: () => Promise<void>

  // Loot Goals
  addLootGoal: (goal: LootGoal) => Promise<void>
  removeLootGoal: (goalId: string) => Promise<void>
  updateLootGoalProgress: (goalId: string, amount: number) => Promise<void>
}

export const useAppStore = create<AppState>((set, get) => ({
  character: null,
  party: null,
  partyCharacters: [],
  linkedPartnerUid: null,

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

  // Partner 2 accepted an invite — just record the link, don't create party yet
  acceptInviteToken: async (token) => {
    const { character } = get()
    if (!character) throw new Error('No character')
    const inviterUid = await acceptInvite(token, character.uid)
    set({ linkedPartnerUid: inviterUid })
  },

  // Partner 2 creates the party (they picked composition + name)
  createPartyWithPartner: async (name, composition) => {
    const { character, linkedPartnerUid } = get()
    if (!character || !linkedPartnerUid) return

    // Check if inviter already created a party (race condition guard)
    const existingParty = await findPartyByMember(linkedPartnerUid)
    if (existingParty) {
      await addMemberToParty(existingParty.id, character.uid)
      const updated = { ...character, partyId: existingParty.id }
      await saveCharacter(updated)
      const party = { ...existingParty, members: [...existingParty.members, character.uid] }
      set({ character: updated, party, linkedPartnerUid: null })
      return
    }

    const partyData = {
      name,
      composition,
      members: [linkedPartnerUid, character.uid],
      lootGoals: [],
    }
    const partyId = await createPartyFirestore(partyData)

    // Update both characters with partyId
    const joinerUpdated = { ...character, partyId }
    await saveCharacter(joinerUpdated)

    const inviterRef = doc(db, 'characters', linkedPartnerUid)
    const inviterSnap = await getDoc(inviterRef)
    if (inviterSnap.exists()) {
      const inviterChar = inviterSnap.data() as Character
      await saveCharacter({ ...inviterChar, partyId })
    }

    set({
      character: joinerUpdated,
      party: { id: partyId, ...partyData },
      linkedPartnerUid: null,
    })
  },

  // Solo party creation (skip for now / no partner)
  createPartySolo: async (name, composition) => {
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
    set({ character: updated, party: { id: partyId, ...partyData }, partyCharacters: [updated] })
  },

  loadParty: async (partyId) => {
    const party = await getParty(partyId)
    if (party) {
      set({ party })
      return true
    }
    return false
  },

  loadPartyByMember: async (uid) => {
    const party = await findPartyByMember(uid)
    if (party) {
      set({ party })
      return true
    }
    return false
  },

  loadPartyMembers: async () => {
    const { party } = get()
    if (!party) return
    const characters: Character[] = []
    for (const uid of party.members) {
      const charRef = doc(db, 'characters', uid)
      const snap = await getDoc(charRef)
      if (snap.exists()) {
        characters.push(snap.data() as Character)
      }
    }
    set({ partyCharacters: characters })
  },

  // Loot Goals
  addLootGoal: async (goal) => {
    const { party } = get()
    if (!party) return
    const updated = { ...party, lootGoals: [...party.lootGoals, goal] }
    await updateLootGoals(party.id, updated.lootGoals)
    set({ party: updated })
  },

  removeLootGoal: async (goalId) => {
    const { party } = get()
    if (!party) return
    const updated = { ...party, lootGoals: party.lootGoals.filter((g) => g.id !== goalId) }
    await updateLootGoals(party.id, updated.lootGoals)
    set({ party: updated })
  },

  updateLootGoalProgress: async (goalId, amount) => {
    const { party } = get()
    if (!party) return
    const updated = {
      ...party,
      lootGoals: party.lootGoals.map((g) =>
        g.id === goalId ? { ...g, currentMana: Math.max(0, g.currentMana + amount) } : g
      ),
    }
    await updateLootGoals(party.id, updated.lootGoals)
    set({ party: updated })
  },
}))
