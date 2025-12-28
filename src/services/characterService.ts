import { doc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Character } from '@/types';

/**
 * Saves character data to Firestore.
 * @param character The character object to persist.
 */
export const saveCharacter = async (character: Character): Promise<void> => {
  const characterRef = doc(db, 'characters', character.uid);
  await setDoc(characterRef, character);
};
