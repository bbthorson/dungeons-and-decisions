'use client'

import React, { useState, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { DieType } from '@/types'
import { Dices } from 'lucide-react'

const DIE_MAX: Record<DieType, number> = {
  d4: 4,
  d6: 6,
  d8: 8,
  d10: 10,
  d12: 12,
  d20: 20,
}

interface DiceRollProps {
  die?: DieType
  label?: string
  options?: string[] // if provided, maps result to an option
  onResult?: (result: number, option?: string) => void
}

const DiceRoll: React.FC<DiceRollProps> = ({
  die = 'd20',
  label,
  options,
  onResult,
}) => {
  const [rolling, setRolling] = useState(false)
  const [result, setResult] = useState<number | null>(null)
  const [displayValue, setDisplayValue] = useState<number | null>(null)

  const max = DIE_MAX[die]

  const roll = useCallback(() => {
    setRolling(true)
    setResult(null)

    // Animate through random numbers
    let ticks = 0
    const totalTicks = 12
    const interval = setInterval(() => {
      setDisplayValue(Math.floor(Math.random() * max) + 1)
      ticks++
      if (ticks >= totalTicks) {
        clearInterval(interval)
        const finalResult = Math.floor(Math.random() * max) + 1
        setDisplayValue(finalResult)
        setResult(finalResult)
        setRolling(false)

        if (onResult) {
          const mappedOption = options
            ? options[(finalResult - 1) % options.length]
            : undefined
          onResult(finalResult, mappedOption)
        }
      }
    }, 80)
  }, [die, max, options, onResult])

  const mappedOption =
    result && options ? options[(result - 1) % options.length] : null

  return (
    <div className="flex flex-col items-center gap-3">
      {label && (
        <div className="text-[#4a2c2a] font-bold text-center">{label}</div>
      )}

      <button
        onClick={roll}
        disabled={rolling}
        className="relative group"
      >
        <motion.div
          animate={rolling ? { rotate: [0, 360] } : { rotate: 0 }}
          transition={rolling ? { duration: 0.4, repeat: Infinity, ease: 'linear' } : {}}
          className="w-20 h-20 bg-[#4a2c2a] border-4 border-[#8b4513] rounded-xl flex items-center justify-center shadow-lg group-hover:bg-[#5a3c3a] transition-colors cursor-pointer"
        >
          {displayValue !== null ? (
            <AnimatePresence mode="wait">
              <motion.span
                key={displayValue}
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.5, opacity: 0 }}
                transition={{ duration: 0.08 }}
                className="text-2xl font-bold text-[#f4e4bc] font-mono"
              >
                {displayValue}
              </motion.span>
            </AnimatePresence>
          ) : (
            <Dices className="w-8 h-8 text-[#d2b48c]" />
          )}
        </motion.div>
        <div className="text-center mt-1 text-xs font-bold text-[#8b4513] uppercase">
          {die}
        </div>
      </button>

      {!rolling && result !== null && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center"
        >
          {mappedOption ? (
            <div className="text-[#4a2c2a] font-bold text-lg">{mappedOption}</div>
          ) : (
            <div className="text-[#6b4c3b] text-sm">
              Rolled a <strong>{result}</strong>
            </div>
          )}
        </motion.div>
      )}

      {!rolling && result === null && (
        <div className="text-[#8b7355] text-sm italic">Tap to roll</div>
      )}
    </div>
  )
}

export default DiceRoll
