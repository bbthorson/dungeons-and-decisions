import { describe, it, expect, vi, beforeEach } from 'vitest'
import { generateInviteToken, resolveInviteToken, createParty, getParty } from './partyService'
import { setDoc, getDoc, addDoc, collection } from 'firebase/firestore'
import { PartyComposition } from '@/types'

vi.mock('firebase/firestore', () => ({
  getFirestore: vi.fn(),
  doc: vi.fn(() => ({})),
  setDoc: vi.fn(() => Promise.resolve()),
  getDoc: vi.fn(),
  serverTimestamp: vi.fn(() => 'mock-timestamp'),
  addDoc: vi.fn(() => Promise.resolve({ id: 'new-id' })),
  collection: vi.fn(),
}))

vi.mock('../lib/firebase', () => ({
  db: {},
}))

describe('partyService', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  describe('Invitations', () => {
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

      // @ts-expect-error - mocking getDoc
      getDoc.mockResolvedValueOnce({
        exists: () => true,
        data: () => mockTokenData,
      })

      const data = await resolveInviteToken('valid-token')
      expect(data).toEqual(mockTokenData)
    })

    it('should return null for an invalid token', async () => {
      // @ts-expect-error - mocking getDoc
      getDoc.mockResolvedValueOnce({
        exists: () => false,
      })

      const data = await resolveInviteToken('invalid-token')
      expect(data).toBeNull()
    })
  })

  describe('Party Management', () => {
    it('should create a new party', async () => {
      const partyData = {
        name: 'Test Guild',
        composition: PartyComposition.Standard,
        members: ['user1', 'user2'],
        lootGoals: [],
      }

      const partyId = await createParty(partyData)

      expect(partyId).toBe('new-id')
      expect(collection).toHaveBeenCalled()
      expect(addDoc).toHaveBeenCalled()
    })

    it('should retrieve a party by id', async () => {
      const mockParty = {
        name: 'Test Guild',
      }

      // @ts-expect-error - mocking getDoc
      getDoc.mockResolvedValueOnce({
        exists: () => true,
        data: () => mockParty,
        id: 'party123',
      })

      const party = await getParty('party123')
      expect(party).toEqual({ ...mockParty, id: 'party123' })
    })

    it('should return null if party does not exist', async () => {
      // @ts-expect-error - mocking getDoc
      getDoc.mockResolvedValueOnce({
        exists: () => false,
      })

      const party = await getParty('non-existent')
      expect(party).toBeNull()
    })
  })
})