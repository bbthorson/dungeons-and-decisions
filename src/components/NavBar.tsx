'use client'

import React from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useAuthStore } from '@/store/useAuthStore'
import { useAppStore } from '@/store/useAppStore'
import { Shield, ScrollText, Users, Map, LogOut } from 'lucide-react'

const NavBar: React.FC = () => {
  const pathname = usePathname()
  const { user, signOut } = useAuthStore()
  const character = useAppStore((s) => s.character)
  const party = useAppStore((s) => s.party)

  if (!user) return null

  const links = [
    { href: '/assessment', label: 'Character', icon: ScrollText, show: true },
    { href: '/party', label: 'Party', icon: Users, show: !!character },
    { href: '/dashboard', label: 'Dashboard', icon: Map, show: !!character && !!party },
  ]

  return (
    <nav className="bg-[#4a2c2a] border-b-2 border-[#8b4513] px-4 py-2 font-serif sticky top-0 z-50">
      <div className="max-w-6xl mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2 text-[#f4e4bc] hover:text-white transition-colors">
          <Shield className="w-5 h-5" />
          <span className="font-bold text-sm tracking-wide hidden sm:inline">D&amp;D</span>
        </Link>

        <div className="flex items-center gap-1">
          {links.filter((l) => l.show).map((link) => {
            const active = pathname === link.href
            const Icon = link.icon
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-sm font-semibold transition-colors ${
                  active
                    ? 'bg-[#8b4513] text-[#f4e4bc]'
                    : 'text-[#d2b48c] hover:text-[#f4e4bc] hover:bg-[#8b4513]/50'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span className="hidden sm:inline">{link.label}</span>
              </Link>
            )
          })}

          <div className="ml-2 pl-2 border-l border-[#8b4513] flex items-center gap-2">
            {character && (
              <span className="text-[#d2b48c] text-xs hidden md:inline">
                {character.displayName}
              </span>
            )}
            <button
              onClick={signOut}
              className="text-[#d2b48c] hover:text-red-400 transition-colors p-1.5"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  )
}

export default NavBar
