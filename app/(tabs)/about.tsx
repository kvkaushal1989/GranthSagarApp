import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WatermarkBackground } from '../../src/components/WatermarkBackground';
import { COLORS, FONTS, RADII, SPACING } from '../../src/theme';

interface InfoSectionProps {
  title: string;
  body: string;
}

function InfoSection({ title, body }: InfoSectionProps): React.JSX.Element {
  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardBody}>{body}</Text>
    </View>
  );
}

export default function AboutScreen(): React.JSX.Element {
  const insets = useSafeAreaInsets();

  return (
    <WatermarkBackground>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + SPACING.md,
            paddingBottom: insets.bottom + SPACING.lg,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.heading}>About GranthSagarApp</Text>
        <Text style={styles.subheading}>
          Read and listen to sacred verses, one verse at a time.
        </Text>

        <InfoSection
          title="What GranthSagarApp Is"
          body="GranthSagarApp is a distraction-free scripture reader for the four Vedas, the Ramayana, the Mahabharata, and the Shiv Puran. Each text is packaged separately and loaded only when you open it, with full scanned PDF editions available alongside verse-by-verse reading."
        />

        <InfoSection
          title="How Audio Recitation Works"
          body="Audio uses your device's built-in text-to-speech engine via Expo Speech. It prefers Sanskrit (sa-IN) voices and automatically falls back to Hindi (hi-IN) when Sanskrit voices are unavailable. You can choose a voice, adjust playback speed (0.7× to 1.2×), and let recitation advance smoothly verse by verse."
        />

        <InfoSection
          title="Your Privacy & Reading Progress"
          body="Your current section and verse for each scripture stay strictly on your device using local storage. Nothing is uploaded or shared."
        />

        <InfoSection
          title="Public-Domain Texts & Review"
          body="All included verses and English renderings are drawn from public-domain translations—including Ralph T.H. Griffith's translations of the Vedas, Manmatha Nath Dutt's Ramayana, and Kisari Mohan Ganguli's Mahabharata. The sample selections and alignments are currently marked for review by a Sanskrit scholar."
        />
      </ScrollView>
    </WatermarkBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: SPACING.md,
  },
  heading: {
    fontFamily: FONTS.heading,
    fontSize: 30,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  subheading: {
    fontSize: 15,
    color: COLORS.bodyText,
    marginTop: 4,
    marginBottom: SPACING.md,
  },
  card: {
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.md,
    padding: SPACING.md + 2,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#2A1606',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 3,
  },
  cardTitle: {
    fontFamily: FONTS.heading,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.secondaryText,
    marginBottom: SPACING.xs + 2,
  },
  cardBody: {
    fontSize: 14,
    lineHeight: 22,
    color: COLORS.bodyText,
  },
});
