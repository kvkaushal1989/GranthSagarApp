import type { Book, BookMeta } from '../../types';

export const meta: BookMeta = {
  id: 'shivpuran',
  title: 'Shiv Puran',
  sub: 'शिवपुराणम्',
  deity: 'Shiva',
  sectionLabel: 'Samhita',
  pdfDocs: [
    {
      id: 'shiv-puran',
      title: 'Shiv Puran (Complete Edition)',
      fileName: 'shiv-puran.pdf',
      pages: 812,
      sizeLabel: '49.2 MB',
      publicPath: '/docs/shiv-puran.pdf',
    },
  ],
};

let cachedBook: Book | null = null;

export const load = async (): Promise<Book> => {
  if (cachedBook) {
    return cachedBook;
  }

  const mod = await import('../../data/shivpuran.json');
  const raw = mod.default;

  cachedBook = {
    id: meta.id,
    title: raw.title,
    sub: raw.sub,
    sections: raw.sections,
  };

  return cachedBook;
};
