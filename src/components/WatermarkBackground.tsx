import React from 'react';
import {
  Image,
  StyleSheet,
  View,
  type ImageSourcePropType,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Circle, G, Path } from 'react-native-svg';
import { COLORS, GRADIENT_COLORS, GRADIENT_LOCATIONS } from '../theme';

interface WatermarkBackgroundProps {
  imageSource?: ImageSourcePropType;
  children?: React.ReactNode;
}

function OmEmblem(): React.JSX.Element {
  return (
    <Svg
      width={280}
      height={280}
      viewBox="0 0 240 240"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    >
      <Circle
        cx="120"
        cy="120"
        r="108"
        stroke={COLORS.secondaryText}
        strokeWidth="2.5"
        strokeDasharray="6 6"
        fill="none"
      />
      <Circle
        cx="120"
        cy="120"
        r="94"
        stroke={COLORS.secondaryText}
        strokeWidth="1.5"
        fill="none"
      />
      <G fill={COLORS.secondaryText}>
        {/* Bindu (dot) */}
        <Circle cx="136" cy="54" r="7" />
        {/* Chandrabindu (crescent) */}
        <Path d="M104 68 C118 82, 154 82, 168 68 C154 75, 118 75, 104 68 Z" />
        {/* Upper and lower curves of Om */}
        <Path
          d="M72 95 C88 76, 118 78, 120 98 C122 112, 106 122, 92 122 C112 124, 128 138, 124 160 C120 180, 96 190, 74 180 C60 174, 52 162, 54 150 C62 162, 76 168, 90 166 C104 164, 110 154, 108 144 C106 134, 94 128, 78 128 L78 116 C94 116, 104 108, 104 99 C104 91, 90 88, 78 99 Z"
        />
        {/* Right-hand tail of Om */}
        <Path
          d="M116 126 C130 118, 146 116, 158 122 C172 130, 178 146, 172 164 C166 180, 148 186, 134 176 C126 170, 126 158, 134 154 C134 164, 142 168, 152 164 C162 160, 164 146, 156 138 C148 130, 132 130, 118 138 Z"
        />
      </G>
    </Svg>
  );
}

export function WatermarkBackground({
  imageSource,
  children,
}: WatermarkBackgroundProps): React.JSX.Element {
  return (
    <View style={styles.root}>
      <LinearGradient
        colors={[...GRADIENT_COLORS]}
        locations={[...GRADIENT_LOCATIONS]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.watermarkLayer} pointerEvents="none">
        {imageSource ? (
          <Image
            source={imageSource}
            style={styles.watermarkImage}
            resizeMode="cover"
          />
        ) : (
          <OmEmblem />
        )}
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: COLORS.gradientTop,
  },
  watermarkLayer: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.13,
  },
  watermarkImage: {
    width: '100%',
    height: '100%',
  },
  content: {
    flex: 1,
  },
});
