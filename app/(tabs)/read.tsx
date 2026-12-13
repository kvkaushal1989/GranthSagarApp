import React from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { WatermarkBackground } from '../../src/components/WatermarkBackground';
import { useProgress } from '../../src/storage/ProgressContext';
import { COLORS, SPACING } from '../../src/theme';

export default function ReadTabScreen(): React.JSX.Element {
  const { lastBookId, progressByBook, isLoading } = useProgress();

  if (isLoading) {
    return (
      <WatermarkBackground>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={COLORS.secondaryText} />
          <Text style={styles.loadingText}>Restoring your last place...</Text>
        </View>
      </WatermarkBackground>
    );
  }

  if (lastBookId) {
    const sectionIndex = progressByBook[lastBookId]?.sectionIndex ?? 0;
    return <Redirect href={`/reader/${lastBookId}/${sectionIndex}`} />;
  }

  return <Redirect href="/(tabs)" />;
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  loadingText: {
    fontSize: 15,
    color: COLORS.secondaryText,
  },
});
