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
  rewardRates?: Partial<Record<SpendingCategory, number>>;
  baseRate?: number;
}

export interface LoadoutEntry {
  category: SpendingCategory;
  cardId: string;
  cardName: string;
  ownerName: string;
  rate: number;
  goalName?: string;
}

export interface Party {
  id: string;
  name: string;
  composition: PartyComposition;
  members: string[];
  lootGoals: LootGoal[];
}

export interface LootGoal {
  id: string;
  name: string;
  targetMana: number;
  currentMana: number;
  proposedBy: string; // displayName of who added it
}

// Dice roll types for future use
export type DieType = 'd4' | 'd6' | 'd8' | 'd10' | 'd12' | 'd20';

export interface DiceRoll {
  die: DieType;
  result: number;
  label?: string; // e.g., "Who picks the restaurant?"
  options?: string[]; // mapped outcomes, e.g., ["Partner A picks", "Partner B picks"]
}

export interface DiceChallenge {
  id: string;
  question: string;
  die: DieType;
  options: string[];
  result?: DiceRoll;
  createdBy: string;
  createdAt: number;
}
