import { useMemo, useState } from 'react';
import { Alert, Dimensions, SafeAreaView, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { NeonButton } from '@/components/ui/neon-button';
import { ThemedIcon } from '@/components/ui/themed-icon';
import { Palette } from '@/constants/theme';
import { useGameStore } from '@/store/game-store';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

export default function PacksScreen() {
  const router = useRouter();
  const {
    presets,
    customPacks,
    addCustomPack,
    updateCustomPack,
    removeCustomPack,
    selectCategory,
  } = useGameStore();

  const [newPackName, setNewPackName] = useState('My Pack');
  const [newTruth, setNewTruth] = useState('');
  const [newDare, setNewDare] = useState('');

  const premiumPresets = useMemo(() => presets.filter((preset) => preset.tier === 'premium'), [presets]);

  const handlePlayNow = (categoryId: string) => {
    selectCategory(categoryId);
    router.push('/play');
  };

  const handleUnlockPremium = () => {
    Alert.alert(
      '🔓 Unlock Premium Packs',
      'Get access to all premium categories and exclusive content!',
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Unlock Now', onPress: () => Alert.alert('Premium', 'Purchase feature coming soon!') },
      ]
    );
  };

  const handleAddPack = async () => {
    const trimmedName = newPackName.trim();
    if (!trimmedName) {
      Alert.alert('Name Required', 'Please enter a name for your custom pack.');
      return;
    }
    
    if (trimmedName.length > 30) {
      Alert.alert('Name Too Long', 'Pack names must be 30 characters or less.');
      return;
    }

    // Check for duplicate names
    const nameExists = customPacks.some(
      (p) => p.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (nameExists) {
      Alert.alert('Duplicate Name', 'A pack with this name already exists.');
      return;
    }

    await addCustomPack({ name: trimmedName, truths: [], dares: [] });
    setNewPackName('My Pack');
  };

  const handleAddItem = async (packId: string, type: 'truths' | 'dares', value: string) => {
    const trimmedValue = value.trim();
    if (!trimmedValue) {
      Alert.alert('Challenge Required', 'Please enter a truth or dare.');
      return;
    }
    
    if (trimmedValue.length > 200) {
      Alert.alert('Too Long', 'Challenges must be 200 characters or less.');
      return;
    }

    const pack = customPacks.find((p) => p.id === packId);
    if (!pack) return;

    // Check for duplicates
    const exists = pack[type].some(
      (item) => item.toLowerCase() === trimmedValue.toLowerCase()
    );
    if (exists) {
      Alert.alert('Duplicate Challenge', 'This challenge already exists in this pack.');
      return;
    }

    const updated = {
      ...pack,
      [type]: [...pack[type], trimmedValue],
    };
    await updateCustomPack(updated);
  };

  const handleRemovePack = (id: string) => {
    const pack = customPacks.find((p) => p.id === id);
    const packName = pack?.name || 'this pack';
    Alert.alert(
      'Delete Pack?',
      `Delete "${packName}"? This will permanently remove all ${pack?.truths.length || 0} truths and ${pack?.dares.length || 0} dares in this pack.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => removeCustomPack(id),
        },
      ]
    );
  };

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

            {/* Header Section */}
            <View style={styles.header}>
              <LinearGradient
                colors={[Palette.neonAi, Palette.neonAi + '80']}
                style={styles.headerIconGlow}
              >
                <View style={styles.headerIcon}>
                  <ThemedIcon name="cards-variant" size={48} color={Palette.textPrimary} />
                </View>
              </LinearGradient>
              <View style={styles.headerTextContainer}>
                <ThemedText type="title" style={styles.headerTitle}>
                  🎯 Game Packs
                </ThemedText>
                <ThemedText style={styles.headerSubtitle}>
                  Unlock premium packs or create your own custom challenges
                </ThemedText>
                <View style={styles.statsBar}>
                  <View style={styles.statItem}>
                    <ThemedText style={styles.statNumber}>{premiumPresets.length}</ThemedText>
                    <ThemedText style={styles.statLabel}>Premium</ThemedText>
                  </View>
                  <View style={styles.statDivider} />
                  <View style={styles.statItem}>
                    <ThemedText style={styles.statNumber}>{customPacks.length}</ThemedText>
                    <ThemedText style={styles.statLabel}>Custom</ThemedText>
                  </View>
                </View>
              </View>
            </View>

            {/* Premium Packs Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <ThemedIcon name="crown" size={24} color={Palette.neonTruth} />
                <ThemedText type="subtitle" style={styles.sectionTitle}>
                  Premium Packs
                </ThemedText>
              </View>
              <ThemedText style={styles.sectionDescription}>
                Unlock exclusive premium categories with unique challenges
              </ThemedText>

              {/* Premium Unlock Banner */}
              <LinearGradient
                colors={[Palette.neonTruth + '20', Palette.neonDare + '20']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.unlockBanner}>
                <View style={styles.unlockIconContainer}>
                  <ThemedIcon name="lock" size={32} color={Palette.neonTruth} />
                </View>
                <View style={styles.unlockContent}>
                  <ThemedText type="subtitle" style={styles.unlockTitle}>
                    Unlock All Premium Packs
                  </ThemedText>
                  <ThemedText style={styles.unlockDescription}>
                    Get access to {premiumPresets.length}+ exclusive categories with 1000+ unique challenges
                  </ThemedText>
                </View>
                <NeonButton
                  onPress={handleUnlockPremium}
                  color={Palette.neonTruth}
                  style={styles.unlockButtonStyle}>
                  <ThemedIcon name="lock-open" size={20} color={Palette.textPrimary} />
                  <ThemedText type="defaultSemiBold">Unlock</ThemedText>
                </NeonButton>
              </LinearGradient>

              <View style={styles.packGrid}>
                {premiumPresets.map((preset) => (
                  <PackCard
                    key={preset.id}
                    title={preset.name}
                    description={preset.description}
                    color={preset.color}
                    icon="cards-playing"
                    actions={[{ label: 'Unlock to Play', onPress: handleUnlockPremium }]}
                    isPremium={true}
                    isLocked={true}
                  />
                ))}
              </View>
            </View>

            {/* Custom Packs Section */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <LinearGradient
                  colors={[Palette.neonDare, Palette.neonDare + '80']}
                  style={styles.sectionIconGlow}>
                  <ThemedIcon name="pencil-plus" size={24} color={Palette.textPrimary} />
                </LinearGradient>
                <View style={styles.sectionHeaderText}>
                  <ThemedText type="subtitle" style={styles.sectionTitle}>
                    My Custom Packs
                  </ThemedText>
                  <ThemedText style={styles.sectionSubtitle}>
                    Create your own unique challenges
                  </ThemedText>
                </View>
              </View>

              {/* Create New Pack - Improved UI */}
              <LinearGradient
                colors={[Palette.neonDare + '15', Palette.neonDare + '05']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.createPackContainer}>
                <View style={styles.createPackHeader}>
                  <ThemedIcon name="plus-circle-outline" size={28} color={Palette.neonDare} />
                  <ThemedText type="defaultSemiBold" style={styles.createPackHeaderText}>
                    Create New Pack
                  </ThemedText>
                </View>
                <View style={styles.createPackForm}>
                  <TextInput
                    value={newPackName}
                    onChangeText={(text) => setNewPackName(text.slice(0, 30))}
                    style={styles.createPackInput}
                    placeholder="Enter pack name (e.g., 'Party Edition')"
                    placeholderTextColor={Palette.textSecondary}
                    maxLength={30}
                    returnKeyType="done"
                    onSubmitEditing={handleAddPack}
                  />
                  <NeonButton
                    onPress={handleAddPack}
                    style={styles.createPackButton}
                    color={Palette.neonDare}
                    disabled={!newPackName.trim()}>
                    <ThemedIcon name="plus-circle" size={20} color={Palette.textPrimary} />
                    <ThemedText type="defaultSemiBold">Create Pack</ThemedText>
                  </NeonButton>
                </View>
              </LinearGradient>

              {/* Custom Packs List */}
          {customPacks.length === 0 ? (
                <View style={styles.emptyState}>
                  <ThemedIcon name="cards-outline" size={64} color={Palette.textSecondary} />
                  <ThemedText type="subtitle" style={styles.emptyTitle}>
                    No Custom Packs Yet
                  </ThemedText>
                  <ThemedText style={styles.emptyDescription}>
                    Create your first pack above to start adding custom truths and dares
                  </ThemedText>
                </View>
              ) : (
                <View style={styles.customPackList}>
                  {customPacks.map((pack) => (
                    <CustomPackCard
                      key={pack.id}
                      pack={pack}
                      onSelect={() => handlePlayNow(pack.id)}
                      onDelete={() => handleRemovePack(pack.id)}
                      onAddTruth={(text) => {
                        handleAddItem(pack.id, 'truths', text);
                          setNewTruth('');
                      }}
                      onAddDare={(text) => {
                        handleAddItem(pack.id, 'dares', text);
                        setNewDare('');
                      }}
                    />
                  ))}
                    </View>
              )}
            </View>

          </ScrollView>
      </ThemedView>
      </LinearGradient>
    </SafeAreaView>
  );
}

interface PackCardProps {
  title: string;
  description: string;
  color: string;
  icon: string;
  actions: {
    label: string;
    onPress: () => void;
  }[];
  isFree?: boolean;
  isPremium?: boolean;
  isLocked?: boolean;
}

function PackCard({ title, description, color, icon, actions, isFree, isPremium, isLocked }: PackCardProps) {
  return (
    <LinearGradient
      colors={[Palette.surface, Palette.surfaceAlt, Palette.surface]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.packCard, isLocked && styles.packCardLocked]}>
      
      {isLocked && (
        <View style={styles.lockOverlay}>
          <ThemedIcon name="lock" size={40} color={Palette.neonTruth} />
        </View>
      )}

      <View style={[styles.packCardHeader, { backgroundColor: color + '20' }]}>
        <View style={styles.packCardIcon}>
          <ThemedIcon
            name={icon as any}
            size={24}
            color={color}
          />
        </View>
        {isFree && (
          <View style={[styles.badge, { backgroundColor: Palette.accentGreen + '20' }]}>
            <ThemedIcon name="gift" size={12} color={Palette.accentGreen} />
            <ThemedText style={[styles.badgeText, { color: Palette.accentGreen }]}>FREE</ThemedText>
          </View>
        )}
        {isPremium && (
          <View style={[styles.badge, { backgroundColor: Palette.neonTruth + '20' }]}>
            <ThemedIcon name="crown" size={12} color={Palette.neonTruth} />
            <ThemedText style={[styles.badgeText, { color: Palette.neonTruth }]}>PREMIUM</ThemedText>
          </View>
        )}
      </View>

      <View style={styles.packCardContent}>
        <ThemedText type="defaultSemiBold" style={styles.packCardTitle}>
          {title}
        </ThemedText>
        <ThemedText style={styles.packCardDescription}>
          {description}
        </ThemedText>
      </View>

      <View style={styles.packCardActions}>
        {actions.map((action) => (
          <NeonButton
            key={action.label}
            onPress={action.onPress}
            color={isLocked ? Palette.surfaceAlt : color}
            style={styles.packCardButton}>
            {isLocked && <ThemedIcon name="lock" size={16} color={Palette.textPrimary} />}
            <ThemedText type="defaultSemiBold">{action.label}</ThemedText>
          </NeonButton>
        ))}
      </View>
    </LinearGradient>
  );
}

interface CustomPackCardProps {
  pack: {
    id: string;
    name: string;
    truths: string[];
    dares: string[];
    color?: string;
  };
  onSelect: () => void;
  onDelete: () => void;
  onAddTruth: (text: string) => void;
  onAddDare: (text: string) => void;
}

function CustomPackCard({ pack, onSelect, onDelete, onAddTruth, onAddDare }: CustomPackCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [newTruth, setNewTruth] = useState('');
  const [newDare, setNewDare] = useState('');

  const packColor = pack.color ?? Palette.neonTruth;

  return (
    <LinearGradient
      colors={[Palette.surface, Palette.surfaceAlt, Palette.surface]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={styles.customPackCard}>

      <View style={styles.customPackHeader}>
        <View style={[styles.customPackIcon, { backgroundColor: packColor + '20' }]}>
          <ThemedIcon name="cards-variant" size={24} color={packColor} />
        </View>
        <View style={styles.customPackInfo}>
          <ThemedText type="defaultSemiBold" style={styles.customPackTitle}>
            {pack.name}
          </ThemedText>
          <ThemedText style={styles.customPackStats}>
            {pack.truths.length} truths • {pack.dares.length} dares
      </ThemedText>
        </View>
        <NeonButton
          onPress={() => setIsExpanded(!isExpanded)}
          style={styles.expandButton}>
          <ThemedIcon
            name={isExpanded ? "chevron-up" : "chevron-down"}
            size={20}
            color={Palette.textSecondary}
          />
        </NeonButton>
      </View>

      <View style={styles.customPackActions}>
        <NeonButton
          onPress={onSelect}
          color={packColor}
          style={styles.customPackActionButton}>
          <ThemedIcon name="play" size={18} color={Palette.textPrimary} />
          <ThemedText type="defaultSemiBold">Play</ThemedText>
        </NeonButton>
        <NeonButton
          onPress={onDelete}
          color={Palette.neonDare}
          style={styles.customPackActionButton}>
          <ThemedIcon name="delete" size={18} color={Palette.textPrimary} />
          <ThemedText type="defaultSemiBold">Delete</ThemedText>
        </NeonButton>
      </View>

      {isExpanded && (
        <View style={styles.customPackExpanded}>
          <View style={styles.addItemSection}>
            <ThemedText style={styles.addItemLabel}>Add Truth</ThemedText>
            <View style={styles.addItemRow}>
              <TextInput
                value={newTruth}
                onChangeText={(text) => setNewTruth(text.slice(0, 200))}
                style={styles.addItemInput}
                placeholder="Type a new truth question..."
                placeholderTextColor={Palette.textSecondary}
                multiline
                maxLength={200}
              />
              <NeonButton
                onPress={() => {
                  if (newTruth.trim()) {
                    onAddTruth(newTruth.trim());
                    setNewTruth('');
                  }
                }}
                style={styles.addItemButton}
                color={Palette.neonTruth}
                disabled={!newTruth.trim()}>
                <ThemedIcon name="plus" size={18} color={Palette.textPrimary} />
              </NeonButton>
            </View>
          </View>

          <View style={styles.addItemSection}>
            <ThemedText style={styles.addItemLabel}>Add Dare</ThemedText>
            <View style={styles.addItemRow}>
              <TextInput
                value={newDare}
                onChangeText={(text) => setNewDare(text.slice(0, 200))}
                style={styles.addItemInput}
                placeholder="Type a new dare challenge..."
                placeholderTextColor={Palette.textSecondary}
                multiline
                maxLength={200}
              />
              <NeonButton
                onPress={() => {
                  if (newDare.trim()) {
                    onAddDare(newDare.trim());
                    setNewDare('');
                  }
                }}
                style={styles.addItemButton}
                color={Palette.neonDare}
                disabled={!newDare.trim()}>
                <ThemedIcon name="plus" size={18} color={Palette.textPrimary} />
              </NeonButton>
            </View>
          </View>

          {(pack.truths.length > 0 || pack.dares.length > 0) && (
            <View style={styles.previewSection}>
              <ThemedText style={styles.previewLabel}>Preview</ThemedText>
              {pack.truths.slice(-2).map((truth, index) => (
                <View key={`truth-${index}`} style={styles.previewItem}>
                  <ThemedIcon name="chat-question" size={16} color={Palette.neonTruth} />
                  <ThemedText style={styles.previewText}>{truth}</ThemedText>
                </View>
              ))}
              {pack.dares.slice(-2).map((dare, index) => (
                <View key={`dare-${index}`} style={styles.previewItem}>
                  <ThemedIcon name="lightning-bolt" size={16} color={Palette.neonDare} />
                  <ThemedText style={styles.previewText}>{dare}</ThemedText>
                </View>
              ))}
            </View>
          )}
    </View>
      )}
    </LinearGradient>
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
    gap: 32,
    paddingBottom: 40,
  },

  // Header Styles
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingVertical: 20,
    paddingHorizontal: 8,
  },
  headerIconGlow: {
    borderRadius: 50,
    padding: 4,
  },
  headerIcon: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: Palette.neonAi,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  headerTextContainer: {
    flex: 1,
    gap: 8,
  },
  headerTitle: {
    textAlign: 'left',
    fontSize: 28,
  },
  headerSubtitle: {
    textAlign: 'left',
    color: Palette.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  statsBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Palette.surfaceAlt,
    borderRadius: 16,
    padding: 12,
    marginTop: 8,
    gap: 20,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: '700',
    color: Palette.neonTruth,
  },
  statLabel: {
    fontSize: 11,
    color: Palette.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginTop: 2,
  },
  statDivider: {
    width: 1,
    height: 35,
    backgroundColor: Palette.textSecondary + '30',
  },

  // Section Styles
  section: {
    gap: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  sectionIconGlow: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeaderText: {
    flex: 1,
    gap: 4,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  sectionSubtitle: {
    fontSize: 13,
    color: Palette.textSecondary,
  },
  sectionDescription: {
    color: Palette.textSecondary,
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },

  // Pack Grid
  packGrid: {
    gap: 16,
  },

  // Unlock Banner
  unlockBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 20,
    padding: 20,
    marginBottom: 8,
    borderWidth: 2,
    borderColor: Palette.neonTruth + '40',
    gap: 16,
    shadowColor: Palette.neonTruth,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  unlockIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: Palette.neonTruth + '20',
    alignItems: 'center',
    justifyContent: 'center',
  },
  unlockContent: {
    flex: 1,
    gap: 6,
  },
  unlockTitle: {
    fontSize: 18,
  },
  unlockDescription: {
    fontSize: 13,
    color: Palette.textSecondary,
    lineHeight: 18,
  },
  unlockButtonStyle: {
    flexDirection: 'row',
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },

  // Pack Card Styles
  packCard: {
    borderRadius: 20,
    overflow: 'visible',
    shadowColor: Palette.neonTruth,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: Palette.textSecondary + '20',
    position: 'relative',
  },
  packCardLocked: {
    opacity: 0.7,
  },
  lockOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Palette.background + 'CC',
    zIndex: 10,
    borderRadius: 20,
  },
  packCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  packCardIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: Palette.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Palette.textSecondary + '30',
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Palette.textSecondary + '30',
  },
  badgeText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  packCardContent: {
    padding: 16,
    paddingTop: 0,
    gap: 8,
  },
  packCardTitle: {
    fontSize: 17,
  },
  packCardDescription: {
    color: Palette.textSecondary,
    fontSize: 14,
    lineHeight: 20,
  },
  packCardActions: {
    padding: 16,
    paddingTop: 0,
  },
  packCardButton: {
    width: '100%',
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // Create Pack Styles
  createPackContainer: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 2,
    borderColor: Palette.neonDare + '40',
    marginBottom: 8,
    shadowColor: Palette.neonDare,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
  },
  createPackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 16,
  },
  createPackHeaderText: {
    fontSize: 16,
    color: Palette.textPrimary,
  },
  createPackForm: {
    gap: 12,
  },
  createPackInput: {
    backgroundColor: Palette.surfaceAlt,
    borderRadius: 14,
    padding: 16,
    color: Palette.textPrimary,
    fontSize: 15,
    borderWidth: 1,
    borderColor: Palette.neonDare + '30',
  },
  createPackButton: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },

  // Empty State
  emptyState: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 48,
    backgroundColor: Palette.surface,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: Palette.textSecondary + '20',
    borderStyle: 'dashed',
  },
  emptyTitle: {
    textAlign: 'center',
    fontSize: 20,
  },
  emptyDescription: {
    textAlign: 'center',
    color: Palette.textSecondary,
    lineHeight: 22,
    paddingHorizontal: 20,
  },

  // Custom Pack List
  customPackList: {
    gap: 16,
  },

  // Custom Pack Card
  customPackCard: {
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: Palette.neonTruth,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    borderWidth: 1,
    borderColor: Palette.textSecondary + '20',
  },
  customPackHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  customPackIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: Palette.textSecondary + '30',
  },
  customPackInfo: {
    flex: 1,
    gap: 4,
  },
  customPackTitle: {
    fontSize: 16,
  },
  customPackStats: {
    fontSize: 12,
    color: Palette.textSecondary,
  },
  expandButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    paddingHorizontal: 0,
  },
  customPackActions: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    paddingTop: 0,
  },
  customPackActionButton: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customPackExpanded: {
    padding: 16,
    paddingTop: 0,
    gap: 20,
    borderTopWidth: 1,
    borderTopColor: Palette.textSecondary + '20',
  },
  addItemSection: {
    gap: 8,
  },
  addItemLabel: {
    fontSize: 14,
    color: Palette.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  addItemRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'flex-end',
  },
  addItemInput: {
    flex: 1,
    backgroundColor: Palette.surfaceAlt,
    borderRadius: 12,
    padding: 12,
    color: Palette.textPrimary,
    fontSize: 14,
    minHeight: 44,
    borderWidth: 1,
    borderColor: Palette.textSecondary + '20',
    textAlignVertical: 'top',
  },
  addItemButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 0,
  },
  previewSection: {
    gap: 12,
  },
  previewLabel: {
    fontSize: 14,
    color: Palette.textSecondary,
    fontWeight: '600',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  previewItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
    padding: 12,
    backgroundColor: Palette.surfaceAlt,
    borderRadius: 8,
    borderLeftWidth: 3,
  },
  previewText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: Palette.textPrimary,
  },
});

