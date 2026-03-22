'use client'

import { useRouter } from 'next/navigation'
import { useEffect } from 'react'
import PartyFormation from '@/components/PartyFormation'
import { useAppStore } from '@/store/useAppStore'
import { PartyComposition } from '@/types'

export default function PartyPage() {
  const router = useRouter()
  const character = useAppStore((s) => s.character)
  const createPartyLocal = useAppStore((s) => s.createPartyLocal)

  useEffect(() => {
    if (!character) {
      router.replace('/assessment')
    }
  }, [character, router])

  if (!character) return null

  const handleInvite = async () => {
    // TODO: wire to partyService.generateInviteToken when auth is ready
    return character.uid
  }

  const handleJoin = async (_token: string) => {
    // TODO: wire to partyService.resolveInviteToken when auth is ready
  }

  const handleCompositionSelect = (composition: PartyComposition) => {
    createPartyLocal(`${character.displayName}'s Party`, composition)
    router.push('/dashboard')
  }

  return (
    <div className="min-h-screen bg-[#2d1b1a] flex items-center justify-center p-4">
      <PartyFormation
        currentCharacter={character}
        onInvite={handleInvite}
        onJoin={handleJoin}
        onCompositionSelect={handleCompositionSelect}
      />
    </div>
  )
}
