import { useMemo, useState } from 'react';
import { Alert, SafeAreaView, ScrollView, StyleSheet, Switch, TextInput, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { NeonButton } from '@/components/ui/neon-button';
import { ThemedIcon } from '@/components/ui/themed-icon';
import { Palette } from '@/constants/theme';
import { useGameStore } from '@/store/game-store';

export default function SettingsScreen() {
  const {
    scoreSettings,
    updateScoreSettings,
    toggleSound,
    soundEnabled,
    restartScoreMode,
  } = useGameStore();

  const [rounds, setRounds] = useState(String(scoreSettings.totalRounds));
  const [playerName, setPlayerName] = useState('');

  const playersPreview = useMemo(() => scoreSettings.players, [scoreSettings.players]);

  const handleToggleScore = (enabled: boolean) => {
    updateScoreSettings({ ...scoreSettings, enabled });
  };

  const handleAddPlayer = () => {
    const trimmedName = playerName.trim();
    if (!trimmedName) {
      Alert.alert('Name Required', 'Please enter a player name.');
      return;
    }
    
    // Check for duplicate names (case-insensitive)
    const nameExists = scoreSettings.players.some(
      (p) => p.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (nameExists) {
      Alert.alert('Duplicate Name', 'A player with this name already exists.');
      return;
    }

    // Limit player name length
    if (trimmedName.length > 20) {
      Alert.alert('Name Too Long', 'Player names must be 20 characters or less.');
      return;
    }

    // Limit total players
    if (scoreSettings.players.length >= 10) {
      Alert.alert('Too Many Players', 'Maximum 10 players allowed.');
      return;
    }

    updateScoreSettings({
      ...scoreSettings,
      players: [...scoreSettings.players, { id: `${Date.now()}`, name: trimmedName }],
    });
    setPlayerName('');
  };

  const handleRemovePlayer = (id: string) => {
    const player = scoreSettings.players.find((p) => p.id === id);
    Alert.alert(
      'Remove Player',
      `Remove ${player?.name || 'this player'}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => {
            updateScoreSettings({
              ...scoreSettings,
              players: scoreSettings.players.filter((p) => p.id !== id),
            });
          },
        },
      ]
    );
  };

  const handleRoundsChange = (value: string) => {
    // Only allow digits
    const digitsOnly = value.replace(/[^0-9]/g, '');
    setRounds(digitsOnly);
    
    const numeric = Number(digitsOnly);
    if (!Number.isNaN(numeric) && numeric > 0 && numeric <= 100) {
      updateScoreSettings({ ...scoreSettings, totalRounds: numeric });
    } else if (numeric > 100) {
      setRounds('100');
      updateScoreSettings({ ...scoreSettings, totalRounds: 100 });
      Alert.alert('Maximum Rounds', 'Maximum of 100 rounds allowed.');
    }
  };

  const handleRateApp = () => {
    Alert.alert('Rate App', 'Thank you for your support! Rating feature coming soon.');
  };

  const handleShareApp = () => {
    Alert.alert('Share', 'Share this app with your friends!');
  };

  const handlePrivacy = () => {
    Alert.alert(
      'Privacy Policy',
      'Your privacy is important to us. This app stores data locally on your device only. No data is collected or shared with third parties.'
    );
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ThemedView style={styles.container}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <ThemedIcon name="cog" size={48} color={Palette.neonTruth} />
            <ThemedText type="title" style={styles.headerTitle}>
              Settings
            </ThemedText>
            <ThemedText style={styles.subtitle}>
              Customize your Truth or Dare+ experience
            </ThemedText>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedIcon name="trophy" size={24} color={Palette.neonTruth} />
              <ThemedText type="subtitle">Score Mode</ThemedText>
            </View>
            <ThemedText style={styles.sectionDescription}>
              Track performance and compete with friends
            </ThemedText>
            
            <View style={styles.row}>
              <View style={styles.rowContent}>
                <ThemedText>Enable score tracking</ThemedText>
                <ThemedText style={styles.rowSubtext}>Track points and compete with friends</ThemedText>
              </View>
              <Switch 
                value={scoreSettings.enabled} 
                onValueChange={handleToggleScore}
                trackColor={{ false: Palette.surfaceAlt, true: Palette.neonTruth }}
                thumbColor={scoreSettings.enabled ? Palette.textPrimary : Palette.textSecondary}
              />
            </View>

            {scoreSettings.enabled ? (
              <View style={styles.scoreConfig}>
                <ThemedText style={styles.label}>Total Rounds</ThemedText>
                <TextInput
                  value={rounds}
                  onChangeText={handleRoundsChange}
                  style={styles.input}
                  keyboardType="number-pad"
                  placeholder="10"
                  placeholderTextColor={Palette.textSecondary}
                  maxLength={3}
                />
                <ThemedText style={styles.helperText}>
                  Set the number of rounds (1-100)
                </ThemedText>

                <ThemedText style={styles.label}>Players ({playersPreview.length})</ThemedText>
                <View style={styles.addPlayerRow}>
                  <TextInput
                    value={playerName}
                    onChangeText={(text) => setPlayerName(text.slice(0, 20))}
                    placeholder="Enter player name"
                    placeholderTextColor={Palette.textSecondary}
                    style={[styles.input, { flex: 1 }]}
                    maxLength={20}
                    returnKeyType="done"
                    onSubmitEditing={handleAddPlayer}
                  />
                  <NeonButton 
                    onPress={handleAddPlayer} 
                    style={styles.addButton} 
                    color={Palette.neonTruth}
                    disabled={!playerName.trim()}>
                    <ThemedIcon name="plus" size={20} color={Palette.textPrimary} />
                  </NeonButton>
                </View>

                {playersPreview.length === 0 ? (
                  <ThemedText style={styles.helperText}>
                    Add at least one player to start scoring.
                  </ThemedText>
                ) : (
                  <View style={styles.playerList}>
                    {playersPreview.map((player, index) => (
                      <View key={player.id} style={styles.playerRow}>
                        <View style={styles.playerInfo}>
                          <ThemedIcon name="account" size={20} color={Palette.neonTruth} />
                          <ThemedText type="defaultSemiBold">
                            {index + 1}. {player.name}
                          </ThemedText>
                        </View>
                        <NeonButton
                          color={Palette.neonDare}
                          style={styles.removeButton}
                          onPress={() => handleRemovePlayer(player.id)}>
                          <ThemedIcon name="close" size={18} color={Palette.textPrimary} />
                        </NeonButton>
                      </View>
                    ))}
                  </View>
                )}

                <NeonButton 
                  onPress={() => {
                    Alert.alert(
                      'Reset Score Progress',
                      'This will reset all scores and rounds. Continue?',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        {
                          text: 'Reset',
                          style: 'destructive',
                          onPress: restartScoreMode,
                        },
                      ]
                    );
                  }}
                  style={styles.restartButton}
                  color={Palette.surfaceAlt}>
                  <ThemedText type="defaultSemiBold">Reset Score Progress</ThemedText>
                </NeonButton>
              </View>
            ) : null}
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedIcon name="volume-high" size={24} color={Palette.neonDare} />
              <ThemedText type="subtitle">Audio</ThemedText>
            </View>
            <ThemedText style={styles.sectionDescription}>
              Control sound effects and haptic feedback
            </ThemedText>

            <View style={styles.row}>
              <View style={styles.rowContent}>
                <ThemedText>Sound effects</ThemedText>
                <ThemedText style={styles.rowSubtext}>Pop and ding sounds</ThemedText>
              </View>
              <Switch
                value={soundEnabled}
                onValueChange={toggleSound}
                trackColor={{ false: Palette.surfaceAlt, true: Palette.neonDare }}
                thumbColor={soundEnabled ? Palette.textPrimary : Palette.textSecondary}
              />
            </View>
          </View>


          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedIcon name="information" size={24} color={Palette.neonAi} />
              <ThemedText type="subtitle">How to Play</ThemedText>
            </View>
            <ThemedText style={styles.infoText}>
              <ThemedText type="defaultSemiBold">1. Select a Category{'\n'}</ThemedText>
              Choose from available categories or create your own custom pack.
              {'\n\n'}
              <ThemedText type="defaultSemiBold">2. Truth or Dare{'\n'}</ThemedText>
              Tap Truth or Dare to get a challenge. Complete it or skip to the next one.
              {'\n\n'}
              <ThemedText type="defaultSemiBold">3. Score Mode (Optional){'\n'}</ThemedText>
              Enable score tracking to compete with friends. Earn points for completed challenges!
            </ThemedText>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedIcon name="cellphone" size={24} color={Palette.accentGreen} />
              <ThemedText type="subtitle">App Information</ThemedText>
            </View>
            
            <View style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Version</ThemedText>
              <ThemedText style={styles.infoValue}>1.0.0</ThemedText>
            </View>
            
            <View style={styles.infoRow}>
              <ThemedText style={styles.infoLabel}>Build</ThemedText>
              <ThemedText style={styles.infoValue}>Production</ThemedText>
            </View>

            <View style={styles.buttonGroup}>
              <NeonButton onPress={handleRateApp} style={styles.actionButton} color={Palette.neonTruth}>
                <ThemedIcon name="star" size={20} color={Palette.textPrimary} />
                <ThemedText type="defaultSemiBold">Rate App</ThemedText>
              </NeonButton>
              
              <NeonButton onPress={handleShareApp} style={styles.actionButton} color={Palette.neonDare}>
                <ThemedIcon name="share-variant" size={20} color={Palette.textPrimary} />
                <ThemedText type="defaultSemiBold">Share</ThemedText>
              </NeonButton>
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <ThemedIcon name="shield-check" size={24} color={Palette.textSecondary} />
              <ThemedText type="subtitle">Privacy & Legal</ThemedText>
            </View>
            
            <NeonButton 
              onPress={handlePrivacy} 
              style={styles.fullWidthButton}
              color={Palette.surfaceAlt}>
              <ThemedText>Privacy Policy</ThemedText>
            </NeonButton>
          </View>

          <View style={styles.footer}>
            <ThemedText style={styles.footerText}>
              Made with ❤️ for unforgettable moments
            </ThemedText>
            <ThemedText style={styles.footerCopy}>
              © 2025 Truth or Dare+
            </ThemedText>
          </View>
        </ScrollView>
      </ThemedView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  container: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  scrollContent: {
    padding: 16,
    gap: 20,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    gap: 12,
    paddingVertical: 20,
  },
  headerTitle: {
    textAlign: 'center',
  },
  subtitle: {
    textAlign: 'center',
    color: Palette.textSecondary,
  },
  section: {
    backgroundColor: Palette.surface,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  sectionDescription: {
    color: Palette.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowContent: {
    flex: 1,
    gap: 4,
  },
  rowSubtext: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  scoreConfig: {
    gap: 12,
    marginTop: 8,
  },
  label: {
    color: Palette.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    fontSize: 12,
    letterSpacing: 1,
  },
  input: {
    backgroundColor: Palette.surfaceAlt,
    borderRadius: 12,
    padding: 14,
    color: Palette.textPrimary,
    fontSize: 16,
  },
  addPlayerRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  addButton: {
    minWidth: 56,
    paddingHorizontal: 16,
  },
  helperText: {
    color: Palette.textSecondary,
    fontStyle: 'italic',
    fontSize: 14,
  },
  playerList: {
    gap: 8,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Palette.surfaceAlt,
    borderRadius: 12,
    padding: 12,
  },
  playerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  removeButton: {
    minWidth: 40,
    paddingHorizontal: 12,
  },
  restartButton: {
    marginTop: 8,
  },
  infoText: {
    color: Palette.textSecondary,
    lineHeight: 22,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  infoLabel: {
    color: Palette.textSecondary,
  },
  infoValue: {
    fontWeight: '600',
  },
  buttonGroup: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fullWidthButton: {
    marginTop: 4,
  },
  footer: {
    alignItems: 'center',
    gap: 8,
    paddingVertical: 20,
  },
  footerText: {
    color: Palette.textSecondary,
    textAlign: 'center',
  },
  footerCopy: {
    color: Palette.textSecondary,
    fontSize: 12,
  },
});
