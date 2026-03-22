'use client'

import React, { useState } from 'react'
import { Card, SpendingCategory } from '@/types'
import { CATEGORY_LABELS } from '@/services/loadoutService'
import { Shield, Plus, Trash2, ChevronDown, ChevronUp } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'

interface InventoryManagerProps {
  initialCards: Card[]
  onAddCard: (card: Card) => void
  onRemoveCard?: (id: string) => void
}

const CATEGORIES: SpendingCategory[] = [
  'dining', 'groceries', 'travel', 'gas', 'streaming', 'online_shopping',
]

const InventoryManager: React.FC<InventoryManagerProps> = ({ initialCards, onAddCard, onRemoveCard }) => {
  const [name, setName] = useState('')
  const [issuer, setIssuer] = useState('')
  const [baseRate, setBaseRate] = useState('1')
  const [rates, setRates] = useState<Partial<Record<SpendingCategory, string>>>({})
  const [showRates, setShowRates] = useState(false)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name || !issuer) return

    const rewardRates: Partial<Record<SpendingCategory, number>> = {}
    for (const [cat, val] of Object.entries(rates)) {
      const num = parseFloat(val)
      if (!isNaN(num) && num > 0) {
        rewardRates[cat as SpendingCategory] = num
      }
    }

    onAddCard({
      id: uuidv4(),
      name,
      issuer,
      baseRate: parseFloat(baseRate) || 1,
      rewardRates: Object.keys(rewardRates).length > 0 ? rewardRates : undefined,
    })

    setName('')
    setIssuer('')
    setBaseRate('1')
    setRates({})
    setShowRates(false)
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

        <div className="flex items-center gap-3">
          <div className="flex-1">
            <label className="text-xs font-bold text-[#4a2c2a] uppercase">Base Rate (x)</label>
            <input
              type="number"
              step="0.5"
              min="0"
              value={baseRate}
              onChange={(e) => setBaseRate(e.target.value)}
              className="w-full p-2 bg-[#d2b48c] border-2 border-[#8b4513] rounded focus:outline-none focus:border-[#4a2c2a]"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowRates(!showRates)}
            className="self-end p-2 text-[#8b4513] hover:text-[#4a2c2a] transition-colors flex items-center gap-1 text-sm font-semibold"
          >
            Bonus categories {showRates ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>

        {showRates && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {CATEGORIES.map((cat) => (
              <div key={cat}>
                <label className="text-xs font-bold text-[#4a2c2a]">
                  {CATEGORY_LABELS[cat]}
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  placeholder={baseRate || '1'}
                  value={rates[cat] ?? ''}
                  onChange={(e) => setRates({ ...rates, [cat]: e.target.value })}
                  className="w-full p-1.5 bg-[#d2b48c] border-2 border-[#8b4513] rounded text-sm focus:outline-none focus:border-[#4a2c2a]"
                />
              </div>
            ))}
          </div>
        )}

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
              <div className="text-xs text-[#8b4513] italic">
                {card.issuer}
                {card.baseRate ? ` · ${card.baseRate}x base` : ''}
                {card.rewardRates && Object.entries(card.rewardRates).length > 0 && (
                  <span>
                    {' · '}
                    {Object.entries(card.rewardRates)
                      .map(([cat, rate]) => `${CATEGORY_LABELS[cat as SpendingCategory]} ${rate}x`)
                      .join(', ')}
                  </span>
                )}
              </div>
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
