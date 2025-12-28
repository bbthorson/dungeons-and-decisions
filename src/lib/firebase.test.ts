import { describe, it, expect, vi } from 'vitest'
import { initializeApp, getApps } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'

// Mock firebase
vi.mock('firebase/app', () => ({
  initializeApp: vi.fn(() => ({})),
  getApps: vi.fn(() => []),
  getApp: vi.fn(() => ({})),
}))
vi.mock('firebase/auth', () => ({
  getAuth: vi.fn(() => ({})),
}))
vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(() => ({})),
}))

describe('Firebase Initialization', () => {
  it('should initialize firebase app with config', async () => {
    // Import the file under test
    const { app } = await import('./firebase')
    
    expect(initializeApp).toHaveBeenCalled()
    expect(app).toBeDefined()
  })

  it('should initialize auth and firestore', async () => {
    const { auth, db } = await import('./firebase')
    
    expect(getAuth).toHaveBeenCalled()
    expect(getFirestore).toHaveBeenCalled()
    expect(auth).toBeDefined()
    expect(db).toBeDefined()
  })
})
