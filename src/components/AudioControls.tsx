import React, { useState } from 'react';
import {
  FlatList,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import {
  SPEED_OPTIONS,
  type SpeechSpeed,
  type VoiceOption,
} from '../audio/speech';
import { COLORS, FONTS, RADII, SPACING } from '../theme';

interface AudioControlsProps {
  isPlaying: boolean;
  canPrev: boolean;
  canNext: boolean;
  speechAvailable: boolean;
  speed: SpeechSpeed;
  voices: VoiceOption[];
  selectedVoice: VoiceOption | null;
  onPrev: () => void;
  onNext: () => void;
  onTogglePlay: () => void;
  onCycleSpeed: () => void;
  onSelectVoice: (voice: VoiceOption | null) => void;
}

function formatSpeed(speed: SpeechSpeed): string {
  return `${speed}×`;
}

export function AudioControls({
  isPlaying,
  canPrev,
  canNext,
  speechAvailable,
  speed,
  voices,
  selectedVoice,
  onPrev,
  onNext,
  onTogglePlay,
  onCycleSpeed,
  onSelectVoice,
}: AudioControlsProps): React.JSX.Element {
  const [voiceModalOpen, setVoiceModalOpen] = useState(false);

  const voiceLabel = selectedVoice
    ? `${selectedVoice.name} (${selectedVoice.language})`
    : 'Auto (sa-IN / hi-IN)';

  return (
    <View style={styles.container}>
      {!speechAvailable ? (
        <View style={styles.unavailableBanner}>
          <Text style={styles.unavailableText}>
            Audio isn't available on this device. You can still read the verses.
          </Text>
        </View>
      ) : null}

      <View style={styles.selectorsRow}>
        <Pressable
          onPress={() => setVoiceModalOpen(true)}
          disabled={!speechAvailable}
          style={({ pressed }) => [
            styles.selectorButton,
            !speechAvailable && styles.disabledControl,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Select voice, current ${voiceLabel}`}
        >
          <Ionicons
            name="volume-medium-outline"
            size={16}
            color={COLORS.secondaryText}
          />
          <Text style={styles.selectorText} numberOfLines={1}>
            {voiceLabel}
          </Text>
        </Pressable>

        <Pressable
          onPress={onCycleSpeed}
          disabled={!speechAvailable}
          style={({ pressed }) => [
            styles.speedButton,
            !speechAvailable && styles.disabledControl,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`Speech speed ${formatSpeed(speed)}, tap to change`}
        >
          <Text style={styles.speedText}>{formatSpeed(speed)}</Text>
        </Pressable>
      </View>

      <View style={styles.transportRow}>
        <Pressable
          onPress={onPrev}
          disabled={!canPrev}
          style={({ pressed }) => [
            styles.navButton,
            !canPrev && styles.disabledControl,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Previous verse"
        >
          <Ionicons
            name="chevron-back"
            size={26}
            color={COLORS.secondaryText}
          />
        </Pressable>

        <Pressable
          onPress={onTogglePlay}
          disabled={!speechAvailable}
          style={({ pressed }) => [
            styles.playButton,
            !speechAvailable && styles.disabledControl,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={isPlaying ? 'Pause audio' : 'Play audio'}
        >
          <Ionicons
            name={isPlaying ? 'pause' : 'play'}
            size={28}
            color={COLORS.white}
          />
        </Pressable>

        <Pressable
          onPress={onNext}
          disabled={!canNext}
          style={({ pressed }) => [
            styles.navButton,
            !canNext && styles.disabledControl,
            pressed && styles.pressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Next verse"
        >
          <Ionicons
            name="chevron-forward"
            size={26}
            color={COLORS.secondaryText}
          />
        </Pressable>
      </View>

      <Modal
        visible={voiceModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setVoiceModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Choose Speech Voice</Text>
            <Text style={styles.modalSubtitle}>
              Prefers Sanskrit (sa-IN) with Hindi (hi-IN) fallback.
            </Text>

            <Pressable
              onPress={() => {
                onSelectVoice(null);
                setVoiceModalOpen(false);
              }}
              style={({ pressed }) => [
                styles.voiceOption,
                selectedVoice === null && styles.voiceOptionActive,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
            >
              <Text style={styles.voiceName}>Auto (sa-IN → hi-IN)</Text>
              <Text style={styles.voiceLang}>Recommended</Text>
            </Pressable>

            <FlatList
              data={voices}
              keyExtractor={(item) => item.identifier}
              style={styles.voiceList}
              ListEmptyComponent={
                <Text style={styles.emptyVoices}>
                  No individual voices reported by this device. Auto mode will use system defaults.
                </Text>
              }
              renderItem={({ item }) => {
                const isSelected = selectedVoice?.identifier === item.identifier;
                return (
                  <Pressable
                    onPress={() => {
                      onSelectVoice(item);
                      setVoiceModalOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.voiceOption,
                      isSelected && styles.voiceOptionActive,
                      pressed && styles.pressed,
                    ]}
                    accessibilityRole="button"
                  >
                    <Text style={styles.voiceName}>{item.name}</Text>
                    <Text style={styles.voiceLang}>{item.language}</Text>
                  </Pressable>
                );
              }}
            />

            <Pressable
              onPress={() => setVoiceModalOpen(false)}
              style={({ pressed }) => [
                styles.closeButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Close voice picker"
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

export function getNextSpeed(current: SpeechSpeed): SpeechSpeed {
  const index = SPEED_OPTIONS.indexOf(current);
  const nextIndex = (index + 1) % SPEED_OPTIONS.length;
  return SPEED_OPTIONS[nextIndex];
}

const styles = StyleSheet.create({
  container: {
    gap: SPACING.sm + 2,
  },
  unavailableBanner: {
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.sm,
    paddingHorizontal: SPACING.md,
    paddingVertical: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  unavailableText: {
    fontSize: 13,
    color: COLORS.secondaryText,
    textAlign: 'center',
  },
  selectorsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  selectorButton: {
    flex: 1,
    minHeight: SPACING.minTouchTarget,
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.pill,
    paddingHorizontal: SPACING.md,
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  selectorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  speedButton: {
    minHeight: SPACING.minTouchTarget,
    minWidth: 62,
    paddingHorizontal: SPACING.md,
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  speedText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  transportRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.lg,
  },
  navButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.cardCream,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: COLORS.highlight,
    shadowColor: '#2A1606',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  disabledControl: {
    opacity: 0.45,
  },
  pressed: {
    opacity: 0.82,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: COLORS.overlayDark,
    justifyContent: 'center',
    padding: SPACING.lg,
  },
  modalCard: {
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    maxHeight: '75%',
  },
  modalTitle: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.bodyText,
  },
  modalSubtitle: {
    fontSize: 13,
    color: COLORS.mutedText,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  voiceList: {
    maxHeight: 280,
  },
  voiceOption: {
    minHeight: SPACING.minTouchTarget,
    paddingVertical: SPACING.sm + 2,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.sm,
    marginBottom: SPACING.xs + 2,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.white,
  },
  voiceOptionActive: {
    borderColor: COLORS.accent,
    backgroundColor: 'rgba(232, 135, 30, 0.14)',
  },
  voiceName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.bodyText,
  },
  voiceLang: {
    fontSize: 12,
    color: COLORS.mutedText,
    marginTop: 2,
  },
  emptyVoices: {
    fontSize: 13,
    color: COLORS.mutedText,
    paddingVertical: SPACING.md,
    textAlign: 'center',
  },
  closeButton: {
    minHeight: SPACING.minTouchTarget,
    marginTop: SPACING.md,
    backgroundColor: COLORS.secondaryText,
    borderRadius: RADII.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
});
