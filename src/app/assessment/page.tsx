'use client'

import { useRouter } from 'next/navigation'
import AssessmentForm from '@/components/AssessmentForm'
import { useAppStore } from '@/store/useAppStore'
import { CharacterClass, CharacterRace } from '@/types'

export default function AssessmentPage() {
  const router = useRouter()
  const createCharacter = useAppStore((s) => s.createCharacter)

  const handleComplete = (data: { displayName: string; class: CharacterClass; race: CharacterRace }) => {
    createCharacter(data)
    router.push('/party')
  }

  return (
    <div className="min-h-screen bg-[#2d1b1a] flex items-center justify-center p-4">
      <AssessmentForm onComplete={handleComplete} />
    </div>
  )
}
