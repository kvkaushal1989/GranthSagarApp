import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { COLORS, FONTS, RADII, SPACING } from '../theme';
import type { Verse } from '../types';

interface VerseCardProps {
  verse: Verse;
  position: number;
  total: number;
  verseKey: string;
  direction: 1 | -1;
}

export function VerseCard({
  verse,
  position,
  total,
  verseKey,
  direction,
}: VerseCardProps): React.JSX.Element {
  const [showMeaning, setShowMeaning] = useState(false);
  const [reduceMotion, setReduceMotion] = useState(false);
  const isFirstRender = useRef(true);

  const flipAngle = useSharedValue(0);
  const opacity = useSharedValue(1);

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .then((enabled) => {
        if (active) {
          setReduceMotion(enabled);
        }
      })
      .catch(() => {
        // Default to standard motion when query fails.
      });

    const subscription = AccessibilityInfo.addEventListener(
      'reduceMotionChanged',
      (enabled) => {
        setReduceMotion(enabled);
      }
    );

    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  useEffect(() => {
    setShowMeaning(false);

    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (reduceMotion) {
      flipAngle.value = 0;
      opacity.value = 0;
      opacity.value = withTiming(1, {
        duration: 220,
        easing: Easing.out(Easing.ease),
      });
      return;
    }

    flipAngle.value = direction > 0 ? 85 : -85;
    opacity.value = 0.35;
    flipAngle.value = withTiming(0, {
      duration: 320,
      easing: Easing.out(Easing.cubic),
    });
    opacity.value = withTiming(1, {
      duration: 240,
      easing: Easing.out(Easing.ease),
    });
  }, [verseKey, direction, reduceMotion, flipAngle, opacity]);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      { perspective: 1000 },
      { rotateY: `${flipAngle.value}deg` },
    ],
  }));

  return (
    <Animated.View
      style={[styles.card, animatedStyle]}
      accessibilityLiveRegion="polite"
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <Text style={styles.reference}>
          {verse.ref} · {position} / {total}
        </Text>

        <Text style={styles.devanagari}>{verse.sa}</Text>

        <Text style={styles.transliteration}>{verse.tr}</Text>

        <Pressable
          onPress={() => setShowMeaning((prev) => !prev)}
          style={({ pressed }) => [
            styles.meaningButton,
            pressed && styles.meaningButtonPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={showMeaning ? 'Hide meaning' : 'Show meaning'}
        >
          <Text style={styles.meaningButtonText}>
            {showMeaning ? 'Hide meaning' : 'Show meaning'}
          </Text>
        </Pressable>

        {showMeaning ? (
          <View style={styles.meaningContainer}>
            <View style={styles.dashedDivider} />
            <Text style={styles.meaningText}>{verse.en}</Text>
          </View>
        ) : null}
      </ScrollView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#2A1606',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 6,
    overflow: 'hidden',
  },
  scrollContent: {
    paddingHorizontal: SPACING.lg,
    paddingVertical: SPACING.lg,
    alignItems: 'center',
    flexGrow: 1,
    justifyContent: 'center',
  },
  reference: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.1,
    color: COLORS.secondaryText,
    textTransform: 'uppercase',
    marginBottom: SPACING.md,
  },
  devanagari: {
    fontFamily: FONTS.devanagari,
    fontSize: 22,
    lineHeight: 38,
    color: COLORS.bodyText,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  transliteration: {
    fontFamily: FONTS.heading,
    fontSize: 15,
    lineHeight: 23,
    fontStyle: 'italic',
    color: COLORS.secondaryText,
    textAlign: 'center',
    marginBottom: SPACING.lg,
  },
  meaningButton: {
    minHeight: SPACING.minTouchTarget,
    minWidth: 140,
    paddingHorizontal: SPACING.lg,
    paddingVertical: 10,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(232, 135, 30, 0.16)',
    borderWidth: 1,
    borderColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  meaningButtonPressed: {
    opacity: 0.8,
  },
  meaningButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  meaningContainer: {
    width: '100%',
    marginTop: SPACING.md,
  },
  dashedDivider: {
    width: '100%',
    borderBottomWidth: 1,
    borderStyle: 'dashed',
    borderColor: COLORS.dividerDashed,
    marginBottom: SPACING.md,
  },
  meaningText: {
    fontSize: 15,
    lineHeight: 23,
    color: COLORS.bodyText,
    textAlign: 'center',
  },
});
