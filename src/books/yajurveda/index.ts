import type { Book, BookMeta } from '../../types';

export const meta: BookMeta = {
  id: 'yajurveda',
  title: 'Yajur Veda',
  sub: 'यजुर्वेदः',
  deity: 'Ishvara',
  sectionLabel: 'Adhyaya',
  pdfDocs: [
    {
      id: 'yajurved',
      title: 'Yajur Veda (Full Scanned Edition)',
      fileName: 'yajurved.pdf',
      pages: 420,
      sizeLabel: '22.1 MB',
      publicPath: '/docs/yajurved.pdf',
    },
  ],
};

let cachedBook: Book | null = null;

export const load = async (): Promise<Book> => {
  if (cachedBook) {
    return cachedBook;
  }

  const mod = await import('../../data/yajurveda.json');
  const raw = mod.default;

  cachedBook = {
    id: meta.id,
    title: raw.title,
    sub: raw.sub,
    sections: raw.sections,
  };

  return cachedBook;
};
