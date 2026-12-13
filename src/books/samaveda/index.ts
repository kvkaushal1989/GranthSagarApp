import type { Book, BookMeta } from '../../types';

export const meta: BookMeta = {
  id: 'samaveda',
  title: 'Sama Veda',
  sub: 'सामवेदः',
  deity: 'Indra',
  sectionLabel: 'Prapathaka',
  pdfDocs: [
    {
      id: 'samved',
      title: 'Sama Veda (Full Scanned Edition)',
      fileName: 'samved.pdf',
      pages: 328,
      sizeLabel: '15.8 MB',
      publicPath: '/docs/samved.pdf',
    },
  ],
};

let cachedBook: Book | null = null;

export const load = async (): Promise<Book> => {
  if (cachedBook) {
    return cachedBook;
  }

  const mod = await import('../../data/samaveda.json');
  const raw = mod.default;

  cachedBook = {
    id: meta.id,
    title: raw.title,
    sub: raw.sub,
    sections: raw.sections,
  };

  return cachedBook;
};
