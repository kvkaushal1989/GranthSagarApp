import AsyncStorage from '@react-native-async-storage/async-storage';
import { BOOK_REGISTRY } from '../books/registry';
import type { BookId, BookProgress } from '../types';

const PROGRESS_KEY_PREFIX = '@granthsagarapp:progress:';
const HINT_SEEN_KEY = '@granthsagarapp:hint_seen';

export function getBookStorageKey(bookId: BookId): string {
  return `${PROGRESS_KEY_PREFIX}${bookId}`;
}

function isValidBookProgress(value: unknown, expectedId: BookId): value is BookProgress {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    record.bookId === expectedId &&
    typeof record.sectionIndex === 'number' &&
    Number.isInteger(record.sectionIndex) &&
    record.sectionIndex >= 0 &&
    typeof record.verseIndex === 'number' &&
    Number.isInteger(record.verseIndex) &&
    record.verseIndex >= 0 &&
    Array.isArray(record.startedSections) &&
    typeof record.updatedAt === 'number'
  );
}

export async function loadBookProgress(bookId: BookId): Promise<{
  progress: BookProgress | null;
  failed: boolean;
}> {
  try {
    const raw = await AsyncStorage.getItem(getBookStorageKey(bookId));
    if (!raw) {
      return { progress: null, failed: false };
    }
    const parsed: unknown = JSON.parse(raw);
    if (isValidBookProgress(parsed, bookId)) {
      return { progress: parsed, failed: false };
    }
    return { progress: null, failed: false };
  } catch {
    return { progress: null, failed: true };
  }
}

export async function saveBookProgress(progress: BookProgress): Promise<boolean> {
  try {
    await AsyncStorage.setItem(
      getBookStorageKey(progress.bookId),
      JSON.stringify(progress)
    );
    return true;
  } catch {
    return false;
  }
}

export async function loadHintSeen(): Promise<boolean> {
  try {
    const value = await AsyncStorage.getItem(HINT_SEEN_KEY);
    return value === 'true';
  } catch {
    return false;
  }
}

export async function saveHintSeen(): Promise<boolean> {
  try {
    await AsyncStorage.setItem(HINT_SEEN_KEY, 'true');
    return true;
  } catch {
    return false;
  }
}

export async function loadAllProgress(): Promise<{
  progressByBook: Partial<Record<BookId, BookProgress>>;
  hintSeen: boolean;
  storageError: boolean;
}> {
  const progressByBook: Partial<Record<BookId, BookProgress>> = {};
  let storageError = false;

  const results = await Promise.all(
    BOOK_REGISTRY.map(async (book) => {
      const result = await loadBookProgress(book.id);
      return { id: book.id, result };
    })
  );

  for (const { id, result } of results) {
    if (result.failed) {
      storageError = true;
    } else if (result.progress) {
      progressByBook[id] = result.progress;
    }
  }

  const hintSeen = await loadHintSeen();

  return {
    progressByBook,
    hintSeen,
    storageError,
  };
}
