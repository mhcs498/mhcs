import { ArrowRight } from 'lucide-react';
import { CHAPTERS, CROSS_REFERENCES, MEDICATIONS } from '../data/fnmData';

interface ChaptersDirectoryProps {
  onSelectChapter: (chapter: number, subchapter?: string) => void;
  onSelectMedication: (code: string) => void;
}

export function ChaptersDirectory({
  onSelectChapter,
  onSelectMedication,
}: ChaptersDirectoryProps) {
  const chapterCounts = new Map<number, number>();
  const subCounts = new Map<string, number>();

  for (const med of MEDICATIONS) {
    chapterCounts.set(med.chapter, (chapterCounts.get(med.chapter) ?? 0) + 1);
    subCounts.set(med.subchapter, (subCounts.get(med.subchapter) ?? 0) + 1);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Índice Fármaco-Clínico (22 Capítulos)
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Estrutura oficial do FNM 2007 organizada por grupos fármaco-terapêuticos e subcapítulos (A–Z).
          </p>
        </div>
        <span className="font-mono text-xs tabular-nums text-slate-500">
          {MEDICATIONS.length} especialidades · {CROSS_REFERENCES.length} remissões
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {CHAPTERS.map((ch) => {
          const count = chapterCounts.get(ch.number) ?? 0;
          const xrefs = CROSS_REFERENCES.filter((xr) => xr.chapter === ch.number);

          return (
            <section
              key={ch.number}
              className="flex flex-col rounded-lg border border-slate-200 bg-white"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-100 px-4 py-3.5">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono font-semibold tabular-nums text-teal-700">
                      CAPÍTULO {ch.number}
                    </span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">{count} fármacos</span>
                  </div>
                  <h3 className="mt-0.5 text-sm font-bold text-slate-900">
                    {ch.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectChapter(ch.number)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-600/30 hover:bg-teal-50 hover:text-teal-800 cursor-pointer"
                >
                  <span>Ver todos</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="divide-y divide-slate-100 px-4 py-1">
                {ch.subchapters.map((sub) => {
                  const sCount = subCounts.get(sub.code) ?? 0;
                  return (
                    <button
                      key={sub.code}
                      type="button"
                      onClick={() => onSelectChapter(ch.number, sub.code)}
                      className="flex w-full items-baseline justify-between gap-3 py-2 text-left text-xs transition-colors hover:text-teal-800 cursor-pointer group"
                    >
                      <span className="min-w-0 text-slate-700 group-hover:text-teal-800">
                        <span className="font-mono font-semibold tabular-nums text-slate-900 group-hover:text-teal-700">
                          {sub.code}
                        </span>{' '}
                        <span className="font-medium">{sub.title}</span>
                      </span>
                      <span className="shrink-0 font-mono text-[11px] tabular-nums text-slate-400 group-hover:text-teal-700">
                        {sCount}
                      </span>
                    </button>
                  );
                })}
              </div>

              {xrefs.length > 0 && (
                <div className="mt-auto border-t border-slate-100 bg-slate-50/70 px-4 py-2.5">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Remissões neste capítulo ({xrefs.length})
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs">
                    {xrefs.map((xr, idx) => (
                      <button
                        key={`${xr.targetCode}-${idx}`}
                        type="button"
                        onClick={() => onSelectMedication(xr.targetCode)}
                        className="text-left text-slate-600 hover:text-teal-700 hover:underline cursor-pointer"
                      >
                        {xr.text}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
