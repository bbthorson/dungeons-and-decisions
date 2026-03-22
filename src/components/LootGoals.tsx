'use client'

import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { LootGoal } from '@/types'
import { Trophy, Plus, Trash2 } from 'lucide-react'
import { v4 as uuidv4 } from 'uuid'

interface LootGoalsProps {
  goals: LootGoal[]
  currentUserName: string
  onAdd: (goal: LootGoal) => void
  onRemove: (goalId: string) => void
  onUpdateProgress: (goalId: string, amount: number) => void
}

const LootGoals: React.FC<LootGoalsProps> = ({ goals, currentUserName, onAdd, onRemove, onUpdateProgress }) => {
  const [showForm, setShowForm] = useState(false)
  const [name, setName] = useState('')
  const [target, setTarget] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !target) return
    onAdd({
      id: uuidv4(),
      name: name.trim(),
      targetMana: parseFloat(target),
      currentMana: 0,
      proposedBy: currentUserName,
    })
    setName('')
    setTarget('')
    setShowForm(false)
  }

  return (
    <div className="bg-[#f4e4bc] p-6 border-4 border-[#8b4513] rounded shadow-inner relative overflow-hidden font-serif">
      <div className="absolute inset-0 opacity-5 pointer-events-none bg-[url('https://www.transparenttextures.com/patterns/parchment.png')]" />

      <h3 className="text-2xl font-bold mb-4 text-[#4a2c2a] border-b border-[#8b4513] pb-1 flex items-center gap-2 relative z-10">
        <Trophy className="w-6 h-6" /> Loot Goals
      </h3>

      <div className="space-y-3 relative z-10">
        {goals.length === 0 && !showForm && (
          <p className="text-[#6b4c3b] italic">
            No goals yet. Add a shared goal to give your loadout purpose — like
            a trip, a purchase, or a savings target.
          </p>
        )}

        {goals.map((goal, i) => {
          const pct = goal.targetMana > 0
            ? Math.min(100, Math.round((goal.currentMana / goal.targetMana) * 100))
            : 0
          return (
            <motion.div
              key={goal.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className="bg-[#d2b48c] border-2 border-[#8b4513] rounded p-4"
            >
              <div className="flex items-start justify-between gap-2 mb-2">
                <div>
                  <div className="font-bold text-[#4a2c2a] text-lg">{goal.name}</div>
                  <div className="text-sm text-[#6b4c3b]">
                    ${goal.currentMana.toLocaleString()} / ${goal.targetMana.toLocaleString()}
                    {goal.proposedBy && (
                      <span className="ml-2 italic">· proposed by {goal.proposedBy}</span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      const amt = prompt('Add progress ($):')
                      if (amt) onUpdateProgress(goal.id, parseFloat(amt))
                    }}
                    className="text-xs bg-[#8b4513] text-[#f4e4bc] px-2 py-1 rounded hover:bg-[#a0522d] transition-colors font-bold"
                  >
                    + Progress
                  </button>
                  <button
                    onClick={() => onRemove(goal.id)}
                    className="text-[#8b4513] hover:text-red-700 transition-colors"
                    aria-label={`Remove ${goal.name}`}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="h-3 bg-[#f4e4bc] rounded-full overflow-hidden border border-[#8b4513]">
                <motion.div
                  className="h-full bg-gradient-to-r from-yellow-600 to-yellow-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <div className="text-right text-xs mt-1 text-[#4a2c2a] font-bold">{pct}%</div>
            </motion.div>
          )
        })}

        {showForm ? (
          <form onSubmit={handleSubmit} className="bg-[#d2b48c] border-2 border-[#8b4513] rounded p-4 space-y-3">
            <input
              type="text"
              placeholder="Goal name (e.g., Trip to Tokyo)"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              className="w-full p-2 bg-white border-2 border-[#8b4513] rounded text-[#4a2c2a] placeholder:text-[#c4a882] focus:outline-none focus:ring-2 focus:ring-[#8b4513]"
            />
            <input
              type="number"
              placeholder="Target amount ($)"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              min="1"
              className="w-full p-2 bg-white border-2 border-[#8b4513] rounded text-[#4a2c2a] placeholder:text-[#c4a882] focus:outline-none focus:ring-2 focus:ring-[#8b4513]"
            />
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={!name.trim() || !target}
                className="flex-1 p-2 bg-[#8b4513] text-[#f4e4bc] font-bold rounded hover:bg-[#a0522d] transition-colors disabled:opacity-50"
              >
                Add Goal
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 p-2 border-2 border-[#8b4513] rounded text-[#4a2c2a] font-bold hover:bg-[#f4e4bc] transition-colors"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            onClick={() => setShowForm(true)}
            className="w-full p-2 bg-[#8b4513] text-[#f4e4bc] font-bold rounded hover:bg-[#4a2c2a] transition-colors flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" /> Add Loot Goal
          </button>
        )}
      </div>
    </div>
  )
}

export default LootGoals
