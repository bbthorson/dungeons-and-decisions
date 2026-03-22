'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import QuestDashboard from '@/components/QuestDashboard'
import InventoryManager from '@/components/InventoryManager'
import AuthGate from '@/components/AuthGate'
import { useAppStore } from '@/store/useAppStore'
import { useAuthStore } from '@/store/useAuthStore'
import { Card } from '@/types'

export default function DashboardPage() {
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const { character, party, loadCharacter, loadParty, addCard, removeCard } = useAppStore()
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

      if (!party && char?.partyId) {
        await loadParty(char.partyId)
      }

      const currentParty = useAppStore.getState().party
      if (!currentParty) {
        router.replace('/party')
        return
      }

      setReady(true)
    }

    init()
  }, [user, character, party, loadCharacter, loadParty, router])

  if (!ready || !character || !party) {
    return (
      <AuthGate>
        <div className="min-h-screen bg-[#2d1b1a] flex items-center justify-center">
          <div className="text-[#d2b48c] font-serif text-xl">Loading...</div>
        </div>
      </AuthGate>
    )
  }

  return (
    <AuthGate>
      <div className="min-h-screen bg-[#2d1b1a]">
        <QuestDashboard party={party} characters={[character]} />
        <div className="max-w-6xl mx-auto px-4 md:px-8 pb-8">
          <InventoryManager
            initialCards={character.inventory}
            onAddCard={(card: Card) => addCard(card)}
            onRemoveCard={(id: string) => removeCard(id)}
          />
        </div>
      </div>
    </AuthGate>
  )
}
