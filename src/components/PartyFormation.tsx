'use client'

import React, { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { PartyComposition, Character } from '@/types'
import { Users, Link, UserPlus, Shield, Swords, HandshakeIcon } from 'lucide-react'

interface PartyFormationProps {
  currentCharacter: Character
  partnerName?: string // set when joiner has accepted an invite
  isJoiner: boolean
  onInvite: () => Promise<string>
  onJoin: (token: string) => Promise<void>
  onCreateParty: (name: string, composition: PartyComposition) => void
}

const compositionDescriptions: Record<
  PartyComposition,
  { icon: React.ElementType; tagline: string; description: string; cardCount: string }
> = {
  [PartyComposition.Standard]: {
    icon: HandshakeIcon,
    tagline: 'One optimizes, one executes',
    description:
      'The most common setup. One partner actively manages the strategy (picks the cards, tracks the bonuses) while the other follows a simple playbook. The optimizer gets complexity; the executor gets clarity. Recommendations scale to each person\'s role.',
    cardCount: '3–5 cards across the household',
  },
  [PartyComposition.Rivalry]: {
    icon: Swords,
    tagline: 'Both partners optimize',
    description:
      'Two engaged optimizers who both want to be involved. The system gives you a more complex, higher-ceiling strategy with complementary card setups. More cards, more categories covered, more rewards — but both of you need to stay on top of it.',
    cardCount: '5–8 cards across the household',
  },
  [PartyComposition.DualAvoider]: {
    icon: Shield,
    tagline: 'Keep it simple for everyone',
    description:
      'Neither partner wants to think hard about this. The system prescribes the simplest possible setup that still meaningfully beats a single catch-all card. Maximum reward for minimum effort and cognitive load.',
    cardCount: '2–3 cards across the household',
  },
}

const PartyFormation: React.FC<PartyFormationProps> = ({
  currentCharacter,
  partnerName,
  isJoiner,
  onInvite,
  onJoin,
  onCreateParty,
}) => {
  const [step, setStep] = useState<'intro' | 'invite' | 'join' | 'composition'>(
    isJoiner ? 'composition' : 'intro'
  )
  const [inviteLink, setInviteLink] = useState<string | null>(null)
  const [joinToken, setJoinToken] = useState('')
  const [copied, setCopied] = useState(false)
  const [partyName, setPartyName] = useState('')
  const [selectedComposition, setSelectedComposition] = useState<PartyComposition | null>(null)

  const handleGenerateInvite = async () => {
    const token = await onInvite()
    setInviteLink(token)
    setStep('invite')
  }

  const handleCopy = () => {
    if (inviteLink) {
      navigator.clipboard.writeText(inviteLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleJoinSubmit = async () => {
    if (joinToken.trim()) {
      await onJoin(joinToken.trim())
    }
  }

  const handleFinalCreate = () => {
    if (selectedComposition && partyName.trim()) {
      onCreateParty(partyName.trim(), selectedComposition)
    }
  }

  return (
    <div className="max-w-2xl mx-auto p-8 bg-[#f4e4bc] border-8 border-[#8b4513] rounded-lg shadow-2xl relative overflow-hidden font-serif">
      <div className="absolute inset-0 opacity-10 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]" />

      <AnimatePresence mode="wait">
        {/* Step: Intro — why form a party */}
        {step === 'intro' && (
          <motion.div
            key="intro"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10"
          >
            <h2 className="text-3xl font-bold mb-2 text-[#4a2c2a] border-b-2 border-[#8b4513] pb-2">
              Form Your Party
            </h2>
            <p className="text-[#6b4c3b] mb-4 text-lg leading-relaxed">
              Credit card strategy works best as a household — your partner&apos;s
              cards, credit history, and spending patterns all change what the
              optimal setup looks like.
            </p>
            <p className="text-[#6b4c3b] mb-6 leading-relaxed">
              Linking accounts lets the system see the full picture and recommend
              complementary cards instead of redundant ones. It also calibrates
              complexity — if one of you is a Monk and the other is a Wizard,
              you&apos;ll each get different instructions for the same strategy.
            </p>

            <div className="bg-[#d2b48c] border-2 border-[#8b4513] rounded p-4 mb-6">
              <div className="text-sm font-bold text-[#4a2c2a] uppercase tracking-wide mb-1">
                Your Character
              </div>
              <div className="text-xl font-bold text-[#4a2c2a]">
                {currentCharacter.displayName}
              </div>
              <div className="text-sm text-[#6b4c3b] italic">
                {currentCharacter.race} {currentCharacter.class}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                onClick={handleGenerateInvite}
                className="p-4 bg-[#8b4513] text-[#f4e4bc] border-2 border-[#d2b48c] rounded hover:bg-[#a0522d] transition-colors flex items-center gap-3"
              >
                <Link className="w-6 h-6 flex-shrink-0" />
                <div className="text-left">
                  <div className="font-bold">Send an Invite</div>
                  <div className="text-sm opacity-80">Generate a link for your partner</div>
                </div>
              </button>
              <button
                onClick={() => setStep('join')}
                className="p-4 bg-[#d2b48c] border-2 border-[#8b4513] rounded hover:bg-[#8b4513] hover:text-white transition-colors flex items-center gap-3"
              >
                <UserPlus className="w-6 h-6 flex-shrink-0" />
                <div className="text-left">
                  <div className="font-bold">Join a Party</div>
                  <div className="text-sm opacity-80">I have an invite code</div>
                </div>
              </button>
            </div>

            <button
              onClick={() => setStep('composition')}
              className="mt-4 w-full text-center text-[#8b7355] hover:text-[#4a2c2a] text-sm transition-colors underline underline-offset-2"
            >
              Skip for now — I&apos;ll set up my strategy solo
            </button>
          </motion.div>
        )}

        {/* Step: Invite generated */}
        {step === 'invite' && (
          <motion.div
            key="invite"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10"
          >
            <h2 className="text-3xl font-bold mb-2 text-[#4a2c2a] border-b-2 border-[#8b4513] pb-2">
              Invite Sent
            </h2>
            <p className="text-[#6b4c3b] mb-6">
              Share this code with your partner. Once they complete their own
              assessment and enter this code, <strong>they&apos;ll</strong> choose
              the Party Composition — because the person who sets the complexity
              ceiling should be the one who has to live with it.
            </p>
            <div className="bg-[#d2b48c] border-2 border-[#8b4513] rounded p-4 flex items-center justify-between gap-4">
              <code className="text-lg font-mono text-[#4a2c2a] break-all flex-1">
                {inviteLink}
              </code>
              <button
                onClick={handleCopy}
                className="bg-[#8b4513] text-[#f4e4bc] px-4 py-2 rounded text-sm font-bold hover:bg-[#a0522d] transition-colors flex-shrink-0"
              >
                {copied ? 'Copied!' : 'Copy'}
              </button>
            </div>
            <p className="text-[#8b7355] text-sm mt-4">
              Once your partner joins, you&apos;ll both land on the shared dashboard.
            </p>
            <button
              onClick={() => setStep('composition')}
              className="mt-4 w-full text-center text-[#8b7355] hover:text-[#4a2c2a] text-sm transition-colors underline underline-offset-2"
            >
              Don&apos;t want to wait? Set up solo for now
            </button>
          </motion.div>
        )}

        {/* Step: Join with token */}
        {step === 'join' && (
          <motion.div
            key="join"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10"
          >
            <button
              onClick={() => setStep('intro')}
              className="text-[#8b4513] hover:text-[#4a2c2a] mb-4 text-sm font-semibold transition-colors"
            >
              &larr; Back
            </button>
            <h2 className="text-3xl font-bold mb-2 text-[#4a2c2a] border-b-2 border-[#8b4513] pb-2">
              Join a Party
            </h2>
            <p className="text-[#6b4c3b] mb-6">
              Enter the invite code your partner shared with you. You&apos;ll
              get to name the party and choose how complex the strategy should be.
            </p>
            <div className="flex gap-3">
              <input
                type="text"
                value={joinToken}
                onChange={(e) => setJoinToken(e.target.value)}
                placeholder="Paste invite code here"
                className="flex-1 p-3 bg-white border-2 border-[#8b4513] rounded font-mono text-[#4a2c2a] placeholder:text-[#c4a882] focus:outline-none focus:ring-2 focus:ring-[#8b4513]"
              />
              <button
                onClick={handleJoinSubmit}
                disabled={!joinToken.trim()}
                className="bg-[#8b4513] text-[#f4e4bc] px-6 py-3 rounded font-bold hover:bg-[#a0522d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Join
              </button>
            </div>
          </motion.div>
        )}

        {/* Step: Name the party + choose composition */}
        {step === 'composition' && !selectedComposition && (
          <motion.div
            key="composition"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10"
          >
            <h2 className="text-3xl font-bold mb-2 text-[#4a2c2a] border-b-2 border-[#8b4513] pb-2">
              <Users className="w-7 h-7 inline mr-2" />
              Choose Your Party Composition
            </h2>
            {isJoiner && partnerName ? (
              <p className="text-[#6b4c3b] mb-6 text-lg leading-relaxed">
                You&apos;re joining <strong>{partnerName}&apos;s</strong> quest.
                This choice is yours — it sets the complexity ceiling for your
                household strategy. Pick what honestly describes how much you
                want to engage with this.
              </p>
            ) : (
              <p className="text-[#6b4c3b] mb-6 text-lg leading-relaxed">
                This determines how complex your household strategy will be.
                Pick the one that honestly describes how you want to engage.
              </p>
            )}
            <div className="space-y-4">
              {Object.values(PartyComposition).map((comp) => {
                const info = compositionDescriptions[comp]
                const Icon = info.icon
                return (
                  <button
                    key={comp}
                    onClick={() => setSelectedComposition(comp)}
                    className="w-full p-5 bg-[#d2b48c] border-2 border-[#8b4513] rounded hover:bg-[#8b4513] hover:text-white transition-colors text-left group"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <Icon className="w-6 h-6 flex-shrink-0" />
                      <div className="text-xl font-bold">{comp}</div>
                    </div>
                    <div className="text-sm font-semibold italic opacity-80 mb-2">
                      {info.tagline}
                    </div>
                    <p className="text-sm leading-snug opacity-90 mb-2">
                      {info.description}
                    </p>
                    <div className="text-xs font-bold uppercase tracking-wide opacity-70">
                      Typical setup: {info.cardCount}
                    </div>
                  </button>
                )
              })}
            </div>
          </motion.div>
        )}

        {/* Step: Name the party (after composition is chosen) */}
        {step === 'composition' && selectedComposition && (
          <motion.div
            key="naming"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="relative z-10"
          >
            <button
              onClick={() => setSelectedComposition(null)}
              className="text-[#8b4513] hover:text-[#4a2c2a] mb-4 text-sm font-semibold transition-colors"
            >
              &larr; Change composition
            </button>
            <h2 className="text-3xl font-bold mb-2 text-[#4a2c2a] border-b-2 border-[#8b4513] pb-2">
              Name Your Party
            </h2>
            <p className="text-[#6b4c3b] mb-6">
              Every great adventuring party needs a name. Pick something you&apos;ll
              both recognize on the dashboard.
            </p>

            <div className="bg-[#d2b48c] border-2 border-[#8b4513] rounded p-4 mb-6">
              <div className="text-xs font-bold text-[#4a2c2a] uppercase tracking-wide">
                Composition
              </div>
              <div className="text-lg font-bold text-[#4a2c2a]">{selectedComposition}</div>
            </div>

            <input
              type="text"
              value={partyName}
              onChange={(e) => setPartyName(e.target.value)}
              placeholder="e.g., The Gold Hoarders, Team Thorson"
              autoFocus
              className="w-full p-3 bg-white border-2 border-[#8b4513] rounded text-[#4a2c2a] placeholder:text-[#c4a882] focus:outline-none focus:ring-2 focus:ring-[#8b4513] mb-4"
            />
            <button
              onClick={handleFinalCreate}
              disabled={!partyName.trim()}
              className="w-full p-3 bg-[#8b4513] text-[#f4e4bc] font-bold rounded hover:bg-[#a0522d] transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-lg"
            >
              Begin the Quest
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default PartyFormation
