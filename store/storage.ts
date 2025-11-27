import AsyncStorage from '@react-native-async-storage/async-storage';

import { CustomPack, StoredSettings } from '@/types/game';

const CUSTOM_PACKS_KEY = 'tod/custom-packs';
const SETTINGS_KEY = 'tod/settings';

export const Storage = {
  async loadCustomPacks(): Promise<CustomPack[]> {
    try {
      const value = await AsyncStorage.getItem(CUSTOM_PACKS_KEY);
      if (!value) return [];
      return JSON.parse(value) as CustomPack[];
    } catch (error) {
      console.warn('Failed to load custom packs', error);
      return [];
    }
  },

  async saveCustomPacks(packs: CustomPack[]): Promise<void> {
    try {
      await AsyncStorage.setItem(CUSTOM_PACKS_KEY, JSON.stringify(packs));
    } catch (error) {
      console.warn('Failed to save custom packs', error);
    }
  },

  async loadSettings(): Promise<StoredSettings | null> {
    try {
      const value = await AsyncStorage.getItem(SETTINGS_KEY);
      if (!value) return null;
      return JSON.parse(value) as StoredSettings;
    } catch (error) {
      console.warn('Failed to load settings', error);
      return null;
    }
  },

  async saveSettings(settings: StoredSettings): Promise<void> {
    try {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    } catch (error) {
      console.warn('Failed to save settings', error);
    }
  },
};


