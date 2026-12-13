import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { COLORS, FONTS, RADII, SPACING } from '../theme';
import type { SectionLabel } from '../types';

interface SectionCardProps {
  index: number;
  title: string;
  sectionLabel: SectionLabel;
  verseCount: number;
  isStarted: boolean;
  savedVerseIndex?: number;
  onPress: () => void;
}

export function SectionCard({
  index,
  title,
  sectionLabel,
  verseCount,
  isStarted,
  savedVerseIndex,
  onPress,
}: SectionCardProps): React.JSX.Element {
  const verseWord = verseCount === 1 ? 'verse' : 'verses';

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}
      accessibilityRole="button"
      accessibilityLabel={`${sectionLabel} ${index + 1}: ${title}, ${verseCount} ${verseWord}${isStarted ? ', started' : ''}`}
    >
      <View style={styles.row}>
        <View style={styles.indexCircle}>
          <Text style={styles.indexText}>{index + 1}</Text>
        </View>
        <View style={styles.textBlock}>
          <Text style={styles.title}>{title}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.countText}>
              {verseCount} {verseWord}
            </Text>
            {isStarted ? (
              <Text style={styles.startedBadge}>
                ✓ started
                {typeof savedVerseIndex === 'number' && verseCount > 0
                  ? ` · verse ${Math.min(savedVerseIndex + 1, verseCount)}`
                  : ''}
              </Text>
            ) : null}
          </View>
        </View>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm + 4,
    minHeight: SPACING.minTouchTarget + 16,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#2A1606',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 3,
  },
  cardPressed: {
    opacity: 0.92,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
  },
  indexCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: COLORS.highlight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  indexText: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  textBlock: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.bodyText,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginTop: 4,
  },
  countText: {
    fontSize: 13,
    color: COLORS.mutedText,
  },
  startedBadge: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.success,
  },
});
