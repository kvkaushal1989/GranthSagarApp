import type { Book, BookId } from '../types';

const BOOK_LOADERS: Record<BookId, () => Promise<Book>> = {
  rigveda: () => import('./rigveda').then((mod) => mod.load()),
  samaveda: () => import('./samaveda').then((mod) => mod.load()),
  yajurveda: () => import('./yajurveda').then((mod) => mod.load()),
  atharvaveda: () => import('./atharvaveda').then((mod) => mod.load()),
  ramayana: () => import('./ramayana').then((mod) => mod.load()),
  mahabharata: () => import('./mahabharata').then((mod) => mod.load()),
  shivpuran: () => import('./shivpuran').then((mod) => mod.load()),
};

export function isBookId(value: string): value is BookId {
  return Object.prototype.hasOwnProperty.call(BOOK_LOADERS, value);
}

export async function loadBookById(id: BookId): Promise<Book> {
  const loader = BOOK_LOADERS[id];
  return loader();
}
