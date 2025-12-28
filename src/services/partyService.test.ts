import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateInviteToken, resolveInviteToken } from './partyService'
import { setDoc, getDoc, doc } from 'firebase/firestore'

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(),
  doc: vi.fn(() => ({})),
  setDoc: vi.fn(() => Promise.resolve()),
  getDoc: vi.fn(),
  serverTimestamp: vi.fn(() => 'mock-timestamp'),
}))

vi.mock('../lib/firebase', () => ({
  db: {},
}))

describe('partyService - Invitations', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should generate a unique invite token and save it', async () => {
    const inviterUid = 'user1'
    const token = await generateInviteToken(inviterUid)

    expect(token).toBeDefined()
    expect(token.length).toBeGreaterThan(10)
    expect(setDoc).toHaveBeenCalled()
  })

  it('should resolve a valid invite token', async () => {
    const mockTokenData = {
      inviterUid: 'user1',
      createdAt: Date.now(),
    }
    
    // @ts-ignore
    getDoc.mockResolvedValueOnce({
      exists: () => true,
      data: () => mockTokenData,
    })

    const data = await resolveInviteToken('valid-token')
    expect(data).toEqual(mockTokenData)
  })

  it('should return null for an invalid token', async () => {
    // @ts-ignore
    getDoc.mockResolvedValueOnce({
      exists: () => false,
    })

    const data = await resolveInviteToken('invalid-token')
    expect(data).toBeNull()
  })
})
