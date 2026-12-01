import { PRESCRIPTION_LEVELS } from '../data/fnmData';
import type { Medication, PrescriptionLevel, PrescriptionLevelInfo } from '../types/fnm';

export function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function compareFnmCodes(a: string, b: string): number {
  const [chA, subA, numA] = a.split('-');
  const [chB, subB, numB] = b.split('-');
  const chDiff = Number(chA) - Number(chB);
  if (chDiff !== 0) return chDiff;
  const subDiff = (subA || '').localeCompare(subB || '');
  if (subDiff !== 0) return subDiff;
  return Number(numA) - Number(numB);
}

export function formatMedicationLine(med: Medication): string {
  return `(${med.level}) ${med.code} ${med.name} — ${med.presentation}`;
}

export function getLevelInfo(level: PrescriptionLevel): PrescriptionLevelInfo {
  return PRESCRIPTION_LEVELS[level] ?? PRESCRIPTION_LEVELS[0];
}

export function getLevelColorClasses(level: PrescriptionLevel): {
  text: string;
  dot: string;
  surface: string;
} {
  switch (level) {
    case 0:
      return {
        text: 'text-emerald-700',
        dot: 'bg-emerald-600',
        surface: 'bg-emerald-50 border-emerald-200 text-emerald-800',
      };
    case 1:
      return {
        text: 'text-teal-700',
        dot: 'bg-teal-600',
        surface: 'bg-teal-50 border-teal-200 text-teal-800',
      };
    case 2:
      return {
        text: 'text-sky-700',
        dot: 'bg-sky-600',
        surface: 'bg-sky-50 border-sky-200 text-sky-800',
      };
    case 3:
      return {
        text: 'text-amber-700',
        dot: 'bg-amber-600',
        surface: 'bg-amber-50 border-amber-200 text-amber-800',
      };
    case 4:
      return {
        text: 'text-rose-700',
        dot: 'bg-rose-600',
        surface: 'bg-rose-50 border-rose-200 text-rose-800',
      };
  }
}

export function exportMedicationsCsv(meds: Medication[]): void {
  const headers = [
    'Nível',
    'Código',
    'Medicamento',
    'Apresentação',
    'Via de Administração',
    'Capítulo',
    'Subcapítulo',
    'Página FNM',
  ];

  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (/[";\n\r,]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows = meds.map((m) =>
    [
      `(${m.level})`,
      m.code,
      m.name,
      m.presentation,
      m.route,
      `${m.chapter} - ${m.chapterTitle}`,
      `${m.subchapter} - ${m.subchapterTitle}`,
      m.page,
    ]
      .map(escapeCsv)
      .join(';')
  );

  const bom = '\uFEFF';
  const blob = new Blob([bom + [headers.join(';'), ...rows].join('\n')], {
    type: 'text/csv;charset=utf-8;',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'fnm-2007-medicamentos-codigos.csv';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
