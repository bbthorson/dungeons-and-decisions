'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import QuestDashboard from '@/components/QuestDashboard'
import InventoryManager from '@/components/InventoryManager'
import LootGoals from '@/components/LootGoals'
import AuthGate from '@/components/AuthGate'
import { useAppStore } from '@/store/useAppStore'
import { useAuthStore } from '@/store/useAuthStore'
import { Card, LootGoal } from '@/types'

export default function DashboardPage() {
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const {
    character, party, partyCharacters,
    loadCharacter, loadParty, loadPartyByMember, loadPartyMembers,
    addCard, removeCard,
    addLootGoal, removeLootGoal, updateLootGoalProgress,
  } = useAppStore()
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!user) return

    const init = async () => {
      let char = character
      if (!char) {
        const found = await loadCharacter(user.uid)
        if (!found) {
          router.replace('/assessment')
          return
        }
        char = useAppStore.getState().character
      }

      if (!party) {
        if (char?.partyId) {
          await loadParty(char.partyId)
        } else {
          // Try finding by member query
          await loadPartyByMember(user.uid)
        }
      }

      const currentParty = useAppStore.getState().party
      if (!currentParty) {
        router.replace('/party')
        return
      }

      // Load all party members
      await loadPartyMembers()

      setReady(true)
    }

    init()
  }, [user, character, party, loadCharacter, loadParty, loadPartyByMember, loadPartyMembers, router])

  if (!ready || !character || !party) {
    return (
      <AuthGate>
        <div className="min-h-screen bg-[#2d1b1a] flex items-center justify-center">
          <div className="text-[#d2b48c] font-serif text-xl">Loading...</div>
        </div>
      </AuthGate>
    )
  }

  const characters = partyCharacters.length > 0 ? partyCharacters : [character]

  return (
    <AuthGate>
      <div className="min-h-screen bg-[#2d1b1a]">
        <QuestDashboard party={party} characters={characters} />
        <div className="max-w-6xl mx-auto px-4 md:px-8 pb-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <InventoryManager
            initialCards={character.inventory}
            onAddCard={(card: Card) => addCard(card)}
            onRemoveCard={(id: string) => removeCard(id)}
          />
          <LootGoals
            goals={party.lootGoals}
            currentUserName={character.displayName}
            onAdd={(goal: LootGoal) => addLootGoal(goal)}
            onRemove={(goalId: string) => removeLootGoal(goalId)}
            onUpdateProgress={(goalId: string, amount: number) => updateLootGoalProgress(goalId, amount)}
          />
        </div>
      </div>
    </AuthGate>
  )
}
