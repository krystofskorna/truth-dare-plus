/**
 * Below are the colors that are used in the app. The colors are defined in the light and dark mode.
 * There are many other ways to style your app. For example, [Nativewind](https://www.nativewind.dev/), [Tamagui](https://tamagui.dev/), [unistyles](https://reactnativeunistyles.vercel.app), etc.
 */

import { Platform } from 'react-native';

const tintColorLight = '#0a7ea4';
const tintColorDark = '#fff';

export const Palette = {
  background: '#05060A',
  surface: '#101321',
  surfaceAlt: '#191D33',
  textPrimary: '#FFFFFF', // Pure white for maximum contrast
  textSecondary: '#B5C4FF', // Kept the same for secondary text
  textMuted: '#8892A8', // Added muted text color
  neonTruth: '#00C2FF',
  neonDare: '#FF2D70',
  neonAi: '#B388FF',
  accentGreen: '#00E396',
  accentYellow: '#FFB400',
  accentOrange: '#FF7A59',
};

export const Colors = {
  light: {
    text: '#11181C',
    background: '#fff',
    tint: tintColorLight,
    icon: '#687076',
    tabIconDefault: '#687076',
    tabIconSelected: tintColorLight,
  },
  dark: {
    text: Palette.textPrimary, // Pure white for maximum contrast
    background: Palette.background,
    tint: Palette.neonTruth,
    icon: Palette.textPrimary, // White icons for dark mode
    tabIconDefault: Palette.textSecondary,
    tabIconSelected: Palette.neonTruth,
  },
};

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', 'Hiragino Maru Gothic ProN', Meiryo, 'MS PGothic', sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', 'Courier New', monospace",
  },
});
