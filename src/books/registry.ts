import type { BookMeta } from '../types';
import { meta as rigvedaMeta } from './rigveda';
import { meta as samavedaMeta } from './samaveda';
import { meta as yajurvedaMeta } from './yajurveda';
import { meta as atharvavedaMeta } from './atharvaveda';
import { meta as ramayanaMeta } from './ramayana';
import { meta as mahabharataMeta } from './mahabharata';
import { meta as shivpuranMeta } from './shivpuran';

export const BOOK_REGISTRY: readonly BookMeta[] = [
  rigvedaMeta,
  samavedaMeta,
  yajurvedaMeta,
  atharvavedaMeta,
  ramayanaMeta,
  mahabharataMeta,
  shivpuranMeta,
];

export function getBookMeta(id: string): BookMeta | undefined {
  return BOOK_REGISTRY.find((book) => book.id === id);
}
