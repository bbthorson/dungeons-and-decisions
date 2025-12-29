import { doc, setDoc, getDoc, collection, serverTimestamp, addDoc, FieldValue } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { v4 as uuidv4 } from 'uuid';
import { Party } from '@/types';

export interface Invite {
  inviterUid: string;
  createdAt: FieldValue;
  status: 'pending' | 'accepted' | 'declined';
  acceptedBy?: string;
  partyId?: string;
}

/**
 * Generates a unique invite token for a user and saves it to Firestore.
 * @param inviterUid The UID of the user sending the invitation.
 * @returns The unique invite token.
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
 * @param token The invite token to resolve.
 * @returns The invite data or null if not found.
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
 * Creates a new party in Firestore.
 * @param partyData The party data to create.
 * @returns The created party ID.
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
 * Retrieves a party from Firestore by ID.
 * @param partyId The ID of the party to retrieve.
 * @returns The party data or null if not found.
 */
export const getParty = async (partyId: string): Promise<Party | null> => {
  const partyRef = doc(db, 'parties', partyId);
  const partySnap = await getDoc(partyRef);

  if (partySnap.exists()) {
    return { id: partySnap.id, ...partySnap.data() } as Party;
  }

  return null;
};

