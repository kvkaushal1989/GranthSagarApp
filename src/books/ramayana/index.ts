import type { Book, BookMeta } from '../../types';

export const meta: BookMeta = {
  id: 'ramayana',
  title: 'Ramayana',
  sub: 'रामायणम्',
  deity: 'Rama',
  sectionLabel: 'Kanda',
};

let cachedBook: Book | null = null;

export const load = async (): Promise<Book> => {
  if (cachedBook) {
    return cachedBook;
  }

  const mod = await import('../../data/ramayana.json');
  const raw = mod.default;

  cachedBook = {
    id: meta.id,
    title: raw.title,
    sub: raw.sub,
    sections: raw.sections,
  };

  return cachedBook;
};
