'use client'

import Link from 'next/link'
import { Shield, Swords, Users, ScrollText, ChevronRight } from 'lucide-react'
import { motion } from 'framer-motion'

const steps = [
  {
    icon: ScrollText,
    title: 'Create Your Character',
    description:
      'Answer a short assessment to discover your financial archetype — how you naturally approach spending, saving, and credit card complexity.',
  },
  {
    icon: Users,
    title: 'Form Your Party',
    description:
      'Invite your partner to join. The app identifies your Party Composition — how your two styles combine — and tailors strategy complexity to match.',
  },
  {
    icon: Swords,
    title: 'Equip Your Loadout',
    description:
      'Get a clear, prescriptive guide: which card to use for every spending category, tied directly to the shared goals you care about.',
  },
]

export default function Home() {
  return (
    <div className="min-h-screen bg-[#2d1b1a] font-serif">
      {/* Texture Overlay */}
      <div className="fixed inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]" />

      {/* Hero */}
      <header className="relative z-10 flex flex-col items-center justify-center px-6 pt-24 pb-16 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <Shield className="w-16 h-16 text-[#d2b48c] mx-auto mb-6" />
          <h1 className="text-5xl md:text-6xl font-bold text-[#f4e4bc] tracking-tight leading-tight max-w-3xl">
            Dungeons &amp; Decisions
          </h1>
          <p className="mt-4 text-xl md:text-2xl text-[#d2b48c] max-w-2xl mx-auto leading-relaxed">
            A household credit card strategy tool for couples who want to stop
            leaving rewards on the table — but can&apos;t agree on how many cards
            is too many.
          </p>
        </motion.div>
      </header>

      {/* The Problem / Why This Exists */}
      <section className="relative z-10 max-w-3xl mx-auto px-6 pb-16">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="bg-[#f4e4bc] border-4 border-[#8b4513] rounded-lg p-8 shadow-2xl"
        >
          <h2 className="text-2xl font-bold text-[#4a2c2a] mb-4">The Problem</h2>
          <p className="text-[#4a2c2a] text-lg leading-relaxed mb-4">
            One of you has a spreadsheet with 12 tabs comparing sign-up bonuses.
            The other just wants one card that works everywhere. Sound familiar?
          </p>
          <p className="text-[#4a2c2a] text-lg leading-relaxed mb-4">
            The mathematically optimal credit card strategy is worthless if only
            one partner follows it. The best strategy is the one you&apos;ll both
            actually use.
          </p>
          <p className="text-[#4a2c2a] text-lg leading-relaxed font-semibold">
            Dungeons &amp; Decisions figures out who you both are financially,
            then prescribes a strategy calibrated to what your household will
            stick with — not just what a spreadsheet says is &ldquo;best.&rdquo;
          </p>
        </motion.div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pb-16">
        <h2 className="text-3xl font-bold text-[#f4e4bc] text-center mb-10">
          How It Works
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((step, i) => (
            <motion.div
              key={step.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 + i * 0.15, duration: 0.5 }}
              className="bg-[#4a2c2a] border-2 border-[#8b4513] rounded-lg p-6 flex flex-col"
            >
              <step.icon className="w-10 h-10 text-[#d2b48c] mb-4" />
              <h3 className="text-xl font-bold text-[#f4e4bc] mb-2">
                {i + 1}. {step.title}
              </h3>
              <p className="text-[#d2b48c] leading-relaxed flex-1">
                {step.description}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 flex flex-col items-center px-6 pb-24">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9, duration: 0.5 }}
        >
          <Link
            href="/assessment"
            className="group flex items-center gap-2 bg-[#8b4513] hover:bg-[#a0522d] text-[#f4e4bc] text-xl font-bold py-4 px-10 rounded-lg border-2 border-[#d2b48c] transition-colors shadow-lg"
          >
            Begin Your Quest
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
        <p className="mt-4 text-[#8b7355] text-sm">
          Takes about 2 minutes. No account required to start.
        </p>
      </section>
    </div>
  )
}
