export type CardType = 'ATTACK' | 'DEFENSE' | 'SPECIAL';
export type Rarity = 'COMMON' | 'RARE' | 'EPIC' | 'LEGENDARY';
export type EffectType =
  | 'BLOCK'
  | 'REFLECT'
  | 'NULLIFY'
  | 'HEAL'
  | 'CURSE'
  | 'STEAL_DEFENSE'
  | 'DRAW'
  | 'KARMA_FORCE'
  | 'DAMAGE_ALL';

export interface CardData {
  id: number;
  name: string;
  nameKo: string;
  type: CardType;
  attack?: number;
  defense?: number;
  effect?: string;
  effectType?: EffectType;
  effectValue?: number;
  rarity: Rarity;
  season: number;
  imageUrl?: string;
}

export interface PlayerState {
  userId: number;
  username: string;
  hp: number;
  handSize: number;
  fieldCards: CardData[];
  isEliminated: boolean;
  isKarmaTarget: boolean;
}

export interface GameState {
  gameId: string;
  status: 'waiting' | 'in_progress' | 'finished';
  players: PlayerState[];
  currentTurnUserId: number;
  turnNumber: number;
  karmaTargetUserId: number | null;
  winner: { userId: number; username: string } | null;
}

export interface CardPlayPayload {
  gameId: string;
  cardId: number;
  targetUserId?: number;
}

export interface CardEffectResult {
  type: string;
  sourceUserId: number;
  targetUserId?: number;
  cardPlayed: CardData;
  damageDealt?: number;
  damageBlocked?: number;
  damageReflected?: number;
  hpHealed?: number;
  description: string;
}

export interface MatchFoundPayload {
  gameId: string;
  players: { userId: number; username: string }[];
}

export interface GameOverPayload {
  winner: { userId: number; username: string };
  finalStandings: { userId: number; username: string; placement: number; hp: number }[];
}
