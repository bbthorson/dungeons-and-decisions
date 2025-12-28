'use client'

import React from 'react'
import LoadoutMap from './LoadoutMap'
import { Party, Character } from '@/types'
import { Map, Users, Trophy } from 'lucide-react'

interface QuestDashboardProps {
  party: Party
  characters: Character[]
}

const QuestDashboard: React.FC<QuestDashboardProps> = ({ party, characters }) => {
  // Mock logic for recommended cards (MVP: just use what's in inventory)
  // In a real version, this would be computed based on benefits
  const mockMapping = [
    { category: 'Dining', cardName: characters[0]?.inventory[0]?.name || 'No Card', goalName: party.lootGoals[0]?.name || 'General' },
    { category: 'Groceries', cardName: characters[0]?.inventory[1]?.name || 'No Card', goalName: party.lootGoals[0]?.name || 'General' },
    { category: 'Travel', cardName: characters[1]?.inventory[0]?.name || 'No Card', goalName: party.lootGoals[0]?.name || 'General' },
  ]

  return (
    <div className="min-h-screen bg-[#2d1b1a] p-4 md:p-8">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Party Header */}
        <header className="bg-[#4a2c2a] p-6 border-b-4 border-[#8b4513] rounded-t-lg text-[#f4e4bc] flex justify-between items-center">
          <div>
            <h1 className="text-4xl font-bold uppercase tracking-widest flex items-center gap-3">
              <Users className="w-8 h-8" /> {party.name}
            </h1>
            <p className="text-[#d2b48c] italic">{party.composition}</p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 text-xl font-bold">
              <Trophy className="w-6 h-6 text-yellow-500" />
              Party Level: {Math.max(...characters.map(c => c.level), 1)}
            </div>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Map View */}
          <section className="lg:col-span-2 space-y-6">
            <div className="flex items-center gap-2 text-[#f4e4bc] text-2xl font-bold mb-4">
              <Map className="w-7 h-7" /> Quest Log
            </div>
            <LoadoutMap mapping={mockMapping} />
          </section>

          {/* Party Members Side Bar */}
          <aside className="space-y-6">
             <div className="flex items-center gap-2 text-[#f4e4bc] text-2xl font-bold mb-4">
              <Users className="w-7 h-7" /> The Party
            </div>
            {characters.map(char => (
              <div key={char.uid} className="bg-[#f4e4bc] p-4 border-l-8 border-[#8b4513] rounded shadow">
                <div className="text-xl font-bold text-[#4a2c2a]">{char.displayName}</div>
                <div className="text-sm text-[#8b4513] font-bold uppercase">{char.race} {char.class}</div>
                <div className="mt-2 h-2 bg-[#d2b48c] rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-blue-500" 
                    style={{ width: `${(char.experience % 100)}%` }} 
                  />
                </div>
                <div className="text-right text-xs mt-1 text-[#4a2c2a]">XP: {char.experience}</div>
              </div>
            ))}
          </aside>
        </main>
      </div>
    </div>
  )
}

export default QuestDashboard
