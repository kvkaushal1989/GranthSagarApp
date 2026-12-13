import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect, useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import { Ionicons } from '@expo/vector-icons';
import {
  getPreferredVoices,
  speakVerse,
  stopSpeech,
  type SpeechSpeed,
  type VoiceOption,
} from '../../../src/audio/speech';
import { isBookId, loadBookById } from '../../../src/books/loaders';
import { getBookMeta } from '../../../src/books/registry';
import {
  AudioControls,
  getNextSpeed,
} from '../../../src/components/AudioControls';
import { ProgressBar } from '../../../src/components/ProgressBar';
import { VerseCard } from '../../../src/components/VerseCard';
import { WatermarkBackground } from '../../../src/components/WatermarkBackground';
import { useProgress } from '../../../src/storage/ProgressContext';
import { COLORS, FONTS, RADII, SPACING } from '../../../src/theme';
import type { Book } from '../../../src/types';

export default function ReaderScreen(): React.JSX.Element {
  const { id, section } = useLocalSearchParams<{
    id?: string;
    section?: string;
  }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { recordProgress, getSavedVerseForSection } = useProgress();

  const bookIdParam = typeof id === 'string' ? id : '';
  const initialSectionParam = Number.parseInt(
    typeof section === 'string' ? section : '0',
    10
  );
  const initialSectionIndex = Number.isNaN(initialSectionParam)
    ? 0
    : Math.max(0, initialSectionParam);

  const meta = getBookMeta(bookIdParam);

  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [loadFailed, setLoadFailed] = useState<boolean>(false);

  const [sectionIdx, setSectionIdx] = useState<number>(initialSectionIndex);
  const [verseIdx, setVerseIdx] = useState<number>(0);
  const [direction, setDirection] = useState<1 | -1>(1);

  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speechAvailable, setSpeechAvailable] = useState<boolean>(true);
  const [speed, setSpeed] = useState<SpeechSpeed>(1);
  const [voices, setVoices] = useState<VoiceOption[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<VoiceOption | null>(null);

  const isPlayingRef = useRef<boolean>(false);
  const speechSessionRef = useRef<number>(0);
  const speedRef = useRef<SpeechSpeed>(speed);
  const voiceRef = useRef<VoiceOption | null>(selectedVoice);
  speedRef.current = speed;
  voiceRef.current = selectedVoice;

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

      const safeSection =
        loaded.sections.length > 0
          ? Math.min(initialSectionIndex, loaded.sections.length - 1)
          : 0;
      const savedVerse = getSavedVerseForSection(bookIdParam, safeSection);
      const sectionVerses = loaded.sections[safeSection]?.verses ?? [];
      const safeVerse =
        sectionVerses.length > 0
          ? Math.min(savedVerse, sectionVerses.length - 1)
          : 0;

      setSectionIdx(safeSection);
      setVerseIdx(safeVerse);
    } catch {
      setBook(null);
      setLoadFailed(true);
    } finally {
      setLoading(false);
    }
  }, [bookIdParam, initialSectionIndex, getSavedVerseForSection]);

  useEffect(() => {
    void fetchBook();
  }, [fetchBook]);

  useEffect(() => {
    let active = true;
    void getPreferredVoices().then((result) => {
      if (!active) return;
      setVoices(result.voices);
      setSpeechAvailable(result.available);
    });
    return () => {
      active = false;
    };
  }, []);

  const haltPlayback = useCallback(() => {
    speechSessionRef.current += 1;
    isPlayingRef.current = false;
    setIsPlaying(false);
    void stopSpeech();
  }, []);

  useFocusEffect(
    useCallback(() => {
      return () => {
        haltPlayback();
      };
    }, [haltPlayback])
  );

  useEffect(() => {
    if (!book || book.sections.length === 0) return;
    const currentSection = book.sections[sectionIdx];
    if (!currentSection || currentSection.verses.length === 0) return;
    recordProgress(book.id, sectionIdx, verseIdx);
  }, [book, sectionIdx, verseIdx, recordProgress]);

  const currentSection = book?.sections[sectionIdx];
  const verses = currentSection?.verses ?? [];
  const currentVerse = verses[verseIdx];

  const canPrev = sectionIdx > 0 || verseIdx > 0;
  const canNext = Boolean(
    book &&
      (verseIdx < verses.length - 1 ||
        sectionIdx < book.sections.length - 1)
  );

  const speakAtPosition = useCallback(
    (loadedBook: Book, targetSection: number, targetVerse: number) => {
      const targetText =
        loadedBook.sections[targetSection]?.verses[targetVerse]?.sa ?? '';
      if (!targetText) {
        haltPlayback();
        return;
      }

      const sessionId = speechSessionRef.current + 1;
      speechSessionRef.current = sessionId;
      isPlayingRef.current = true;
      setIsPlaying(true);

      speakVerse(targetText, {
        rate: speedRef.current,
        voice: voiceRef.current,
        onDone: () => {
          if (speechSessionRef.current !== sessionId || !isPlayingRef.current) {
            return;
          }

          const secVerses = loadedBook.sections[targetSection]?.verses ?? [];
          if (targetVerse + 1 < secVerses.length) {
            const nextVerse = targetVerse + 1;
            setDirection(1);
            setVerseIdx(nextVerse);
            speakAtPosition(loadedBook, targetSection, nextVerse);
            return;
          }

          if (targetSection + 1 < loadedBook.sections.length) {
            const nextSection = targetSection + 1;
            setDirection(1);
            setSectionIdx(nextSection);
            setVerseIdx(0);
            speakAtPosition(loadedBook, nextSection, 0);
            return;
          }

          isPlayingRef.current = false;
          setIsPlaying(false);
        },
        onStopped: () => {
          if (speechSessionRef.current === sessionId) {
            isPlayingRef.current = false;
            setIsPlaying(false);
          }
        },
        onError: () => {
          if (speechSessionRef.current === sessionId) {
            isPlayingRef.current = false;
            setIsPlaying(false);
            setSpeechAvailable(false);
          }
        },
      });
    },
    [haltPlayback]
  );

  const handleNext = useCallback(() => {
    if (!book) return;
    haltPlayback();

    if (verseIdx + 1 < verses.length) {
      setDirection(1);
      setVerseIdx((prev) => prev + 1);
      return;
    }

    if (sectionIdx + 1 < book.sections.length) {
      setDirection(1);
      setSectionIdx((prev) => prev + 1);
      setVerseIdx(0);
    }
  }, [book, haltPlayback, sectionIdx, verseIdx, verses.length]);

  const handlePrev = useCallback(() => {
    if (!book) return;
    haltPlayback();

    if (verseIdx > 0) {
      setDirection(-1);
      setVerseIdx((prev) => prev - 1);
      return;
    }

    if (sectionIdx > 0) {
      const prevSectionIdx = sectionIdx - 1;
      const prevSectionVerses = book.sections[prevSectionIdx]?.verses ?? [];
      setDirection(-1);
      setSectionIdx(prevSectionIdx);
      setVerseIdx(Math.max(0, prevSectionVerses.length - 1));
    }
  }, [book, haltPlayback, sectionIdx, verseIdx]);

  const handleTogglePlay = useCallback(() => {
    if (!book || !speechAvailable) return;
    if (isPlayingRef.current) {
      haltPlayback();
      return;
    }
    speakAtPosition(book, sectionIdx, verseIdx);
  }, [book, haltPlayback, sectionIdx, speakAtPosition, speechAvailable, verseIdx]);

  const handleCycleSpeed = useCallback(() => {
    const next = getNextSpeed(speedRef.current);
    setSpeed(next);
    speedRef.current = next;
    if (book && isPlayingRef.current) {
      void stopSpeech();
      speakAtPosition(book, sectionIdx, verseIdx);
    }
  }, [book, sectionIdx, speakAtPosition, verseIdx]);

  const handleSelectVoice = useCallback(
    (voice: VoiceOption | null) => {
      setSelectedVoice(voice);
      voiceRef.current = voice;
      if (book && isPlayingRef.current) {
        void stopSpeech();
        speakAtPosition(book, sectionIdx, verseIdx);
      }
    },
    [book, sectionIdx, speakAtPosition, verseIdx]
  );

  const swipeGesture = useMemo(
    () =>
      Gesture.Pan()
        .activeOffsetX([-20, 20])
        .failOffsetY([-25, 25])
        .runOnJS(true)
        .onEnd((event) => {
          if (event.translationX < -50) {
            handleNext();
          } else if (event.translationX > 50) {
            handlePrev();
          }
        }),
    [handleNext, handlePrev]
  );

  const sectionProgress =
    verses.length > 0 ? (verseIdx + 1) / verses.length : 0;

  return (
    <WatermarkBackground imageSource={book?.watermark}>
      <View
        style={[
          styles.container,
          {
            paddingTop: insets.top + SPACING.sm,
            paddingBottom: insets.bottom + SPACING.md,
          },
        ]}
      >
        <View style={styles.header}>
          <Pressable
            onPress={() => {
              haltPlayback();
              router.back();
            }}
            style={({ pressed }) => [
              styles.backButton,
              pressed && styles.pressed,
            ]}
            accessibilityRole="button"
            accessibilityLabel="Go back"
          >
            <Ionicons
              name="arrow-back"
              size={22}
              color={COLORS.secondaryText}
            />
          </Pressable>

          <View style={styles.headerTitles}>
            <Text style={styles.bookTitle} numberOfLines={1}>
              {book?.title ?? meta?.title ?? 'Reader'}
            </Text>
            <Text style={styles.sectionTitle} numberOfLines={1}>
              {currentSection?.title ?? ''}
            </Text>
          </View>
        </View>

        <View style={styles.progressWrap}>
          <ProgressBar
            progress={sectionProgress}
            height={4}
            trackColor="rgba(90, 26, 12, 0.18)"
            fillColor={COLORS.secondaryText}
            accessibilityLabel="Section reading progress"
          />
        </View>

        {loading ? (
          <View style={styles.centerState}>
            <ActivityIndicator size="large" color={COLORS.secondaryText} />
            <Text style={styles.stateMessage}>Loading verse...</Text>
          </View>
        ) : loadFailed || !book ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>Unable to open this scripture</Text>
            <Text style={styles.stateBody}>
              Something went wrong while loading this section.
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
        ) : !currentSection || !currentVerse ? (
          <View style={styles.stateCard}>
            <Text style={styles.stateTitle}>No verses in this section</Text>
            <Text style={styles.stateBody}>
              Choose another section from the book list to continue reading.
            </Text>
          </View>
        ) : (
          <View style={styles.readerBody}>
            <GestureDetector gesture={swipeGesture}>
              <View style={styles.cardSlot}>
                <VerseCard
                  verse={currentVerse}
                  position={verseIdx + 1}
                  total={verses.length}
                  verseKey={`${sectionIdx}-${verseIdx}`}
                  direction={direction}
                />
              </View>
            </GestureDetector>

            <View style={styles.controlsSlot}>
              <AudioControls
                isPlaying={isPlaying}
                canPrev={canPrev}
                canNext={canNext}
                speechAvailable={speechAvailable}
                speed={speed}
                voices={voices}
                selectedVoice={selectedVoice}
                onPrev={handlePrev}
                onNext={handleNext}
                onTogglePlay={handleTogglePlay}
                onCycleSpeed={handleCycleSpeed}
                onSelectVoice={handleSelectVoice}
              />
            </View>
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
  headerTitles: {
    flex: 1,
  },
  bookTitle: {
    fontFamily: FONTS.heading,
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.secondaryText,
  },
  sectionTitle: {
    fontSize: 13,
    color: COLORS.bodyText,
    marginTop: 1,
  },
  progressWrap: {
    marginTop: SPACING.sm + 2,
    marginBottom: SPACING.md,
  },
  readerBody: {
    flex: 1,
    gap: SPACING.md,
  },
  cardSlot: {
    flex: 1,
  },
  controlsSlot: {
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
});
