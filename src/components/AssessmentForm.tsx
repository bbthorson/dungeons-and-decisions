'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CharacterClass, CharacterRace } from '@/types'

interface AssessmentFormProps {
  onComplete: (data: { class: CharacterClass; race: CharacterRace }) => void
}

const AssessmentForm: React.FC<AssessmentFormProps> = ({ onComplete }) => {
  const [step, setStep] = useState(1)
  const [selectedClass, setSelectedClass] = useState<CharacterClass | null>(null)
  const [selectedRace, setSelectedRace] = useState<CharacterRace | null>(null)

  const handleClassSelect = (cls: CharacterClass) => {
    setSelectedClass(cls)
    setStep(2)
  }

  const handleRaceSelect = (race: CharacterRace) => {
    setSelectedRace(race)
    if (selectedClass) {
      onComplete({ class: selectedClass, race })
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-8 bg-[#f4e4bc] border-8 border-[#8b4513] rounded-lg shadow-2xl relative overflow-hidden font-serif">
      {/* Texture Overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]" />

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10"
          >
            <h2 className="text-3xl font-bold mb-6 text-[#4a2c2a] border-b-2 border-[#8b4513] pb-2">
              Choose your operational archetype
            </h2>
            <div className="grid grid-cols-2 gap-4">
              {Object.values(CharacterClass).map((cls) => (
                <button
                  key={cls}
                  onClick={() => handleClassSelect(cls)}
                  className="p-4 bg-[#d2b48c] border-2 border-[#8b4513] rounded hover:bg-[#8b4513] hover:text-white transition-colors text-left group relative overflow-hidden"
                >
                  <span className="relative z-10 text-xl font-bold">{cls}</span>
                  <div className="absolute inset-0 bg-blue-500/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                </button>
              ))}
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10"
          >
            <h2 className="text-3xl font-bold mb-6 text-[#4a2c2a] border-b-2 border-[#8b4513] pb-2">
              Choose your inherent constraints
            </h2>
            <div className="grid grid-cols-1 gap-4">
              {Object.values(CharacterRace).map((race) => (
                <button
                  key={race}
                  onClick={() => handleRaceSelect(race)}
                  className="p-4 bg-[#d2b48c] border-2 border-[#8b4513] rounded hover:bg-[#8b4513] hover:text-white transition-colors text-left group relative overflow-hidden"
                >
                  <span className="relative z-10 text-xl font-bold">{race}</span>
                  <div className="absolute inset-0 bg-purple-500/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
                </button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AssessmentForm
