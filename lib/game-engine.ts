import * as Crypto from 'expo-crypto';

import { CATEGORY_PRESETS } from '@/data/category-presets';
import { Storage } from '@/store/storage';
import {
  CategoryPreset,
  Challenge,
  ChallengeType,
  CustomPack,
  ScoreSettings,
} from '@/types/game';

export interface GameState {
  selectedCategory: CategoryPreset | CustomPack | null;
  challengeHistory: Challenge[];
  currentChallenge: Challenge | null;
  scoreSettings: ScoreSettings;
  round: number;
}

export interface NextChallengeOptions {
  type: ChallengeType;
  allowPremium: boolean;
  allowCustom: boolean;
}

export const GameEngine = {
  presets(): CategoryPreset[] {
    return CATEGORY_PRESETS;
  },

  async getCustomPacks(): Promise<CustomPack[]> {
    return Storage.loadCustomPacks();
  },

  async addCustomPack(data: Omit<CustomPack, 'id' | 'createdAt' | 'updatedAt'>): Promise<CustomPack> {
    const packs = await Storage.loadCustomPacks();
    const now = new Date().toISOString();
    const pack: CustomPack = {
      ...data,
      id: Crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    await Storage.saveCustomPacks([...packs, pack]);
    return pack;
  },

  async updateCustomPack(pack: CustomPack): Promise<void> {
    const packs = await Storage.loadCustomPacks();
    const updated = packs.map((p) => (p.id === pack.id ? { ...pack, updatedAt: new Date().toISOString() } : p));
    await Storage.saveCustomPacks(updated);
  },

  async deleteCustomPack(id: string): Promise<void> {
    const packs = await Storage.loadCustomPacks();
    await Storage.saveCustomPacks(packs.filter((p) => p.id !== id));
  },

  buildChallenge(
    type: ChallengeType,
    text: string,
    categoryId: string,
    tier: CategoryPreset['tier'] | 'custom'
  ): Challenge {
    return {
      id: Crypto.randomUUID(),
      type,
      text,
      categoryId,
      tier,
      createdAt: new Date().toISOString(),
    };
  },

  getChallengesForCategory(
    category: CategoryPreset | CustomPack,
    type: ChallengeType
  ): Challenge[] {
    const tier = 'truths' in category ? (category as CategoryPreset).tier : 'custom';
    const items = type === 'truth' ? category.truths : category.dares;
    return items.map((text) =>
      GameEngine.buildChallenge(type, text, category.id, tier)
    );
  },

  randomChallenge(challenges: Challenge[]): Challenge | null {
    if (challenges.length === 0) return null;
    const index = Math.floor(Math.random() * challenges.length);
    return challenges[index];
  },

  async nextOfflineChallenge(
    category: CategoryPreset | CustomPack,
    type: ChallengeType,
    history: Challenge[]
  ): Promise<Challenge | null> {
    const candidates = GameEngine.getChallengesForCategory(category, type).filter(
      (challenge) => !history.some((entry) => entry.text === challenge.text && entry.type === challenge.type)
    );

    if (candidates.length === 0) {
      // Reset history for this category + type
      return GameEngine.randomChallenge(GameEngine.getChallengesForCategory(category, type));
    }

    return GameEngine.randomChallenge(candidates);
  },

};

