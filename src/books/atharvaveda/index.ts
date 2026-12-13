import type { Book, BookMeta } from '../../types';

export const meta: BookMeta = {
  id: 'atharvaveda',
  title: 'Atharva Veda',
  sub: 'अथर्ववेदः',
  deity: 'Brahman',
  sectionLabel: 'Kanda',
  pdfDocs: [
    {
      id: 'arthved-part-1',
      title: 'Atharva Veda — Part 1',
      fileName: 'arthved-part-1.pdf',
      pages: 470,
      sizeLabel: '22.3 MB',
      publicPath: '/docs/arthved-part-1.pdf',
    },
    {
      id: 'atharva-2',
      title: 'Atharva Veda — Part 2',
      fileName: 'atharva-2.pdf',
      pages: 399,
      sizeLabel: '18.6 MB',
      publicPath: '/docs/atharva-2.pdf',
    },
  ],
};

let cachedBook: Book | null = null;

export const load = async (): Promise<Book> => {
  if (cachedBook) {
    return cachedBook;
  }

  const mod = await import('../../data/atharvaveda.json');
  const raw = mod.default;

  cachedBook = {
    id: meta.id,
    title: raw.title,
    sub: raw.sub,
    sections: raw.sections,
  };

  return cachedBook;
};
