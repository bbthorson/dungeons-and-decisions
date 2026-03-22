'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import AssessmentForm from '@/components/AssessmentForm'
import AuthGate from '@/components/AuthGate'
import { useAppStore } from '@/store/useAppStore'
import { useAuthStore } from '@/store/useAuthStore'
import { CharacterClass, CharacterRace } from '@/types'

export default function AssessmentPage() {
  const router = useRouter()
  const user = useAuthStore((s) => s.user)
  const { character, createCharacter, loadCharacter } = useAppStore()
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (!user) return
    // If we already have a character in the store, skip ahead
    if (character) {
      router.replace('/party')
      return
    }
    // Check Firestore for an existing character
    loadCharacter(user.uid).then((found) => {
      if (found) {
        router.replace('/party')
      } else {
        setChecking(false)
      }
    })
  }, [user, character, loadCharacter, router])

  const handleComplete = async (data: { displayName: string; class: CharacterClass; race: CharacterRace }) => {
    if (!user) return
    await createCharacter(user.uid, data)
    router.push('/party')
  }

  return (
    <AuthGate>
      <div className="min-h-screen bg-[#2d1b1a] flex items-center justify-center p-4">
        {checking ? (
          <div className="text-[#d2b48c] font-serif text-xl">Loading...</div>
        ) : (
          <AssessmentForm onComplete={handleComplete} />
        )}
      </div>
    </AuthGate>
  )
}
