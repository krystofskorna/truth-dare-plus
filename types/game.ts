export type CategoryTier = 'free' | 'custom';

export type ChallengeType = 'truth' | 'dare';

export interface Challenge {
  id: string;
  type: ChallengeType;
  text: string;
  categoryId: string;
  tier: CategoryTier;
  createdAt?: string;
  createdBy?: string;
}

export interface CategoryPreset {
  id: string;
  name: string;
  description: string;
  tier: CategoryTier;
  color: string;
  accent?: string;
  truths: string[];
  dares: string[];
}

export interface CustomPack {
  id: string;
  name: string;
  truths: string[];
  dares: string[];
  color?: string;
  createdAt: string;
  updatedAt: string;
}

export interface PlayerConfig {
  id: string;
  name: string;
}

export interface ScoreSettings {
  enabled: boolean;
  totalRounds: number;
  players: PlayerConfig[];
}

export interface StoredSettings {
  score: ScoreSettings;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
}


