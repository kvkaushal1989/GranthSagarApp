import type { Book, BookMeta } from '../../types';

export const meta: BookMeta = {
  id: 'rigveda',
  title: 'Rig Veda',
  sub: 'ऋग्वेदः',
  deity: 'Agni',
  sectionLabel: 'Mandala',
  pdfDocs: [
    {
      id: 'rigved',
      title: 'Rig Veda (Full Scanned Edition)',
      fileName: 'rigved.pdf',
      pages: 739,
      sizeLabel: '33.8 MB',
      publicPath: '/docs/rigved.pdf',
    },
  ],
};

let cachedBook: Book | null = null;

export const load = async (): Promise<Book> => {
  if (cachedBook) {
    return cachedBook;
  }

  const mod = await import('../../data/rigveda.json');
  const raw = mod.default;

  // Optional watermark asset: when images/rigveda.jpg is added, attach it here
  // via `require('../../../images/rigveda.jpg')` so it loads lazily with this module.
  cachedBook = {
    id: meta.id,
    title: raw.title,
    sub: raw.sub,
    sections: raw.sections,
  };

  return cachedBook;
};
