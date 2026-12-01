export type PrescriptionLevel = 0 | 1 | 2 | 3 | 4;

export interface PrescriptionLevelInfo {
  level: PrescriptionLevel;
  label: string;
  shortLabel: string;
  description: string;
}

export interface SubchapterInfo {
  code: string;
  title: string;
  chapter: number;
}

export interface ChapterInfo {
  number: number;
  title: string;
  subchapters: SubchapterInfo[];
}

export interface AbbreviationInfo {
  abbr: string;
  meaning: string;
}

export interface CrossRefInfo {
  text: string;
  targetCode: string;
  chapter: number;
  subchapter: string;
  page: number;
}

export interface Medication {
  code: string;
  level: PrescriptionLevel;
  name: string;
  presentation: string;
  chapter: number;
  chapterTitle: string;
  subchapter: string;
  subchapterTitle: string;
  page: number;
  route: string;
  indications: string;
  dosage: string;
  sideEffects: string;
  contraindications: string;
  notes: string;
}
