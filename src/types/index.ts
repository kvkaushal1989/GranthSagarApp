import type { ImageSourcePropType } from 'react-native';

export type BookId =
  | 'rigveda'
  | 'samaveda'
  | 'yajurveda'
  | 'atharvaveda'
  | 'ramayana'
  | 'mahabharata'
  | 'shivpuran';

export type SectionLabel =
  | 'Mandala'
  | 'Prapathaka'
  | 'Adhyaya'
  | 'Kanda'
  | 'Parva'
  | 'Samhita';

export interface PdfDoc {
  id: string;
  title: string;
  fileName: string;
  pages: number;
  sizeLabel: string;
  publicPath: string;
}

export interface Verse {
  ref: string;
  sa: string;
  tr: string;
  en: string;
}

export interface Section {
  title: string;
  verses: Verse[];
}

export interface Book {
  id: BookId;
  title: string;
  sub: string;
  sections: Section[];
  watermark?: ImageSourcePropType;
}

export interface BookMeta {
  id: BookId;
  title: string;
  sub: string;
  deity: string;
  sectionLabel: SectionLabel;
  pdfDocs?: readonly PdfDoc[];
}

export interface BookModule {
  meta: BookMeta;
  load: () => Promise<Book>;
}

export interface BookProgress {
  bookId: BookId;
  sectionIndex: number;
  verseIndex: number;
  startedSections: number[];
  sectionVerses: Record<number, number>;
  updatedAt: number;
}
