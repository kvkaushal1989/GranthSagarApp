import React, { useMemo, useRef } from 'react';
import {
  Animated,
  Pressable,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { COLORS, FONTS, RADII, SPACING } from '../theme';
import type { BookMeta, BookProgress } from '../types';
import { ProgressBar } from './ProgressBar';

interface BookCardProps {
  book: BookMeta;
  progress?: BookProgress;
  onPress: () => void;
}

export function BookCard({
  book,
  progress,
  onPress,
}: BookCardProps): React.JSX.Element {
  const tiltX = useRef(new Animated.Value(0)).current;
  const tiltY = useRef(new Animated.Value(0)).current;
  const cardSize = useRef({ width: 320, height: 140 });

  const handleLayout = (event: LayoutChangeEvent): void => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      cardSize.current = { width, height };
    }
  };

  const updateTilt = (x: number, y: number): void => {
    const { width, height } = cardSize.current;
    const normX = Math.max(-1, Math.min(1, ((x / width) - 0.5) * 2));
    const normY = Math.max(-1, Math.min(1, ((y / height) - 0.5) * 2));
    tiltX.setValue(normY);
    tiltY.setValue(normX);
  };

  const resetTilt = (): void => {
    Animated.parallel([
      Animated.spring(tiltX, {
        toValue: 0,
        useNativeDriver: true,
        tension: 120,
        friction: 10,
      }),
      Animated.spring(tiltY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 120,
        friction: 10,
      }),
    ]).start();
  };

  const tiltGesture = useMemo(
    () =>
      Gesture.Manual()
        .runOnJS(true)
        .onTouchesDown((event) => {
          const touch = event.allTouches[0];
          if (touch) {
            updateTilt(touch.x, touch.y);
          }
        })
        .onTouchesMove((event) => {
          const touch = event.allTouches[0];
          if (touch) {
            updateTilt(touch.x, touch.y);
          }
        })
        .onTouchesUp(() => {
          resetTilt();
        })
        .onTouchesCancelled(() => {
          resetTilt();
        }),
    []
  );

  const rotateX = tiltX.interpolate({
    inputRange: [-1, 1],
    outputRange: ['10deg', '-10deg'],
    extrapolate: 'clamp',
  });

  const rotateY = tiltY.interpolate({
    inputRange: [-1, 1],
    outputRange: ['-10deg', '10deg'],
    extrapolate: 'clamp',
  });

  const startedCount = progress?.startedSections.length ?? 0;
  const progressValue =
    startedCount > 0 ? Math.min(1, Math.max(0.15, startedCount / 3)) : 0;
  const pdfCount = book.pdfDocs?.length ?? 0;

  return (
    <GestureDetector gesture={tiltGesture}>
      <Animated.View
        onLayout={handleLayout}
        style={[
          styles.animatedWrapper,
          {
            transform: [{ perspective: 800 }, { rotateX }, { rotateY }],
          },
        ]}
      >
        <Pressable
          onPress={onPress}
          style={({ pressed }) => [
            styles.card,
            pressed && styles.cardPressed,
          ]}
          accessibilityRole="button"
          accessibilityLabel={`${book.title}, ${book.deity}`}
          accessibilityHint={
            progress
              ? `Continue: section ${progress.sectionIndex + 1}`
              : `Open ${book.title} sections`
          }
        >
          <View style={styles.headerRow}>
            <View style={styles.titleBlock}>
              <Text style={styles.title}>{book.title}</Text>
              <Text style={styles.subtitle}>{book.sub}</Text>
            </View>
            <View style={styles.deityBadge}>
              <Text style={styles.deityText}>{book.deity}</Text>
            </View>
          </View>

          <View style={styles.metaRow}>
            <Text style={styles.sectionLabel}>
              {pdfCount > 0
                ? `${book.sectionLabel} · ${pdfCount === 1 ? 'PDF included' : `${pdfCount} PDFs included`}`
                : `Organized by ${book.sectionLabel}`}
            </Text>
            {progress ? (
              <Text style={styles.continueText}>
                Continue: section {progress.sectionIndex + 1}
              </Text>
            ) : null}
          </View>

          <View style={styles.progressContainer}>
            <ProgressBar
              progress={progressValue}
              height={6}
              accessibilityLabel={`${book.title} reading progress`}
            />
          </View>
        </Pressable>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  animatedWrapper: {
    marginBottom: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.lg,
    padding: SPACING.md + 2,
    minHeight: SPACING.minTouchTarget,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#2A1606',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.18,
    shadowRadius: 10,
    elevation: 5,
  },
  cardPressed: {
    opacity: 0.94,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: SPACING.sm,
  },
  titleBlock: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.bodyText,
  },
  subtitle: {
    fontFamily: FONTS.devanagari,
    fontSize: 16,
    color: COLORS.secondaryText,
    marginTop: 2,
  },
  deityBadge: {
    backgroundColor: 'rgba(232, 135, 30, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(232, 135, 30, 0.35)',
    borderRadius: RADII.pill,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  deityText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: SPACING.xs,
    marginTop: SPACING.sm + 4,
  },
  sectionLabel: {
    fontSize: 13,
    color: COLORS.mutedText,
  },
  continueText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  progressContainer: {
    marginTop: SPACING.sm + 2,
  },
});
