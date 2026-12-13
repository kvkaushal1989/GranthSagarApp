import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { isBookId, loadBookById } from '../../src/books/loaders';
import { getBookMeta } from '../../src/books/registry';
import { SectionCard } from '../../src/components/SectionCard';
import { WatermarkBackground } from '../../src/components/WatermarkBackground';
import { useProgress } from '../../src/storage/ProgressContext';
import { COLORS, FONTS, RADII, SPACING } from '../../src/theme';
import type { Book } from '../../src/types';

export default function BookSectionsScreen(): React.JSX.Element {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { progressByBook, getSavedVerseForSection } = useProgress();

  const bookIdParam = typeof id === 'string' ? id : '';
  const meta = getBookMeta(bookIdParam);

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadFailed, setLoadFailed] = useState<boolean>(false);

  const fetchBook = useCallback(async () => {
    if (!isBookId(bookIdParam)) {
      setBook(null);
      setLoadFailed(true);
      setLoading(false);
      return;
    }

    setLoading(true);
    setLoadFailed(false);
    try {
      const loaded = await loadBookById(bookIdParam);
      setBook(loaded);
    } catch {
      setBook(null);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [bookIdParam]);

  useEffect(() => {
    void fetchBook();
  }, [fetchBook]);

  const bookProgress = isBookId(bookIdParam)
    ? progressByBook[bookIdParam]
    : undefined;
  const pdfDocs = meta?.pdfDocs ?? [];

  return (
    <WatermarkBackground imageSource={book?.watermark}>
      <View style={[styles.container, { paddingTop: insets.top + SPACING.sm }]}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Back to Library"
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={COLORS.secondaryText}
            />
          </Pressable>

          <View style={styles.headerText}>
            <Text style={styles.title}>{meta?.title ?? 'Scripture'}</Text>
            {meta ? (
              <Text style={styles.subtitle}>
                {meta.sub} · {meta.deity}
              </Text>
            ) : null}
          </View>
        </View>

        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={COLORS.secondaryText} />
            <Text style={styles.stateMessage}>Loading sections...</Text>
          </View>
        ) : loadFailed || !book || !meta ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>Unable to open this text</Text>
            <Text style={styles.stateBody}>
              Please check that the text is available and try again.
            </Text>
            <Pressable
              onPress={() => void fetchBook()}
              style={({ pressed }) => [
                styles.retryButton,
                pressed && styles.pressed,
              ]}
              accessibilityRole="button"
              accessibilityLabel="Try again"
            >
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={book.sections}
            keyExtractor={(item, index) => `${book.id}-${index}-${item.title}`}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: insets.bottom + SPACING.lg },
            ]}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => {
              const isStarted =
                bookProgress?.startedSections.includes(index) ?? false;
              const savedVerse = getSavedVerseForSection(book.id, index);
              return (
                <SectionCard
                  index={index}
                  title={item.title}
                  sectionLabel={meta.sectionLabel}
                  verseCount={item.verses.length}
                  isStarted={isStarted}
                  savedVerseIndex={isStarted ? savedVerse : undefined}
                  onPress={() => router.push(`/reader/${book.id}/${index}`)}
                />
              );
            }}
            ListHeaderComponent={
              pdfDocs.length > 0 ? (
                <View style={styles.pdfSection}>
                  <Text style={styles.groupHeading}>Original Scanned PDF</Text>
                  {pdfDocs.map((doc) => (
                    <Pressable
                      key={doc.id}
                      onPress={() =>
                        router.push({
                          pathname: '/pdf/[bookId]',
                          params: { bookId: book.id, doc: doc.id },
                        })
                      }
                      style={({ pressed }) => [
                        styles.pdfCard,
                        pressed && styles.pressed,
                      ]}
                      accessibilityRole="button"
                      accessibilityLabel={`Read ${doc.title} PDF`}
                    >
                      <View style={styles.pdfIconBadge}>
                        <Ionicons
                          name="document-text-outline"
                          size={22}
                          color={COLORS.secondaryText}
                        />
                      </View>
                      <View style={styles.pdfInfo}>
                        <Text style={styles.pdfTitle}>{doc.title}</Text>
                        <Text style={styles.pdfMeta}>
                          {doc.pages} pages · {doc.sizeLabel}
                        </Text>
                      </View>
                      <View style={styles.pdfActionPill}>
                        <Text style={styles.pdfActionText}>Read PDF</Text>
                      </View>
                    </Pressable>
                  ))}
                  {book.sections.length > 0 ? (
                    <Text style={styles.groupHeading}>Verse Sections</Text>
                  ) : null}
                </View>
              ) : null
            }
            ListEmptyComponent={
              pdfDocs.length > 0 ? null : (
                <View style={styles.stateCard}>
                  <Text style={styles.stateTitle}>No sections available</Text>
                  <Text style={styles.stateBody}>
                    This scripture currently has no sections to display.
                  </Text>
                </View>
              )
            }
          />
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
    marginBottom: SPACING.md,
  },
  backButton: {
    width: SPACING.minTouchTarget,
    height: SPACING.minTouchTarget,
    borderRadius: 22,
    backgroundColor: COLORS.cardCream,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  pressed: {
    opacity: 0.82,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontFamily: FONTS.heading,
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  subtitle: {
    fontFamily: FONTS.devanagari,
    fontSize: 15,
    color: COLORS.bodyText,
  },
  listContent: {
    paddingTop: SPACING.xs,
  },
  centerState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: SPACING.sm,
  },
  stateMessage: {
    fontSize: 15,
    color: COLORS.secondaryText,
  },
  stateCard: {
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.lg,
    padding: SPACING.lg,
    alignItems: 'center',
    marginTop: SPACING.lg,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  stateTitle: {
    fontFamily: FONTS.heading,
    fontSize: 19,
    fontWeight: '700',
    color: COLORS.bodyText,
    marginBottom: SPACING.xs + 2,
  },
  stateBody: {
    fontSize: 14,
    lineHeight: 20,
    color: COLORS.mutedText,
    textAlign: 'center',
    marginBottom: SPACING.md,
  },
  retryButton: {
    minHeight: SPACING.minTouchTarget,
    paddingHorizontal: SPACING.lg,
    borderRadius: RADII.pill,
    backgroundColor: COLORS.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
  retryText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.white,
  },
  pdfSection: {
    marginBottom: SPACING.xs,
  },
  groupHeading: {
    fontFamily: FONTS.heading,
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.secondaryText,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: SPACING.sm,
    marginTop: SPACING.xs,
  },
  pdfCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: SPACING.md,
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.md,
    padding: SPACING.md,
    marginBottom: SPACING.sm + 4,
    minHeight: SPACING.minTouchTarget + 16,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
    shadowColor: '#2A1606',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.14,
    shadowRadius: 6,
    elevation: 3,
  },
  pdfIconBadge: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(232, 135, 30, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pdfInfo: {
    flex: 1,
  },
  pdfTitle: {
    fontFamily: FONTS.heading,
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.bodyText,
  },
  pdfMeta: {
    fontSize: 13,
    color: COLORS.mutedText,
    marginTop: 2,
  },
  pdfActionPill: {
    backgroundColor: COLORS.secondaryText,
    borderRadius: RADII.pill,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  pdfActionText: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.white,
  },
});
