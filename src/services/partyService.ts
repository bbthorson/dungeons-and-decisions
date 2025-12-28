import { doc, setDoc, getDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { v4 as uuidv4 } from 'uuid';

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
export const resolveInviteToken = async (token: string): Promise<any | null> => {
  const inviteRef = doc(db, 'invites', token);
  const inviteSnap = await getDoc(inviteRef);
  
  if (inviteSnap.exists()) {
    return inviteSnap.data();
  }
  
  return null;
};
