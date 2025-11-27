import { useCallback, useMemo, useRef, useState } from 'react';
import { Animated, SafeAreaView, ScrollView, StyleSheet, View, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { NeonButton } from '@/components/ui/neon-button';
import { ThemedIcon } from '@/components/ui/themed-icon';
import { Palette } from '@/constants/theme';
import { useSounds } from '@/hooks/use-sounds';
import { useGameStore } from '@/store/game-store';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

type AiTheme = 'romantic' | 'funny' | 'extreme' | 'random';

export default function PlayScreen() {
  const {
    presets,
    customPacks,
    selectCategory,
    selectedCategoryId,
    currentChallenge,
    nextChallenge,
    challengeHistory,
    error,
    completeChallenge,
    scoreSettings,
    currentPlayerIndex,
    scores,
    showResults,
    dismissResults,
    restartScoreMode,
    round,
  } = useGameStore();
  const { playPop, playDing } = useSounds();

  const categories = useMemo(() => {
    const base = presets.filter((preset) => preset.tier === 'free');
    return [...base, ...customPacks];
  }, [presets, customPacks]);

  const flipAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const [isFlipping, setIsFlipping] = useState(false);
  const [aiTheme, setAiTheme] = useState<AiTheme>('random');
  const [isFetchingAi, setIsFetchingAi] = useState(false);

  const triggerFlip = useCallback(() => {
    setIsFlipping(true);
    Animated.sequence([
      Animated.parallel([
        Animated.timing(flipAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.95,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
      Animated.parallel([
        Animated.timing(flipAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]),
    ]).start(() => setIsFlipping(false));
  }, [flipAnim, scaleAnim]);

  const handleChallenge = useCallback(
    async (type: 'truth' | 'dare') => {
      if (isFlipping) return;
      if (!selectedCategoryId) {
        return;
      }
      triggerFlip();
      await playPop();
      setIsFetchingAi(true);
      try {
        await nextChallenge(type, { aiTheme });
      } finally {
        setIsFetchingAi(false);
      }
    },
    [aiTheme, nextChallenge, playPop, triggerFlip, isFlipping, selectedCategoryId]
  );

  const handleComplete = useCallback(
    async (success: boolean) => {
      completeChallenge(success);
      if (success) {
        await playDing();
      }
    },
    [completeChallenge, playDing]
  );

  const currentPlayer = useMemo(() => {
    if (!scoreSettings.enabled) return null;
    return scoreSettings.players[currentPlayerIndex] ?? null;
  }, [scoreSettings, currentPlayerIndex]);

  const rotateY = flipAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '180deg'],
  });

  const selectedCategory = useMemo(() => {
    return categories.find((c) => c.id === selectedCategoryId);
  }, [categories, selectedCategoryId]);

  return (
    <SafeAreaView style={styles.safeArea}>
      <LinearGradient
        colors={[Palette.background, Palette.surface + '80', Palette.background]}
        locations={[0, 0.5, 1]}
        style={styles.backgroundGradient}>
        <ThemedView style={styles.container}>
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}>
            
            {/* Category Selector - Compact Chip Style */}
            <View style={styles.categoryChipContainer}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.categoryChipRow}>
                {categories.map((category) => (
                  <NeonButton
                    key={category.id}
                    onPress={() => selectCategory(category.id)}
                    color={selectedCategoryId === category.id ? (category.color ?? Palette.neonTruth) : Palette.surfaceAlt}
                    style={styles.categoryChip}>
                    <ThemedText 
                      type="defaultSemiBold" 
                      style={[
                        styles.categoryChipText,
                        selectedCategoryId === category.id && styles.categoryChipTextActive
                      ]}>
                      {category.name}
                    </ThemedText>
                  </NeonButton>
                ))}
              </ScrollView>
            </View>

            {/* AI Theme Selector */}
            {selectedCategoryId === 'ai-mode' && (
              <View style={styles.aiThemeContainer}>
                <View style={styles.aiThemeRow}>
                  {(['romantic', 'funny', 'extreme', 'random'] as AiTheme[]).map((theme) => (
                    <NeonButton
                      key={theme}
                      onPress={() => setAiTheme(theme)}
                      color={theme === aiTheme ? Palette.neonAi : Palette.surfaceAlt}
                      style={styles.aiThemeButton}>
                      <ThemedText type="defaultSemiBold" style={styles.aiThemeText}>
                        {theme.charAt(0).toUpperCase() + theme.slice(1)}
                      </ThemedText>
                    </NeonButton>
                  ))}
                </View>
              </View>
            )}

            {/* Player Info Banner */}
            {scoreSettings.enabled && currentPlayer && (
              <View style={styles.playerBanner}>
                <ThemedIcon name="account-circle" size={32} color={Palette.neonTruth} />
                <View style={styles.playerInfo}>
                  <ThemedText type="defaultSemiBold" style={styles.playerName}>
                    {currentPlayer.name}
                  </ThemedText>
                  <ThemedText style={styles.playerRound}>
                    Round {round} / {scoreSettings.totalRounds}
                  </ThemedText>
                </View>
                <View style={styles.playerScore}>
                  <ThemedText type="title" style={styles.scoreNumber}>
                    {scores[currentPlayer.id] ?? 0}
                  </ThemedText>
                  <ThemedText style={styles.scoreLabel}>pts</ThemedText>
                </View>
              </View>
            )}

            {/* Main Card */}
            <View style={styles.cardStage}>
              <Animated.View
                style={[
                  styles.challengeCard,
                  {
                    transform: [
                      { perspective: 1000 },
                      { rotateY },
                      { scale: scaleAnim },
                    ],
                  },
                ]}
                accessibilityLabel="current challenge">
                <LinearGradient
                  colors={
                    currentChallenge
                      ? currentChallenge.type === 'truth'
                        ? [Palette.neonTruth + '40', Palette.neonTruth + '10']
                        : [Palette.neonDare + '40', Palette.neonDare + '10']
                      : [Palette.surfaceAlt, Palette.surface]
                  }
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.cardGradient}>
                  
                  {currentChallenge ? (
                    <>
                      <View style={styles.cardHeader}>
                        <LinearGradient
                          colors={
                            currentChallenge.type === 'truth'
                              ? [Palette.neonTruth, Palette.neonTruth + '80']
                              : [Palette.neonDare, Palette.neonDare + '80']
                          }
                          style={styles.cardBadge}>
                          <ThemedIcon 
                            name={currentChallenge.type === 'truth' ? 'chat-question' : 'lightning-bolt'} 
                            size={20} 
                            color={Palette.textPrimary} 
                          />
                          <ThemedText type="subtitle" style={styles.cardType}>
                            {currentChallenge.type.toUpperCase()}
                          </ThemedText>
                        </LinearGradient>
                      </View>
                      
                      <View style={styles.cardContent}>
                        <ThemedText type="title" style={styles.challengeTextLarge}>
                          {currentChallenge.text}
                        </ThemedText>
                      </View>

                      <View style={styles.cardFooter}>
                        <ThemedIcon name="gesture-swipe-horizontal" size={16} color={Palette.textSecondary} />
                        <ThemedText style={styles.cardHint}>
                          Complete this challenge, then choose Truth or Dare for the next one
                        </ThemedText>
                      </View>
                    </>
                  ) : (
                    <View style={styles.cardEmpty}>
                      <ThemedIcon 
                        name={selectedCategoryId ? 'cards' : 'arrow-up-circle'} 
                        size={64} 
                        color={Palette.textSecondary} 
                      />
                      <ThemedText type="subtitle" style={styles.emptyTitle}>
                        {selectedCategoryId ? 'Ready to Play!' : 'Select a Category'}
                      </ThemedText>
                      <ThemedText style={styles.emptySubtitle}>
                        {selectedCategoryId
                          ? 'Tap Truth or Dare below to get your challenge!'
                          : 'Choose a category above to get started'}
                      </ThemedText>
                    </View>
                  )}
                </LinearGradient>
              </Animated.View>
            </View>

            {error && (
              <View style={styles.errorBanner}>
                <ThemedIcon name="alert-circle" size={20} color={Palette.neonDare} />
                <ThemedText style={styles.errorText}>{error}</ThemedText>
              </View>
            )}

            {/* Main Action Buttons */}
            <View style={styles.actionButtons}>
              <NeonButton
                color={Palette.neonTruth}
                onPress={() => handleChallenge('truth')}
                disabled={!selectedCategoryId || isFetchingAi || isFlipping || showResults}
                style={styles.mainButton}>
                <View style={styles.buttonContent}>
                  <ThemedIcon name="chat-question" size={28} color={Palette.textPrimary} />
                  <View style={styles.buttonTextContainer}>
                    <ThemedText type="title" style={styles.mainButtonLabel}>
                      TRUTH
                    </ThemedText>
                    <ThemedText style={styles.buttonSubtext}>
                      {isFetchingAi ? 'Loading...' : 'Answer honestly'}
                    </ThemedText>
                  </View>
                </View>
              </NeonButton>

              <NeonButton
                color={Palette.neonDare}
                onPress={() => handleChallenge('dare')}
                disabled={!selectedCategoryId || isFetchingAi || isFlipping || showResults}
                style={styles.mainButton}>
                <View style={styles.buttonContent}>
                  <ThemedIcon name="lightning-bolt" size={28} color={Palette.textPrimary} />
                  <View style={styles.buttonTextContainer}>
                    <ThemedText type="title" style={styles.mainButtonLabel}>
                      DARE
                    </ThemedText>
                    <ThemedText style={styles.buttonSubtext}>
                      {isFetchingAi ? 'Loading...' : 'Complete the challenge'}
                    </ThemedText>
                  </View>
                </View>
              </NeonButton>
            </View>

            {/* Score Actions */}
            {scoreSettings.enabled && currentChallenge && scoreSettings.players.length > 0 && (
              <View style={styles.scoreActionsCompact}>
                <NeonButton
                  onPress={() => handleComplete(true)}
                  color={Palette.accentGreen}
                  style={styles.scoreActionButton}>
                  <ThemedIcon name="check-circle" size={20} color={Palette.textPrimary} />
                  <ThemedText type="defaultSemiBold">Completed (+1 pt)</ThemedText>
                </NeonButton>
                <NeonButton
                  onPress={() => handleComplete(false)}
                  color={Palette.surfaceAlt}
                  style={styles.scoreActionButton}>
                  <ThemedIcon name="skip-next" size={20} color={Palette.textSecondary} />
                  <ThemedText type="defaultSemiBold">Skipped (0 pts)</ThemedText>
                </NeonButton>
              </View>
            )}

            {/* Compact History */}
            {challengeHistory.length > 0 && (
              <View style={styles.historyCompact}>
                <ThemedText style={styles.historyLabel}>
                  Recent: {challengeHistory.length} card{challengeHistory.length > 1 ? 's' : ''}
                </ThemedText>
              </View>
            )}
          </ScrollView>

          {/* Results Modal */}
          {showResults && (
            <View style={styles.resultsOverlay}>
              <ThemedView style={styles.resultsCard}>
                <LinearGradient
                  colors={[Palette.neonTruth, Palette.neonDare]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.resultsHeader}>
                  <ThemedIcon name="trophy" size={48} color={Palette.textPrimary} />
                  <ThemedText type="title" style={styles.resultsTitle}>
                    Game Over!
                  </ThemedText>
                </LinearGradient>
                
                <View style={styles.resultsContent}>
                  {scoreSettings.players
                    .map((player) => ({
                      ...player,
                      score: scores[player.id] ?? 0,
                    }))
                    .sort((a, b) => b.score - a.score)
                    .map((player, index) => (
                      <View key={player.id} style={styles.resultRow}>
                        <View style={styles.resultRank}>
                          <ThemedText type="title" style={styles.rankNumber}>
                            #{index + 1}
                          </ThemedText>
                        </View>
                        <View style={styles.resultPlayerInfo}>
                          <ThemedText type="defaultSemiBold" style={styles.resultPlayerName}>
                            {player.name}
                          </ThemedText>
                          {index === 0 && (
                            <ThemedIcon name="crown" size={20} color={Palette.neonTruth} />
                          )}
                        </View>
                        <ThemedText type="title" style={styles.resultScore}>
                          {player.score}
                        </ThemedText>
                      </View>
                    ))}
                </View>

                <View style={styles.resultsActions}>
                  <NeonButton onPress={restartScoreMode} color={Palette.neonTruth} style={styles.resultButton}>
                    <ThemedIcon name="restart" size={20} color={Palette.textPrimary} />
                    <ThemedText type="defaultSemiBold">Play Again</ThemedText>
                  </NeonButton>
                  <NeonButton onPress={dismissResults} color={Palette.surfaceAlt} style={styles.resultButton}>
                    <ThemedText type="defaultSemiBold">Close</ThemedText>
                  </NeonButton>
                </View>
              </ThemedView>
            </View>
          )}
        </ThemedView>
      </LinearGradient>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Palette.background,
  },
  backgroundGradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  scrollContent: {
    padding: 16,
    gap: 24,
    paddingBottom: 40,
  },
  // Category Chips
  categoryChipContainer: {
    marginTop: 8,
  },
  categoryChipRow: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 4,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  categoryChipText: {
    fontSize: 13,
    color: Palette.textSecondary,
  },
  categoryChipTextActive: {
    color: Palette.textPrimary,
  },
  // AI Theme
  aiThemeContainer: {
    backgroundColor: Palette.surface,
    borderRadius: 16,
    padding: 12,
  },
  aiThemeRow: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
  },
  aiThemeButton: {
    flex: 1,
    minWidth: 70,
  },
  aiThemeText: {
    fontSize: 12,
  },
  // Player Banner
  playerBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surface,
    borderRadius: 20,
    padding: 16,
    gap: 12,
    borderWidth: 2,
    borderColor: Palette.neonTruth + '40',
  },
  playerInfo: {
    flex: 1,
    gap: 4,
  },
  playerName: {
    fontSize: 18,
  },
  playerRound: {
    fontSize: 13,
    color: Palette.textSecondary,
  },
  playerScore: {
    alignItems: 'center',
    backgroundColor: Palette.neonTruth + '20',
    borderRadius: 12,
    padding: 12,
    minWidth: 60,
  },
  scoreNumber: {
    fontSize: 28,
    color: Palette.neonTruth,
  },
  scoreLabel: {
    fontSize: 11,
    color: Palette.textSecondary,
    textTransform: 'uppercase',
  },
  // Main Challenge Card
  cardStage: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  challengeCard: {
    width: SCREEN_WIDTH - 32,
    minHeight: 320,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: Palette.neonTruth,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  cardGradient: {
    flex: 1,
    padding: 24,
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: Palette.textSecondary + '20',
    borderRadius: 24,
  },
  cardHeader: {
    alignItems: 'flex-start',
  },
  cardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
  },
  cardType: {
    color: Palette.textPrimary,
    letterSpacing: 2,
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
    paddingVertical: 20,
  },
  challengeTextLarge: {
    fontSize: 26,
    lineHeight: 36,
    textAlign: 'center',
    color: Palette.textPrimary,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: Palette.textSecondary + '20',
  },
  cardHint: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  cardEmpty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
    paddingVertical: 40,
  },
  emptyTitle: {
    fontSize: 22,
  },
  emptySubtitle: {
    fontSize: 14,
    color: Palette.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  // Error Banner
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Palette.neonDare + '20',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    borderLeftColor: Palette.neonDare,
  },
  errorText: {
    flex: 1,
    color: Palette.neonDare,
  },
  // Action Buttons
  actionButtons: {
    gap: 16,
  },
  mainButton: {
    paddingVertical: 20,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 16,
  },
  buttonTextContainer: {
    gap: 2,
  },
  mainButtonLabel: {
    fontSize: 24,
    letterSpacing: 2,
  },
  buttonSubtext: {
    fontSize: 12,
    color: Palette.textPrimary + '80',
  },
  // Score Actions Compact
  scoreActionsCompact: {
    flexDirection: 'row',
    gap: 12,
  },
  scoreActionButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  // History Compact
  historyCompact: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  historyLabel: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  // Results Modal
  resultsOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(5, 6, 10, 0.85)',
  },
  resultsCard: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: Palette.neonTruth,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 16,
  },
  resultsHeader: {
    padding: 32,
    alignItems: 'center',
    gap: 16,
  },
  resultsTitle: {
    color: Palette.textPrimary,
    fontSize: 28,
  },
  resultsContent: {
    padding: 24,
    gap: 16,
  },
  resultRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surfaceAlt,
    borderRadius: 16,
    padding: 16,
    gap: 12,
  },
  resultRank: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.neonTruth + '30',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rankNumber: {
    fontSize: 18,
    color: Palette.neonTruth,
  },
  resultPlayerInfo: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  resultPlayerName: {
    fontSize: 18,
  },
  resultScore: {
    fontSize: 24,
    color: Palette.neonTruth,
  },
  resultsActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 20,
  },
  resultButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
