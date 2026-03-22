'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CharacterClass, CharacterRace } from '@/types'
import { ChevronLeft } from 'lucide-react'

interface AssessmentFormProps {
  onComplete: (data: { displayName: string; class: CharacterClass; race: CharacterRace }) => void
}

const classDescriptions: Record<CharacterClass, { tagline: string; description: string }> = {
  [CharacterClass.Wizard]: {
    tagline: 'The Spreadsheet Sorcerer',
    description:
      'You study every bonus category rotation, track annual fee break-even points, and have opinions about points-per-dollar. You want the mathematically optimal setup and you\'ll put in the work to run it.',
  },
  [CharacterClass.Rogue]: {
    tagline: 'The Sign-Up Bonus Hunter',
    description:
      'You live for the churning game — new cards for the welcome bonus, sock-drawer the old ones, repeat. You\'re comfortable juggling many cards and keeping track of minimum spend deadlines.',
  },
  [CharacterClass.Paladin]: {
    tagline: 'The Steady Hand',
    description:
      'You want a simple, reliable setup. One or two cards, clear rules, no surprises. You\'ll follow a strategy consistently — as long as it doesn\'t require a spreadsheet to remember.',
  },
  [CharacterClass.Bard]: {
    tagline: 'The Experience Chaser',
    description:
      'Points are a means to an end: trips, dinners, concerts, upgrades. You care less about optimal earn rates and more about what the rewards actually unlock. You want a strategy that feeds your lifestyle.',
  },
  [CharacterClass.Barbarian]: {
    tagline: 'The Big Swinger',
    description:
      'High spend, low patience. You want premium perks — lounge access, concierge, travel insurance — and you\'re willing to pay an annual fee for them. You don\'t want to think about which card to pull out.',
  },
  [CharacterClass.Monk]: {
    tagline: 'The Minimalist',
    description:
      'You\'re skeptical of credit cards in general. You prefer cash or debit, keep utilization near zero, and only carry a card for the fraud protection. Any strategy needs to be dead simple or you\'ll opt out.',
  },
}

const raceDescriptions: Record<CharacterRace, { tagline: string; description: string }> = {
  [CharacterRace.Ancient]: {
    tagline: 'Long credit history (10+ years)',
    description:
      'Your credit file goes way back, which means high limits, easy approvals, and access to premium cards. This opens doors that newer borrowers can\'t walk through yet.',
  },
  [CharacterRace.Merchant]: {
    tagline: 'Business card access',
    description:
      'You run a business (or side hustle) that qualifies for business credit cards. This effectively doubles your card options — business cards have separate bonuses, higher limits, and don\'t always hit your personal report.',
  },
  [CharacterRace.Nomad]: {
    tagline: 'Frequent international spender',
    description:
      'You travel abroad regularly or make purchases in foreign currencies. No-foreign-transaction-fee cards aren\'t optional for you — they\'re a baseline requirement. Airline and hotel status matter.',
  },
}

const AssessmentForm: React.FC<AssessmentFormProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0)
  const [displayName, setDisplayName] = useState('')
  const [selectedClass, setSelectedClass] = useState<CharacterClass | null>(null)

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (displayName.trim()) setStep(1)
  }

  const handleClassSelect = (cls: CharacterClass) => {
    setSelectedClass(cls)
    setStep(2)
  }

  const handleRaceSelect = (race: CharacterRace) => {
    if (selectedClass) {
      onComplete({ displayName: displayName.trim(), class: selectedClass, race })
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-8 bg-[#f4e4bc] border-8 border-[#8b4513] rounded-lg shadow-2xl relative overflow-hidden font-serif">
      {/* Texture Overlay */}
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]" />

      <AnimatePresence mode="wait">
        {step === 0 && (
          <motion.div
            key="step0"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10"
          >
            <h2 className="text-3xl font-bold mb-2 text-[#4a2c2a] border-b-2 border-[#8b4513] pb-2">
              What Should We Call You?
            </h2>
            <p className="text-[#6b4c3b] mb-6">
              This is the name your partner will see on the shared dashboard.
            </p>
            <form onSubmit={handleNameSubmit} className="space-y-4">
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your name"
                autoFocus
                className="w-full p-3 bg-white border-2 border-[#8b4513] rounded font-sans text-[#4a2c2a] placeholder:text-[#c4a882] focus:outline-none focus:ring-2 focus:ring-[#8b4513]"
              />
              <button
                type="submit"
                disabled={!displayName.trim()}
                className="w-full p-3 bg-[#8b4513] text-[#f4e4bc] font-bold rounded hover:bg-[#a0522d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Continue
              </button>
            </form>
          </motion.div>
        )}

        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10"
          >
            <h2 className="text-3xl font-bold mb-2 text-[#4a2c2a] border-b-2 border-[#8b4513] pb-2">
              Choose Your Class
            </h2>
            <p className="text-[#6b4c3b] mb-6">
              How do you naturally approach credit cards and spending optimization?
              Pick the one that sounds most like you.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {Object.values(CharacterClass).map((cls) => {
                const info = classDescriptions[cls]
                return (
                  <button
                    key={cls}
                    onClick={() => handleClassSelect(cls)}
                    className="p-4 bg-[#d2b48c] border-2 border-[#8b4513] rounded hover:bg-[#8b4513] hover:text-white transition-colors text-left group"
                  >
                    <div className="text-xl font-bold">{cls}</div>
                    <div className="text-sm font-semibold italic opacity-80 mb-2">
                      {info.tagline}
                    </div>
                    <p className="text-sm leading-snug opacity-90">
                      {info.description}
                    </p>
                  </button>
                )
              })}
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
            <button
              onClick={() => setStep(1)}
              className="flex items-center gap-1 text-[#8b4513] hover:text-[#4a2c2a] mb-4 text-sm font-semibold transition-colors"
            >
              <ChevronLeft className="w-4 h-4" /> Back to class selection
            </button>
            <h2 className="text-3xl font-bold mb-2 text-[#4a2c2a] border-b-2 border-[#8b4513] pb-2">
              Choose Your Heritage
            </h2>
            <p className="text-[#6b4c3b] mb-6">
              These aren&apos;t about personality — they&apos;re about what cards you
              can access. Pick the constraint that most shapes your options.
            </p>
            <div className="grid grid-cols-1 gap-4">
              {Object.values(CharacterRace).map((race) => {
                const info = raceDescriptions[race]
                return (
                  <button
                    key={race}
                    onClick={() => handleRaceSelect(race)}
                    className="p-5 bg-[#d2b48c] border-2 border-[#8b4513] rounded hover:bg-[#8b4513] hover:text-white transition-colors text-left group"
                  >
                    <div className="text-xl font-bold">{race}</div>
                    <div className="text-sm font-semibold italic opacity-80 mb-2">
                      {info.tagline}
                    </div>
                    <p className="text-sm leading-snug opacity-90">
                      {info.description}
                    </p>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default AssessmentForm
