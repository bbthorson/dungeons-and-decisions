'use client'

import React, { useEffect } from 'react'
import { useAuthStore } from '@/store/useAuthStore'
import NavBar from './NavBar'

export default function Providers({ children }: { children: React.ReactNode }) {
  const listen = useAuthStore((s) => s.listen)

  useEffect(() => {
    const unsubscribe = listen()
    return unsubscribe
  }, [listen])

  return (
    <>
      <NavBar />
      {children}
    </>
  )
}
