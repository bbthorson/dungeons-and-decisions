import { doc, setDoc, getDoc, updateDoc, collection, serverTimestamp, addDoc, FieldValue, arrayUnion, query, where, getDocs } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { v4 as uuidv4 } from 'uuid';
import { Party, LootGoal } from '@/types';

export interface Invite {
  inviterUid: string;
  createdAt: FieldValue;
  status: 'pending' | 'accepted' | 'declined';
  acceptedBy?: string;
  partyId?: string;
}

/**
 * Generates a unique invite token for a user and saves it to Firestore.
 */
export const generateInviteToken = async (inviterUid: string): Promise<string> => {
  const token = uuidv4();
  const inviteRef = doc(db, 'invites', token);

  await setDoc(inviteRef, {
    inviterUid,
    createdAt: serverTimestamp(),
    status: 'pending'
  });

  return token;
};

/**
 * Resolves an invite token from Firestore.
 */
export const resolveInviteToken = async (token: string): Promise<Invite | null> => {
  const inviteRef = doc(db, 'invites', token);
  const inviteSnap = await getDoc(inviteRef);

  if (inviteSnap.exists()) {
    return inviteSnap.data() as Invite;
  }

  return null;
};

/**
 * Accepts an invite — marks it accepted and returns the inviter's UID.
 */
export const acceptInvite = async (token: string, accepterUid: string): Promise<string> => {
  const inviteRef = doc(db, 'invites', token);
  const inviteSnap = await getDoc(inviteRef);

  if (!inviteSnap.exists()) {
    throw new Error('Invite not found');
  }

  const invite = inviteSnap.data() as Invite;
  if (invite.status !== 'pending') {
    throw new Error('Invite already used');
  }

  await updateDoc(inviteRef, {
    status: 'accepted',
    acceptedBy: accepterUid,
  });

  return invite.inviterUid;
};

/**
 * Creates a new party in Firestore.
 */
export const createParty = async (partyData: Omit<Party, 'id'>): Promise<string> => {
  const partyRef = collection(db, 'parties');
  const docRef = await addDoc(partyRef, {
    ...partyData,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

/**
 * Adds a member to an existing party.
 */
export const addMemberToParty = async (partyId: string, memberUid: string): Promise<void> => {
  const partyRef = doc(db, 'parties', partyId);
  await updateDoc(partyRef, {
    members: arrayUnion(memberUid),
    updatedAt: serverTimestamp(),
  });
};

/**
 * Retrieves a party from Firestore by ID.
 */
export const getParty = async (partyId: string): Promise<Party | null> => {
  const partyRef = doc(db, 'parties', partyId);
  const partySnap = await getDoc(partyRef);

  if (partySnap.exists()) {
    return { id: partySnap.id, ...partySnap.data() } as Party;
  }

  return null;
};

/**
 * Finds a party that a user is a member of.
 */
export const findPartyByMember = async (uid: string): Promise<Party | null> => {
  const q = query(collection(db, 'parties'), where('members', 'array-contains', uid));
  const snap = await getDocs(q);
  if (snap.empty) return null;
  const docSnap = snap.docs[0];
  return { id: docSnap.id, ...docSnap.data() } as Party;
};

/**
 * Updates the loot goals on a party.
 */
export const updateLootGoals = async (partyId: string, lootGoals: LootGoal[]): Promise<void> => {
  const partyRef = doc(db, 'parties', partyId);
  await updateDoc(partyRef, {
    lootGoals,
    updatedAt: serverTimestamp(),
  });
};
