import React, { useCallback } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BOOK_REGISTRY } from '../../src/books/registry';
import { BookCard } from '../../src/components/BookCard';
import { WatermarkBackground } from '../../src/components/WatermarkBackground';
import { useProgress } from '../../src/storage/ProgressContext';
import { COLORS, FONTS, RADII, SPACING } from '../../src/theme';
import type { BookMeta } from '../../src/types';

export default function LibraryScreen(): React.JSX.Element {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const {
    progressByBook,
    hasAnyProgress,
    hintSeen,
    isLoading,
    storageError,
    dismissHint,
  } = useProgress();

  const handleOpenBook = useCallback(
    (book: BookMeta) => {
      dismissHint();
      router.push(`/book/${book.id}`);
    },
    [dismissHint, router]
  );

  const showFirstLaunchHint = !isLoading && !hintSeen && !hasAnyProgress;

  return (
    <WatermarkBackground>
      <View style={[styles.container, { paddingTop: insets.top + SPACING.md }]}>
        <View style={styles.header}>
          <Text style={styles.appTitle}>GranthSagarApp</Text>
          <Text style={styles.appSubtitle}>Sacred Scriptures</Text>
          {showFirstLaunchHint ? (
            <Text style={styles.hintText}>Choose a text to begin.</Text>
          ) : null}
        </View>

        {storageError ? (
          <View style={styles.warningBanner}>
            <Text style={styles.warningText}>
              Reading progress could not be loaded from this device, but you can still read freely.
            </Text>
          </View>
        ) : null}

        {isLoading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={COLORS.secondaryText} />
            <Text style={styles.stateText}>Preparing your library...</Text>
          </View>
        ) : (
          <FlatList
            data={BOOK_REGISTRY}
            keyExtractor={(item) => item.id}
            contentContainerStyle={[
              styles.listContent,
              { paddingBottom: insets.bottom + SPACING.lg },
            ]}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => (
              <BookCard
                book={item}
                progress={progressByBook[item.id]}
                onPress={() => handleOpenBook(item)}
              />
            )}
            ListEmptyComponent={
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>No scriptures available</Text>
                <Text style={styles.emptyBody}>
                  No texts are registered in the library yet.
                </Text>
              </View>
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
    marginBottom: SPACING.md,
  },
  appTitle: {
    fontFamily: FONTS.heading,
    fontSize: 32,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  appSubtitle: {
    fontSize: 15,
    color: COLORS.bodyText,
    marginTop: 2,
  },
  hintText: {
    marginTop: SPACING.sm,
    fontSize: 14,
    fontWeight: '600',
    fontStyle: 'italic',
    color: COLORS.secondaryText,
  },
  warningBanner: {
    backgroundColor: COLORS.errorBg,
    borderRadius: RADII.sm,
    padding: SPACING.sm + 4,
    marginBottom: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.cardBorder,
  },
  warningText: {
    fontSize: 13,
    color: COLORS.secondaryText,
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
  stateText: {
    fontSize: 15,
    color: COLORS.secondaryText,
  },
  emptyCard: {
    backgroundColor: COLORS.cardCream,
    borderRadius: RADII.md,
    padding: SPACING.lg,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: FONTS.heading,
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.bodyText,
    marginBottom: SPACING.xs,
  },
  emptyBody: {
    fontSize: 14,
    color: COLORS.mutedText,
    textAlign: 'center',
  },
});
