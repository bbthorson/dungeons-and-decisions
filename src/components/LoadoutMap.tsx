'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { LoadoutEntry, SpendingCategory } from '@/types'
import { CATEGORY_LABELS } from '@/services/loadoutService'
import {
  UtensilsCrossed,
  ShoppingCart,
  Plane,
  Fuel,
  Tv,
  ShoppingBag,
  Sparkles,
  Book,
} from 'lucide-react'

interface LoadoutMapProps {
  loadout: LoadoutEntry[]
}

const categoryIcons: Record<SpendingCategory, React.ElementType> = {
  dining: UtensilsCrossed,
  groceries: ShoppingCart,
  travel: Plane,
  gas: Fuel,
  streaming: Tv,
  online_shopping: ShoppingBag,
  other: Sparkles,
}

const LoadoutMap: React.FC<LoadoutMapProps> = ({ loadout }) => {
  return (
    <div className="bg-[#f4e4bc] p-6 border-4 border-[#8b4513] rounded shadow-inner relative overflow-hidden font-serif">
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]" />

      <h3 className="text-2xl font-bold mb-4 text-[#4a2c2a] border-b border-[#8b4513] pb-1 flex items-center gap-2">
        <Book className="w-6 h-6" /> The Active Loadout
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
        {loadout.map((entry, index) => {
          const Icon = categoryIcons[entry.category] || Sparkles
          return (
            <motion.div
              key={entry.category}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="flex items-center gap-4 p-3 bg-[#d2b48c] border-2 border-[#8b4513] rounded hover:border-[#4a2c2a] transition-colors"
            >
              <div className="bg-[#8b4513] text-[#f4e4bc] p-2 rounded">
                <Icon className="w-5 h-5" />
              </div>

              <div className="flex-1">
                <div className="text-sm font-bold text-[#4a2c2a] uppercase tracking-tighter">
                  {CATEGORY_LABELS[entry.category]}
                </div>
                <div className="text-lg font-bold text-[#1a1a1a] flex items-center gap-2 flex-wrap">
                  {entry.ownerName && (
                    <span className="text-xs bg-[#4a2c2a] text-[#f4e4bc] px-2 py-0.5 rounded-full">
                      {entry.ownerName}&apos;s
                    </span>
                  )}
                  {entry.cardName}
                  {entry.rate > 0 && (
                    <span className="text-xs bg-[#2d1b4d] text-[#a5b4fc] px-2 py-0.5 rounded-full border border-[#4f46e5]">
                      {entry.rate}x
                    </span>
                  )}
                </div>
                {entry.goalName && (
                  <div className="text-xs text-[#6b4c3b] italic mt-0.5">
                    Earning toward: {entry.goalName}
                  </div>
                )}
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}

export default LoadoutMap
