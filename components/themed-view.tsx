import { View, type ViewProps } from 'react-native';

import { useThemeColor } from '@/hooks/use-theme-color';

export type ThemedViewProps = ViewProps & {
  lightColor?: string;
  darkColor?: string;
};

export function ThemedView({ style, lightColor, darkColor, ...otherProps }: ThemedViewProps) {
  // Force dark background for consistency
  const backgroundColor = useThemeColor({ light: '#05060A', dark: darkColor || '#05060A' }, 'background');

  return <View style={[{ backgroundColor }, style]} {...otherProps} />;
}
