export enum CharacterClass {
  Wizard = 'Wizard',
  Barbarian = 'Barbarian',
  Monk = 'Monk',
  Bard = 'Bard',
  Paladin = 'Paladin',
  Rogue = 'Rogue',
}

export enum CharacterRace {
  Ancient = 'Ancient',
  Merchant = 'Merchant',
  Nomad = 'Nomad',
}

export enum PartyComposition {
  Standard = 'The Standard',
  Rivalry = 'The Rivalry',
  DualAvoider = 'The Dual Avoider',
}

export interface Character {
  uid: string;
  displayName: string;
  class: CharacterClass;
  race: CharacterRace;
  experience: number;
  level: number;
  inventory: Card[];
  partyId?: string;
}

export type SpendingCategory =
  | 'dining'
  | 'groceries'
  | 'travel'
  | 'gas'
  | 'streaming'
  | 'online_shopping'
  | 'other';

export interface Card {
  id: string;
  name: string;
  issuer: string;
  lastFour?: string;
  rewardRates?: Partial<Record<SpendingCategory, number>>; // multiplier per category (e.g., 4 = 4x)
  baseRate?: number; // default multiplier for unlisted categories
}

export interface LoadoutEntry {
  category: SpendingCategory;
  cardId: string;
  cardName: string;
  rate: number;
  goalName?: string;
}

export interface Party {
  id: string;
  name: string;
  composition: PartyComposition;
  members: string[]; // Array of character UIDs
  lootGoals: LootGoal[];
}

export interface LootGoal {
  id: string;
  name: string;
  targetMana: number;
  currentMana: number;
}
