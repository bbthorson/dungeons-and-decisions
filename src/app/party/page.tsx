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
  const {
    character, party, linkedPartnerUid,
    loadCharacter, loadParty, loadPartyByMember,
    createPartySolo, createPartyWithPartner, acceptInviteToken,
  } = useAppStore()
  const [checking, setChecking] = useState(true)
  const [partnerName, setPartnerName] = useState<string | undefined>()

  useEffect(() => {
    if (!user) return

    const init = async () => {
      if (!character) {
        const found = await loadCharacter(user.uid)
        if (!found) {
          router.replace('/assessment')
          return
        }
      }

      const char = useAppStore.getState().character
      if (char?.partyId) {
        const partyFound = await loadParty(char.partyId)
        if (partyFound) {
          router.replace('/dashboard')
          return
        }
      } else {
        const found = await loadPartyByMember(char!.uid)
        if (found) {
          router.replace('/dashboard')
          return
        }
      }

      setChecking(false)
    }

    init()
  }, [user, character, loadCharacter, loadParty, loadPartyByMember, router])

  // After accepting invite, load partner name for display
  useEffect(() => {
    if (!linkedPartnerUid) return
    import('firebase/firestore').then(({ doc, getDoc }) => {
      import('@/lib/firebase').then(({ db }) => {
        getDoc(doc(db, 'characters', linkedPartnerUid)).then((snap) => {
          if (snap.exists()) {
            setPartnerName(snap.data().displayName)
          }
        })
      })
    })
  }, [linkedPartnerUid])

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
    await acceptInviteToken(token)
    // Component will re-render with isJoiner=true and show composition step
  }

  const handleCreateParty = async (name: string, composition: PartyComposition) => {
    if (linkedPartnerUid) {
      await createPartyWithPartner(name, composition)
    } else {
      await createPartySolo(name, composition)
    }
    router.push('/dashboard')
  }

  return (
    <AuthGate>
      <div className="min-h-screen bg-[#2d1b1a] flex items-center justify-center p-4">
        <PartyFormation
          currentCharacter={currentCharacter}
          partnerName={partnerName}
          isJoiner={!!linkedPartnerUid}
          onInvite={handleInvite}
          onJoin={handleJoin}
          onCreateParty={handleCreateParty}
        />
      </div>
    </AuthGate>
  )
}
