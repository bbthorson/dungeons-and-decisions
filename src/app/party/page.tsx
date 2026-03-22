'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import PartyFormation from '@/components/PartyFormation'
import AuthGate from '@/components/AuthGate'
import { useAppStore } from '@/store/useAppStore'
import { useAuthStore } from '@/store/useAuthStore'
import { PartyComposition } from '@/types'
import { generateInviteToken } from '@/services/partyService'

export default function PartyPage() {
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const { character, party, loadCharacter, loadParty, createPartyLocal, joinPartyViaInvite } = useAppStore()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (!user) return

    const init = async () => {
      // Ensure character is loaded
      if (!character) {
        const found = await loadCharacter(user.uid)
        if (!found) {
          router.replace('/assessment')
          return
        }
      }

      // If character already has a party, load it and skip ahead
      const char = useAppStore.getState().character
      if (char?.partyId) {
        const partyFound = await loadParty(char.partyId)
        if (partyFound) {
          router.replace('/dashboard')
          return
        }
      }

      setChecking(false)
    }

    init()
  }, [user, character, loadCharacter, loadParty, router])

  if (!user) return <AuthGate><div /></AuthGate>

  const currentCharacter = useAppStore.getState().character
  if (checking || !currentCharacter) {
    return (
      <AuthGate>
        <div className="min-h-screen bg-[#2d1b1a] flex items-center justify-center">
          <div className="text-[#d2b48c] font-serif text-xl">Loading...</div>
        </div>
      </AuthGate>
    )
  }

  const handleInvite = async () => {
    return generateInviteToken(currentCharacter.uid)
  }

  const handleJoin = async (token: string) => {
    await joinPartyViaInvite(token)
    // After accepting, the inviter still needs to create the party
    // For now, proceed to composition selection
  }

  const handleCompositionSelect = async (composition: PartyComposition) => {
    await createPartyLocal(`${currentCharacter.displayName}'s Party`, composition)
    router.push('/dashboard')
  }

  return (
    <AuthGate>
      <div className="min-h-screen bg-[#2d1b1a] flex items-center justify-center p-4">
        <PartyFormation
          currentCharacter={currentCharacter}
          onInvite={handleInvite}
          onJoin={handleJoin}
          onCompositionSelect={handleCompositionSelect}
        />
      </div>
    </AuthGate>
  )
}
