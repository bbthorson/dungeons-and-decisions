'use client'

import React, { useEffect } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import { Shield, LogIn } from 'lucide-react'
import { motion } from 'framer-motion'

interface AuthGateProps {
  children: React.ReactNode
}

const AuthGate: React.FC<AuthGateProps> = ({ children }) => {
  const { user, loading, signInWithGoogle, listen } = useAuthStore()

  useEffect(() => {
    const unsubscribe = listen()
    return unsubscribe
  }, [listen])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#2d1b1a] flex items-center justify-center font-serif">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-[#d2b48c] text-xl"
        >
          Loading...
        </motion.div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#2d1b1a] flex items-center justify-center p-4 font-serif">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#f4e4bc] border-8 border-[#8b4513] rounded-lg p-8 shadow-2xl max-w-md w-full text-center"
        >
          <Shield className="w-12 h-12 text-[#8b4513] mx-auto mb-4" />
          <h2 className="text-3xl font-bold text-[#4a2c2a] mb-2">
            Enter the Tavern
          </h2>
          <p className="text-[#6b4c3b] mb-6">
            Sign in to save your character, form a party with your partner, and
            track your quest progress.
          </p>
          <button
            onClick={signInWithGoogle}
            className="w-full flex items-center justify-center gap-3 bg-[#8b4513] hover:bg-[#a0522d] text-[#f4e4bc] font-bold py-3 px-6 rounded-lg border-2 border-[#d2b48c] transition-colors"
          >
            <LogIn className="w-5 h-5" />
            Sign in with Google
          </button>
        </motion.div>
      </div>
    )
  }

  return <>{children}</>
}

export default AuthGate
