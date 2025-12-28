'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Sword, Shield, Book, Sparkles } from 'lucide-react'

interface LoadoutEntry {
  category: string
  cardName: string
  goalName: string
}

interface LoadoutMapProps {
  mapping: LoadoutEntry[]
}

const LoadoutMap: React.FC<LoadoutMapProps> = ({ mapping }) => {
  const getIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'dining': return <Sword className="w-5 h-5" />
      case 'groceries': return <Shield className="w-5 h-5" />
      case 'travel': return <Book className="w-5 h-5" />
      default: return <Sparkles className="w-5 h-5" />
    }
  }

  return (
    <div className="bg-[#f4e4bc] p-6 border-4 border-[#8b4513] rounded shadow-inner relative overflow-hidden font-serif">
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]" />
      
      <h3 className="text-2xl font-bold mb-4 text-[#4a2c2a] border-b border-[#8b4513] pb-1 flex items-center gap-2">
        <Book className="w-6 h-6" /> The Active Loadout
      </h3>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 relative z-10">
        {mapping.map((entry, index) => (
          <motion.div
            key={entry.category}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="flex items-center gap-4 p-3 bg-[#d2b48c] border-2 border-[#8b4513] rounded hover:border-[#4a2c2a] transition-colors"
          >
            <div className="bg-[#8b4513] text-[#f4e4bc] p-2 rounded">
              {getIcon(entry.category)}
            </div>
            
            <div className="flex-1">
              <div className="text-sm font-bold text-[#4a2c2a] uppercase tracking-tighter">
                {entry.category}
              </div>
              <div className="text-lg font-bold text-[#1a1a1a] flex items-center gap-2">
                 {entry.cardName}
                 <span className="text-xs bg-[#2d1b4d] text-[#a5b4fc] px-2 py-0.5 rounded-full border border-[#4f46e5]">
                   {entry.goalName}
                 </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  )
}

export default LoadoutMap
