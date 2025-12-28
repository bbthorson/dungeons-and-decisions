'use client'

import React, { useState } from 'react'
import { Card } from '@/types'
import { Shield, Plus, Trash2 } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'

interface InventoryManagerProps {
  initialCards: Card[]
  onAddCard: (card: Card) => void
  onRemoveCard?: (id: string) => void
}

const InventoryManager: React.FC<InventoryManagerProps> = ({ initialCards, onAddCard, onRemoveCard }) => {
  const [name, setName] = useState('')
  const [issuer, setIssuer] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !issuer) return

    onAddCard({
      id: uuidv4(),
      name,
      issuer,
    })

    setName('')
    setIssuer('')
  }

  return (
    <div className="bg-[#f4e4bc] p-6 border-4 border-[#8b4513] rounded shadow-inner relative overflow-hidden font-serif">
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]" />
      
      <h3 className="text-2xl font-bold mb-4 text-[#4a2c2a] border-b border-[#8b4513] pb-1 flex items-center gap-2">
        <Shield className="w-6 h-6" /> Your Arsenal
      </h3>

      {/* Add Card Form */}
      <form onSubmit={handleSubmit} className="mb-6 space-y-3 relative z-10">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Card Name (e.g., Sapphire Preferred)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="p-2 bg-[#d2b48c] border-2 border-[#8b4513] rounded placeholder-[#4a2c2a]/50 focus:outline-none focus:border-[#4a2c2a]"
          />
          <input
            type="text"
            placeholder="Issuer (e.g., Chase)"
            value={issuer}
            onChange={(e) => setIssuer(e.target.value)}
            className="p-2 bg-[#d2b48c] border-2 border-[#8b4513] rounded placeholder-[#4a2c2a]/50 focus:outline-none focus:border-[#4a2c2a]"
          />
        </div>
        <button
          type="submit"
          className="w-full p-2 bg-[#8b4513] text-[#f4e4bc] font-bold rounded hover:bg-[#4a2c2a] transition-colors flex items-center justify-center gap-2"
        >
          <Plus className="w-5 h-5" /> Add to Arsenal
        </button>
      </form>

      {/* Card List */}
      <ul className="space-y-2 relative z-10">
        {initialCards.map((card) => (
          <li
            key={card.id}
            className="flex items-center justify-between p-3 bg-[#d2b48c] border border-[#8b4513] rounded"
          >
            <div>
              <div className="font-bold text-[#4a2c2a]">{card.name}</div>
              <div className="text-xs text-[#8b4513] italic">{card.issuer}</div>
            </div>
            {onRemoveCard && (
              <button
                onClick={() => onRemoveCard(card.id)}
                className="text-[#8b4513] hover:text-red-700 transition-colors"
                aria-label={`Remove ${card.name}`}
              >
                <Trash2 className="w-5 h-5" />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}

export default InventoryManager
