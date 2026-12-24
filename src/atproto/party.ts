import { currentDatetimeString } from '@atproto/lex'
import {
  type MemberspacePolicyManager as MemberManager,
  MemberspacePolicyManager,
  type SpaceClient,
  SpaceManager,
  listSpaces,
  memberspace,
} from '@atproto/lex-space'
import type { DidString, SpaceRefString } from '@atproto/syntax'
import { METHOD_VERSION, type Result } from '../domain/model'
import { card, character, contribution, goal, member, note, party } from '../lexicons'
import { type User, resolveAccount, spaces } from './auth'
import { partyOwner } from './invite'

/*
 * A party is one private space, owned by whoever created it. Each partner writes
 * only to their own account; reading the party means reading both accounts.
 */

export type PartyClient = SpaceClient<typeof party.main>
export type NewCard = Omit<card.Main, '$type' | 'createdAt'>
export type PartyCard = Saved<card.Main>
export type NewGoal = Omit<goal.Main, '$type' | 'createdAt'>
export type NewContribution = Omit<contribution.Main, '$type' | 'createdAt'>
type Saved<T> = T & { rkey: string }
export type Partner = {
  did: DidString
  handle: string | null
  /** Null until they've joined by naming themselves. */
  displayName: string | null
  joinedAt: string | null
  cards: PartyCard[]
  /** Null until they've taken the quiz. */
  result: Result | null
  resultAt: string | null
  goals: Saved<goal.Main>[]
  contributions: Saved<contribution.Main>[]
  notes: Saved<note.Main>[]
  /** Set when their account couldn't be read; the rest of the party still loads. */
  error: unknown
}

/** Parties this person owns or has joined. */
export async function findParties(user: User): Promise<SpaceRefString[]> {
  const found: SpaceRefString[] = []
  let cursor: string | undefined
  do {
    const page = await user.client.call(listSpaces, { spaceType: party.$spaceType, cursor })
    found.push(...page.spaces.map(({ space }) => space))
    cursor = page.cursor
  } while (cursor)
  return found
}

export async function createParty(user: User): Promise<SpaceRefString> {
  const space = await spaces.createSpace(user.client.agent, party, {
    policy: memberspace.policy.$build({}),
  })
  return space.uri
}

/** Keep one per party on screen: each holds its own short-lived read credential. */
export function openParty(user: User, space: SpaceRefString): PartyClient {
  return spaces.openSpace(party, space, { agent: user.client.agent })
}

export async function readParty(space: PartyClient): Promise<Partner[]> {
  const dids = new Set<DidString>([space.did])
  for await (const writer of space.writers()) {
    if (writer.$type === 'com.atproto.space.defs#repoWrite') dids.add(writer.repo)
    else if (writer.repo !== space.did) dids.delete(writer.repo)
  }
  return Promise.all([...dids].map((did) => readPartner(space, did)))
}

async function readPartner(space: PartyClient, did: DidString): Promise<Partner> {
  const partner: Partner = {
    did,
    handle: null,
    displayName: null,
    joinedAt: null,
    cards: [],
    result: null,
    resultAt: null,
    goals: [],
    contributions: [],
    notes: [],
    error: null,
  }
  const identity = resolveAccount(did).catch(() => null)
  // Our own records come from our own account. Naming ourselves as `repo` would
  // need a repo that doesn't exist until our first write.
  const options = did === space.did ? {} : { repo: did }
  // Each kind on its own, so they load side by side.
  const readers = [
    async () => {
      for await (const record of space.listAll(member.$nsid, options)) {
        if (!record.valid) continue
        partner.displayName = record.value.displayName
        partner.joinedAt = record.value.createdAt
      }
    },
    async () => {
      for await (const record of space.listAll(character.$nsid, options)) {
        if (!record.valid) continue
        const { spending, planning, cards, createdAt } = record.value
        partner.result = { spending, planning, cards }
        partner.resultAt = createdAt
      }
    },
    async () => {
      for await (const record of space.listAll(card.$nsid, options)) {
        if (record.valid) partner.cards.push({ ...record.value, rkey: record.rkey })
      }
    },
    async () => {
      for await (const record of space.listAll(goal.$nsid, options)) {
        if (record.valid) partner.goals.push({ ...record.value, rkey: record.rkey })
      }
    },
    async () => {
      for await (const record of space.listAll(contribution.$nsid, options)) {
        if (record.valid) partner.contributions.push({ ...record.value, rkey: record.rkey })
      }
    },
    async () => {
      for await (const record of space.listAll(note.$nsid, options)) {
        if (record.valid) partner.notes.push({ ...record.value, rkey: record.rkey })
      }
    },
  ]
  try {
    await Promise.all(readers.map((read) => read()))
  } catch (error) {
    partner.error = error
  }
  partner.handle = (await identity)?.handle ?? null
  return partner
}

export async function setDisplayName(space: PartyClient, displayName: string): Promise<void> {
  await space.put(member.$build({ displayName, createdAt: currentDatetimeString() }))
}

/** Replaces any earlier result. */
export async function saveResult(space: PartyClient, { spending, planning, cards }: Result): Promise<void> {
  await space.put(
    character.$build({ spending, planning, cards, methodVersion: METHOD_VERSION, createdAt: currentDatetimeString() }),
  )
}

export async function addCard(space: PartyClient, input: NewCard): Promise<void> {
  await space.create(card.$build({ ...input, createdAt: currentDatetimeString() }))
}

export async function removeCard(space: PartyClient, rkey: string): Promise<void> {
  await space.delete(card.$nsid, { rkey })
}

export async function addGoal(space: PartyClient, input: NewGoal): Promise<void> {
  await space.create(goal.$build({ ...input, createdAt: currentDatetimeString() }))
}

/** Takes your own contributions with it. Your partner's stay in their account, but no longer count toward anything. */
export async function removeGoal(space: PartyClient, rkey: string, contributions: string[]): Promise<void> {
  await space.applyWrites((op) => [
    op.delete(goal.$nsid, { rkey }),
    ...contributions.map((each) => op.delete(contribution.$nsid, { rkey: each })),
  ])
}

export async function addContribution(space: PartyClient, input: NewContribution): Promise<void> {
  await space.create(contribution.$build({ ...input, createdAt: currentDatetimeString() }))
}

export async function removeContribution(space: PartyClient, rkey: string): Promise<void> {
  await space.delete(contribution.$nsid, { rkey })
}

export async function addNote(space: PartyClient, text: string): Promise<void> {
  await space.create(note.$build({ text, createdAt: currentDatetimeString() }))
}

export async function removeNote(space: PartyClient, rkey: string): Promise<void> {
  await space.delete(note.$nsid, { rkey })
}

/** Accounts the owner has let in. Only the owner can ask. */
export async function listInvited(user: User, space: SpaceRefString): Promise<DidString[]> {
  const dids: DidString[] = []
  for await (const { did } of (await openMembers(user, space)).members()) dids.push(did)
  return dids
}

export async function invitePartner(user: User, space: SpaceRefString, handle: string): Promise<void> {
  const { did } = await resolveAccount(handle)
  if (did === user.did) throw new Error("That's your own handle. Enter your partner's.")
  const members = await openMembers(user, space)
  for await (const existing of members.members()) {
    if (existing.did !== did) throw new Error('A table seats two. Remove the other invite first.')
  }
  await members.putMembers([{ did, read: true, write: true }])
}

/** Their records stay in their own account, but stop being part of the party. */
export async function removePartner(user: User, space: SpaceRefString, did: DidString): Promise<void> {
  await (await openMembers(user, space)).removeMembers([did])
}

async function openMembers(user: User, space: SpaceRefString): Promise<MemberManager> {
  if (partyOwner(space) !== user.did) throw new Error('Only the person who started the table can do that.')
  return SpaceManager.open(user.client.agent, space, { policies: [MemberspacePolicyManager] })
}
