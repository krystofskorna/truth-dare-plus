import { useEffect, useMemo, useState } from 'react';
import { Audio } from 'expo-av';

import { useGameStore } from '@/store/game-store';

export function useSounds() {
  const { soundEnabled } = useGameStore();
  const [pop, setPop] = useState<Audio.Sound | null>(null);
  const [ding, setDing] = useState<Audio.Sound | null>(null);

  useEffect(() => {
    let isMounted = true;
    (async () => {
      const popSound = new Audio.Sound();
      const dareSound = new Audio.Sound();

      try {
        await popSound.loadAsync(require('@/assets/sounds/challenge-pop.wav'));
        await dareSound.loadAsync(require('@/assets/sounds/dare-ding.wav'));
        if (isMounted) {
          setPop(popSound);
          setDing(dareSound);
        }
      } catch (error) {
        console.warn('Failed to load sounds', error);
      }
    })();

    return () => {
      isMounted = false;
      pop?.unloadAsync();
      ding?.unloadAsync();
    };
  }, []);

  return useMemo(
    () => ({
      async playPop() {
        if (!soundEnabled || !pop) return;
        await pop.replayAsync();
      },
      async playDing() {
        if (!soundEnabled || !ding) return;
        await ding.replayAsync();
      },
    }),
    [ding, pop, soundEnabled]
  );
}


