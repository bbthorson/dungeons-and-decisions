import { describe, expect, it } from 'vitest'
import { buildFeed, dayOf } from './feed'

const sam = {
  did: 'did:sam',
  joinedAt: '2026-12-01T10:00:00Z',
  cards: [{ rkey: 'a', name: 'Gold', createdAt: '2026-12-03T10:00:00Z' }],
  result: { spending: 'hard', planning: 'ahead', cards: 'simple' },
  resultAt: '2026-12-02T10:00:00Z',
  goals: [{ rkey: 'g', name: 'Lisbon', target: 300_000, createdAt: '2026-12-04T10:00:00Z' }],
  contributions: [],
  notes: [],
} as const
// The same moment as Sam's card, an hour later, written in another time zone.
const robin = {
  did: 'did:robin',
  joinedAt: '2026-12-03T06:00:00-05:00',
  cards: [],
  result: null,
  resultAt: null,
  goals: [],
  contributions: [
    { rkey: 'p', goalOwner: 'did:sam', goalKey: 'g', amount: 6000, createdAt: '2026-12-05T10:00:00Z' },
    { rkey: 'q', goalOwner: 'did:sam', goalKey: 'gone', amount: 100, createdAt: '2026-12-05T10:00:00Z' },
  ],
  notes: [{ rkey: 'n', text: 'Found flights!', createdAt: '2026-12-06T10:00:00Z' }],
}

describe('buildFeed', () => {
  it('puts what both did in one list, newest first', () => {
    const feed = buildFeed([sam, robin], { owner: 'did:sam', showClasses: true })
    expect(feed.map(({ who, did }) => [who.did, did])).toEqual([
      ['did:robin', 'left a note'],
      ['did:robin', 'put $60 toward Lisbon'],
      ['did:sam', 'started saving for Lisbon: $3,000'],
      ['did:robin', 'joined the table'],
      ['did:sam', 'added a card: Gold'],
      ['did:sam', 'took the quiz and sat down as a Paladin'],
      ['did:sam', 'started the table'],
    ])
    expect(feed[0]?.note).toEqual({ rkey: 'n', text: 'Found flights!' })
    expect(new Set(feed.map(({ key }) => key)).size).toBe(feed.length)
  })

  it("doesn't give away a character before it should", () => {
    const feed = buildFeed([sam], { owner: 'did:sam', showClasses: false })
    expect(feed.map(({ did }) => did).join()).not.toContain('Paladin')
  })
})

describe('dayOf', () => {
  const now = new Date(2026, 11, 24, 0, 30)
  const at = (...date: [number, number, number, number]) => dayOf(new Date(...date).toISOString(), now)

  it('goes by calendar days, not hours', () => {
    expect(at(2026, 11, 24, 0)).toBe('Today')
    expect(at(2026, 11, 23, 23)).toBe('Yesterday')
    expect(at(2026, 11, 18, 1)).toBe('Friday')
    expect(at(2026, 11, 17, 23)).toBe('December 17')
    expect(at(2025, 11, 24, 12)).toBe('December 24, 2025')
  })

  it("doesn't call the future today", () => {
    expect(at(2026, 11, 26, 12)).toBe('December 26')
  })
})
