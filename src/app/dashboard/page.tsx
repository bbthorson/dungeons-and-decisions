'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import QuestDashboard from '@/components/QuestDashboard'
import InventoryManager from '@/components/InventoryManager'
import { useAppStore } from '@/store/useAppStore'
import { Card } from '@/types'

export default function DashboardPage() {
  const router = useRouter()
  const character = useAppStore((s) => s.character)
  const party = useAppStore((s) => s.party)
  const addCard = useAppStore((s) => s.addCard)
  const removeCard = useAppStore((s) => s.removeCard)

  useEffect(() => {
    if (!character) {
      router.replace('/assessment')
    } else if (!party) {
      router.replace('/party')
    }
  }, [character, party, router])

  if (!character || !party) return null

  const handleAddCard = (card: Card) => {
    addCard(card)
  }

  const handleRemoveCard = (id: string) => {
    removeCard(id)
  }

  return (
    <div className="min-h-screen bg-[#2d1b1a]">
      <QuestDashboard party={party} characters={[character]} />
      <div className="max-w-6xl mx-auto px-4 md:px-8 pb-8">
        <InventoryManager
          initialCards={character.inventory}
          onAddCard={handleAddCard}
          onRemoveCard={handleRemoveCard}
        />
      </div>
    </div>
  )
}
