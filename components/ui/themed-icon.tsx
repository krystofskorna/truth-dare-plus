import { useMemo } from 'react';
import type { ComponentProps } from 'react';

import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

import { useColorScheme } from '@/hooks/use-color-scheme';
import { Palette } from '@/constants/theme';

type IconProps = ComponentProps<typeof MaterialCommunityIcons>;

export function ThemedIcon({ color, ...rest }: IconProps) {
  const colorScheme = useColorScheme();

  const fallbackColor = useMemo(
    // Force white for visibility on dark background
    () => Palette.textPrimary,
    [colorScheme]
  );

  return <MaterialCommunityIcons color={color ?? fallbackColor} {...rest} />;
}


