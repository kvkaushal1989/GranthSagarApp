import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import type { BookId, BookProgress } from '../types';
import {
  loadAllProgress,
  saveBookProgress,
  saveHintSeen,
} from './progress';

interface ProgressContextValue {
  progressByBook: Partial<Record<BookId, BookProgress>>;
  lastBookId: BookId | null;
  hasAnyProgress: boolean;
  hintSeen: boolean;
  isLoading: boolean;
  storageError: boolean;
  recordProgress: (bookId: BookId, sectionIndex: number, verseIndex: number) => void;
  dismissHint: () => void;
  getSavedVerseForSection: (bookId: BookId, sectionIndex: number) => number;
}

const ProgressContext = createContext<ProgressContextValue | undefined>(undefined);

export function ProgressProvider({
  children,
}: {
  children: React.ReactNode;
}): React.JSX.Element {
  const [progressByBook, setProgressByBook] = useState<
    Partial<Record<BookId, BookProgress>>
  >({});
  const [hintSeen, setHintSeen] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [storageError, setStorageError] = useState<boolean>(false);

  useEffect(() => {
    let active = true;
    void (async () => {
      const result = await loadAllProgress();
      if (!active) return;
      setProgressByBook(result.progressByBook);
      setHintSeen(result.hintSeen);
      setStorageError(result.storageError);
      setIsLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  const recordProgress = useCallback(
    (bookId: BookId, sectionIndex: number, verseIndex: number) => {
      setProgressByBook((prev) => {
        const existing = prev[bookId];
        const startedSet = new Set<number>(existing?.startedSections ?? []);
        startedSet.add(sectionIndex);

        const nextProgress: BookProgress = {
          bookId,
          sectionIndex,
          verseIndex,
          startedSections: Array.from(startedSet).sort((a, b) => a - b),
          sectionVerses: {
            ...(existing?.sectionVerses ?? {}),
            [sectionIndex]: verseIndex,
          },
          updatedAt: Date.now(),
        };

        void saveBookProgress(nextProgress).then((ok) => {
          if (!ok) {
            setStorageError(true);
          }
        });

        return {
          ...prev,
          [bookId]: nextProgress,
        };
      });

      setHintSeen((prevSeen) => {
        if (!prevSeen) {
          void saveHintSeen();
        }
        return true;
      });
    },
    []
  );

  const dismissHint = useCallback(() => {
    setHintSeen(true);
    void saveHintSeen();
  }, []);

  const getSavedVerseForSection = useCallback(
    (bookId: BookId, sectionIndex: number): number => {
      const progress = progressByBook[bookId];
      if (!progress) return 0;
      const fromMap = progress.sectionVerses?.[sectionIndex];
      if (typeof fromMap === 'number' && fromMap >= 0) {
        return fromMap;
      }
      if (progress.sectionIndex === sectionIndex) {
        return progress.verseIndex;
      }
      return 0;
    },
    [progressByBook]
  );

  const lastBookId = useMemo<BookId | null>(() => {
    let latestId: BookId | null = null;
    let latestTime = -1;
    const entries = Object.values(progressByBook);
    for (const item of entries) {
      if (item && item.updatedAt > latestTime) {
        latestTime = item.updatedAt;
        latestId = item.bookId;
      }
    }
    return latestId;
  }, [progressByBook]);

  const hasAnyProgress = lastBookId !== null;

  const value = useMemo<ProgressContextValue>(
    () => ({
      progressByBook,
      lastBookId,
      hasAnyProgress,
      hintSeen,
      isLoading,
      storageError,
      recordProgress,
      dismissHint,
      getSavedVerseForSection,
    }),
    [
      progressByBook,
      lastBookId,
      hasAnyProgress,
      hintSeen,
      isLoading,
      storageError,
      recordProgress,
      dismissHint,
      getSavedVerseForSection,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error('useProgress must be used within a ProgressProvider');
  }
  return ctx;
}
