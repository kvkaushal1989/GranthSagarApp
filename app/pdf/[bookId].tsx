import React, { useEffect, useMemo, useState } from 'react';
import {
  Linking,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getBookMeta } from '../../src/books/registry';
import { WatermarkBackground } from '../../src/components/WatermarkBackground';
import { COLORS, FONTS, RADII, SPACING } from '../../src/theme';

export default function PdfReaderScreen(): React.JSX.Element {
  const { bookId, doc } = useLocalSearchParams<{
    bookId?: string;
    doc?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const bookIdParam = typeof bookId === 'string' ? bookId : '';
  const meta = getBookMeta(bookIdParam);
  const pdfDocs = meta?.pdfDocs ?? [];

  const initialIndex = useMemo(() => {
    if (typeof doc !== 'string' || pdfDocs.length === 0) return 0;
    const byId = pdfDocs.findIndex((item) => item.id === doc);
    if (byId >= 0) return byId;
    const parsed = Number.parseInt(doc, 10);
    if (!Number.isNaN(parsed) && parsed >= 0 && parsed < pdfDocs.length) {
      return parsed;
    }
    return 0;
  }, [doc, pdfDocs]);

  const [selectedIndex, setSelectedIndex] = useState<number>(initialIndex);

  useEffect(() => {
    setSelectedIndex(initialIndex);
  }, [initialIndex]);

  const activeDoc = pdfDocs[selectedIndex] ?? pdfDocs[0];

  const handleOpenExternal = (): void => {
    if (!activeDoc) return;
    void Linking.openURL(activeDoc.publicPath);
  };

  return (
    <WatermarkBackground>
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + SPACING.sm,
            paddingBottom: insets.bottom + SPACING.sm,
          },
        ]}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.iconButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Back to scripture"
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={COLORS.secondaryText}
            />
          </Pressable>

          <View style={styles.headerTitles}>
            <Text style={styles.title} numberOfLines={1}>
              {activeDoc?.title ?? meta?.title ?? 'PDF Reader'}
            </Text>
            {activeDoc ? (
              <Text style={styles.subtitle} numberOfLines={1}>
                {activeDoc.pages} pages · {activeDoc.sizeLabel}
              </Text>
            ) : null}
          </View>

          {activeDoc ? (
            <Pressable
              onPress={handleOpenExternal}
              style={({ pressed }) => [
                styles.openTabButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Open PDF in new tab"
            >
              <Ionicons
                name="open-outline"
                size={18}
                color={COLORS.secondaryText}
              />
              <Text style={styles.openTabText}>Open</Text>
            </Pressable>
          ) : null}
        </View>

        {pdfDocs.length > 1 ? (
          <View style={styles.partTabs}>
            {pdfDocs.map((item, idx) => {
              const isActive = idx === selectedIndex;
              return (
                <Pressable
                  key={item.id}
                  onPress={() => setSelectedIndex(idx)}
                  style={({ pressed }) => [
                    styles.partTab,
                    isActive && styles.partTabActive,
                    pressed && styles.pressed,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={item.title}
                >
                  <Text
                    style={[
                      styles.partTabText,
                      isActive && styles.partTabTextActive,
                    ]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        ) : null}

        {!meta || !activeDoc ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>PDF not available</Text>
            <Text style={styles.emptyBody}>
              No scanned PDF document is attached to this scripture.
            </Text>
          </View>
        ) : Platform.OS === 'web' ? (
          <View style={styles.viewerFrame}>
            {React.createElement('iframe', {
              key: activeDoc.id,
              src: activeDoc.publicPath,
              title: activeDoc.title,
              style: {
                width: '100%',
                height: '100%',
                border: 'none',
                borderRadius: RADII.md,
                backgroundColor: COLORS.cardCream,
              },
            })}
          </View>
        ) : (
          <View style={styles.emptyCard}>
            <Ionicons
              name="document-text-outline"
              size={40}
              color={COLORS.secondaryText}
            />
            <Text style={styles.emptyTitle}>{activeDoc.title}</Text>
            <Text style={styles.emptyBody}>
              {activeDoc.pages} scanned pages ({activeDoc.sizeLabel}). Open with
              your device PDF viewer to read.
            </Text>
            <Pressable
              onPress={handleOpenExternal}
              style={({ pressed }) => [
                styles.primaryButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel={`Open ${activeDoc.title}`}
            >
              <Text style={styles.primaryButtonText}>Open PDF</Text>
            </Pressable>
          </View>
        )}
      </View>
    </WatermarkBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: SPACING.md,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.sm + 4,
    marginBottom: SPACING.sm + 2,
  },
  iconButton: {
    width: SPACING.minTouchTarget,
    height: SPACING.minTouchTarget,
    borderRadius: 22,
    backgroundColor: COLORS.cardCream,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  openTabButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: SPACING.minTouchTarget,
    paddingHorizontal: 14,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.cardCream,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  openTabText: {
    fontSize: 13,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  pressed: {
    opacity: 0.85,
  },
  headerTitles: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.bodyText,
    marginTop: 1,
  },
  partTabs: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SPACING.sm,
    marginBottom: SPACING.sm + 2,
  },
  partTab: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.cardCream,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  partTabActive: {
    backgroundColor: COLORS.secondaryText,
    borderColor: COLORS.secondaryText,
  },
  partTabText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.secondaryText,
  },
  partTabTextActive: {
    color: COLORS.white,
  },
  viewerFrame: {
    flex: 1,
    borderRadius: RADII.md,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    backgroundColor: COLORS.cardCream,
  },
  emptyCard: {
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    gap: SPACING.sm,
  },
  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.bodyText,
    textAlign: 'center',
  },
  emptyBody: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.mutedText,
    textAlign: 'center',
  },
  primaryButton: {
    minHeight: SPACING.minTouchTarget,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: SPACING.xs,
  },
  primaryButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
});
