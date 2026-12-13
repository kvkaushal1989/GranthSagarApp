import React from 'react';
import { StyleSheet, View } from 'react-native';
import { COLORS, RADII } from '../theme';

interface ProgressBarProps {
  progress: number;
  height?: number;
  trackColor?: string;
  fillColor?: string;
  accessibilityLabel?: string;
}

export function ProgressBar({
  progress,
  height = 6,
  trackColor = 'rgba(90, 26, 12, 0.14)',
  fillColor = COLORS.accent,
  accessibilityLabel,
}: ProgressBarProps): React.JSX.Element {
  const clamped = Math.max(0, Math.min(1, Number.isFinite(progress) ? progress : 0));

  return (
    <View
      style={[
        styles.track,
        {
          height,
          borderRadius: RADII.pill,
          backgroundColor: trackColor,
        },
      ]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{
        min: 0,
        max: 100,
        now: Math.round(clamped * 100),
      }}
    >
      <View
        style={[
          styles.fill,
          {
            width: `${clamped * 100}%`,
            borderRadius: RADII.pill,
            backgroundColor: fillColor,
          },
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
