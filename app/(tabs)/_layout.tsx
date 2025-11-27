import { Tabs } from 'expo-router';
import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemedIcon } from '@/components/ui/themed-icon';
import { HapticTab } from '@/components/haptic-tab';
import { Palette } from '@/constants/theme';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Palette.neonTruth,
        tabBarInactiveTintColor: Palette.textSecondary,
        tabBarStyle: {
          backgroundColor: Palette.surface,
          borderTopWidth: 2,
          borderTopColor: Palette.surfaceAlt,
          height: 85,
          paddingVertical: 8,
          paddingBottom: Platform.OS === 'ios' ? 20 : 12,
          elevation: 10,
          shadowColor: Palette.neonTruth,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.15,
          shadowRadius: 8,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '700',
          letterSpacing: 0.5,
          marginTop: 4,
          color: Palette.textSecondary, // Ensure tab labels are visible
        },
        tabBarIconStyle: {
          marginTop: 2,
        },
        headerShown: false,
        tabBarButton: HapticTab,
      }}>
      <Tabs.Screen
        name="packs"
        options={{
          title: 'Packs',
          tabBarIcon: ({ color, size, focused }) => (
            <View style={styles.tabIconContainer}>
              <LinearGradient
                colors={focused ? [Palette.neonAi, Palette.neonAi + '80'] : ['transparent', 'transparent']}
                style={styles.tabIconGradient}
              >
                <ThemedIcon
                  name="cards-variant"
                  color={focused ? Palette.textPrimary : color}
                  size={focused ? size + 4 : size}
                />
              </LinearGradient>
              {focused && (
                <View style={[styles.tabGlow, { backgroundColor: Palette.neonAi + '40' }]} />
              )}
            </View>
          ),
        }}
      />
      <Tabs.Screen
        name="play"
        options={{
          title: '',
          tabBarIcon: ({ focused }) => (
            <View style={styles.centerButtonContainer}>
              <LinearGradient
                colors={[Palette.neonDare, Palette.neonTruth]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={[
                  styles.centerButton,
                  focused && styles.centerButtonFocused,
                ]}>
                <ThemedIcon
                  name="play-circle"
                  color={Palette.textPrimary}
                  size={36}
                />
              </LinearGradient>
              {focused && (
                <View style={styles.centerButtonGlow}>
                  <LinearGradient
                    colors={[Palette.neonDare + '40', 'transparent']}
                    style={styles.glowGradient}
                  />
                </View>
              )}
            </View>
          ),
          tabBarButton: HapticTab,
        }}
      />
      <Tabs.Screen
        name="index"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color, size, focused }) => (
            <ThemedIcon
              name="cog"
              color={focused ? Palette.neonTruth : color}
              size={focused ? size + 2 : size}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          href: null,
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabIconContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconGradient: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabGlow: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    zIndex: -1,
    opacity: 0.6,
  },
  centerButtonContainer: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -30,
  },
  centerButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 4,
    borderColor: Palette.surface,
    shadowColor: Palette.neonDare,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  centerButtonFocused: {
    borderWidth: 5,
    shadowOpacity: 0.6,
    shadowRadius: 16,
    transform: [{ scale: 1.05 }],
  },
  centerButtonGlow: {
    position: 'absolute',
    width: 90,
    height: 90,
    borderRadius: 45,
    zIndex: -1,
  },
  glowGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 45,
  },
});
