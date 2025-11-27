import { createContext, useContext, useEffect, useMemo, useReducer } from 'react';

import { GameEngine } from '@/lib/game-engine';
import { Storage } from '@/store/storage';
import {
  CategoryPreset,
  Challenge,
  ChallengeType,
  CustomPack,
  ScoreSettings,
  StoredSettings,
} from '@/types/game';

interface GameStoreState {
  presets: CategoryPreset[];
  customPacks: CustomPack[];
  selectedCategoryId: string | null;
  currentChallenge: Challenge | null;
  challengeHistory: Challenge[];
  scoreSettings: ScoreSettings;
  soundEnabled: boolean;
  error: string | null;
  scores: Record<string, number>;
  currentPlayerIndex: number;
  round: number;
  showResults: boolean;
}

type GameStoreAction =
  | { type: 'SET_CUSTOM_PACKS'; payload: CustomPack[] }
  | { type: 'SELECT_CATEGORY'; payload: string | null }
  | { type: 'SET_CHALLENGE'; payload: Challenge | null }
  | { type: 'PUSH_HISTORY'; payload: Challenge }
  | { type: 'RESET_HISTORY' }
  | { type: 'SET_SCORE'; payload: ScoreSettings }
  | { type: 'SET_SOUND'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'ADVANCE_SCORE'; payload: { success: boolean } }
  | { type: 'RESET_SCORE_STATE' }
  | { type: 'SET_SHOW_RESULTS'; payload: boolean };

const DEFAULT_SCORE_SETTINGS: ScoreSettings = {
  enabled: false,
  totalRounds: 10,
  players: [],
};

const buildScoreState = (settings: ScoreSettings) => {
  if (!settings.enabled || settings.players.length === 0) {
    return {
      scores: {},
      currentPlayerIndex: 0,
      round: 0,
      showResults: false,
    } as const;
  }

  const baseScores = Object.fromEntries(settings.players.map((player) => [player.id, 0]));

  return {
    scores: baseScores,
    currentPlayerIndex: 0,
    round: 1,
    showResults: false,
  } as const;
};

const initialState: GameStoreState = {
  presets: GameEngine.presets(),
  customPacks: [],
  selectedCategoryId: null,
  currentChallenge: null,
  challengeHistory: [],
  scoreSettings: DEFAULT_SCORE_SETTINGS,
  soundEnabled: true,
  error: null,
  ...buildScoreState(DEFAULT_SCORE_SETTINGS),
};

function reducer(state: GameStoreState, action: GameStoreAction): GameStoreState {
  switch (action.type) {
    case 'SET_CUSTOM_PACKS':
      return { ...state, customPacks: action.payload };
    case 'SELECT_CATEGORY':
      return { ...state, selectedCategoryId: action.payload, currentChallenge: null };
    case 'SET_CHALLENGE':
      return { ...state, currentChallenge: action.payload };
    case 'PUSH_HISTORY':
      return { ...state, challengeHistory: [action.payload, ...state.challengeHistory].slice(0, 50) };
    case 'RESET_HISTORY':
      return { ...state, challengeHistory: [] };
    case 'SET_SCORE':
      return {
        ...state,
        scoreSettings: action.payload,
        ...buildScoreState(action.payload),
        currentChallenge: null,
      };
    case 'SET_SOUND':
      return { ...state, soundEnabled: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'ADVANCE_SCORE': {
      if (!state.scoreSettings.enabled || state.scoreSettings.players.length === 0) {
        return { ...state, currentChallenge: null };
      }
      const players = state.scoreSettings.players;
      const currentPlayer = players[state.currentPlayerIndex];
      const updatedScores = { ...state.scores };
      
      // Award point only if challenge was completed successfully
      if (action.payload.success && currentPlayer) {
        updatedScores[currentPlayer.id] = (updatedScores[currentPlayer.id] ?? 0) + 1;
      }

      const totalPlayers = players.length;
      if (totalPlayers === 0) {
        return { ...state, currentChallenge: null };
      }

      const nextIndex = (state.currentPlayerIndex + 1) % totalPlayers;
      const completedRound = nextIndex === 0 ? state.round + 1 : state.round;
      
      // Check if game is finished (last player of last round)
      const isLastTurn =
        state.round === state.scoreSettings.totalRounds && 
        state.currentPlayerIndex === totalPlayers - 1;

      if (isLastTurn) {
        return {
          ...state,
          scores: updatedScores,
          showResults: true,
          currentChallenge: null,
        };
      }

      return {
        ...state,
        scores: updatedScores,
        currentPlayerIndex: nextIndex,
        round: Math.min(completedRound, state.scoreSettings.totalRounds),
        currentChallenge: null,
      };
    }
    case 'RESET_SCORE_STATE':
      return {
        ...state,
        ...buildScoreState(state.scoreSettings),
        currentChallenge: null,
      };
    case 'SET_SHOW_RESULTS':
      return { ...state, showResults: action.payload };
    default:
      return state;
  }
}

interface GameContextValue extends GameStoreState {
  selectCategory: (id: string | null) => void;
  nextChallenge: (type: ChallengeType, options?: { aiTheme?: string }) => Promise<void>;
  addCustomPack: (pack: Omit<CustomPack, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>;
  updateCustomPack: (pack: CustomPack) => Promise<void>;
  removeCustomPack: (id: string) => Promise<void>;
  updateScoreSettings: (settings: ScoreSettings) => Promise<void>;
  toggleSound: (enabled: boolean) => Promise<void>;
  resetHistory: () => void;
  completeChallenge: (success: boolean) => void;
  restartScoreMode: () => void;
  dismissResults: () => void;
}

const GameContext = createContext<GameContextValue | null>(null);

export function GameStoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  useEffect(() => {
    (async () => {
      const [packs, settings] = await Promise.all([
        GameEngine.getCustomPacks(),
        Storage.loadSettings(),
      ]);
      if (packs) {
        dispatch({ type: 'SET_CUSTOM_PACKS', payload: packs });
      }
      if (settings) {
        dispatch({ type: 'SET_SCORE', payload: settings.score });
        dispatch({ type: 'SET_SOUND', payload: settings.soundEnabled });
      }
    })();
  }, []);

  const selectedPreset = useMemo(
    () => state.presets.find((p) => p.id === state.selectedCategoryId),
    [state.presets, state.selectedCategoryId]
  );

  const selectedCustomPack = useMemo(
    () => state.customPacks.find((p) => p.id === state.selectedCategoryId),
    [state.customPacks, state.selectedCategoryId]
  );

  const selectCategory = (id: string | null) => {
    dispatch({ type: 'SELECT_CATEGORY', payload: id });
    dispatch({ type: 'RESET_HISTORY' });
  };

  const nextChallenge = async (type: ChallengeType, options?: { aiTheme?: string }) => {
    dispatch({ type: 'SET_ERROR', payload: null });

    if (state.showResults) {
      dispatch({ type: 'SET_ERROR', payload: 'Game finished! Restart to play again.' });
      return;
    }

    const category = selectedPreset ?? selectedCustomPack;

    if (!category) {
      dispatch({ type: 'SET_ERROR', payload: 'Please select a category first.' });
      return;
    }

    // Check if category has challenges of requested type
    const availableChallenges = type === 'truth' ? category.truths : category.dares;
    if (availableChallenges.length === 0) {
      dispatch({ type: 'SET_ERROR', payload: `No ${type} challenges in this pack. Try a different category.` });
      return;
    }

    const challenge = await GameEngine.nextOfflineChallenge(category, type, state.challengeHistory);
    if (!challenge) {
      dispatch({ type: 'SET_ERROR', payload: 'Unable to generate challenge. Please try again.' });
      return;
    }
    dispatch({ type: 'SET_CHALLENGE', payload: challenge });
    dispatch({ type: 'PUSH_HISTORY', payload: challenge });
  };

  const persist = async (settings: Partial<StoredSettings>) => {
    const merged: StoredSettings = {
      score: { ...state.scoreSettings },
      soundEnabled: state.soundEnabled,
      vibrationEnabled: true,
      ...settings,
    };
    await Storage.saveSettings(merged);
  };

  const addCustomPack = async (
    pack: Omit<CustomPack, 'id' | 'createdAt' | 'updatedAt'>
  ) => {
    const created = await GameEngine.addCustomPack(pack);
    dispatch({ type: 'SET_CUSTOM_PACKS', payload: [...state.customPacks, created] });
  };

  const updateCustomPack = async (pack: CustomPack) => {
    await GameEngine.updateCustomPack(pack);
    dispatch({ type: 'SET_CUSTOM_PACKS', payload: state.customPacks.map((p) => (p.id === pack.id ? pack : p)) });
  };

  const removeCustomPack = async (id: string) => {
    await GameEngine.deleteCustomPack(id);
    dispatch({ type: 'SET_CUSTOM_PACKS', payload: state.customPacks.filter((p) => p.id !== id) });
    if (state.selectedCategoryId === id) {
      selectCategory(null);
    }
  };

  const updateScoreSettings = async (settings: ScoreSettings) => {
    dispatch({ type: 'SET_SCORE', payload: settings });
    await persist({ score: settings });
  };

  const toggleSound = async (enabled: boolean) => {
    dispatch({ type: 'SET_SOUND', payload: enabled });
    await persist({ soundEnabled: enabled });
  };

  const resetHistory = () => dispatch({ type: 'RESET_HISTORY' });

  const completeChallenge = (success: boolean) => {
    dispatch({ type: 'ADVANCE_SCORE', payload: { success } });
  };

  const restartScoreMode = () => {
    dispatch({ type: 'RESET_SCORE_STATE' });
  };

  const dismissResults = () => {
    dispatch({ type: 'SET_SHOW_RESULTS', payload: false });
  };

  const value = useMemo<GameContextValue>(
    () => ({
      ...state,
      selectCategory,
      nextChallenge,
      addCustomPack,
      updateCustomPack,
      removeCustomPack,
      updateScoreSettings,
      toggleSound,
      resetHistory,
      completeChallenge,
      restartScoreMode,
      dismissResults,
    }),
    [state]
  );

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGameStore() {
  const ctx = useContext(GameContext);
  if (!ctx) {
    throw new Error('useGameStore must be used within GameStoreProvider');
  }
  return ctx;
}

