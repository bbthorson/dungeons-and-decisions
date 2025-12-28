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
}

export interface Card {
  id: string;
  name: string;
  issuer: string;
  lastFour?: string;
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
