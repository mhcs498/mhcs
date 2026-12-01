import { ArrowRight } from 'lucide-react';
import { MEDICATIONS, PRESCRIPTION_LEVELS } from '../data/fnmData';
import type { PrescriptionLevel } from '../types/fnm';
import { getLevelColorClasses } from '../utils/fnmHelpers';

interface LevelsGuideProps {
  onSelectLevel: (level: PrescriptionLevel) => void;
  onSelectMedication: (code: string) => void;
}

export function LevelsGuide({ onSelectLevel, onSelectMedication }: LevelsGuideProps) {
  const counts = new Map<PrescriptionLevel, number>();
  for (const med of MEDICATIONS) {
    counts.set(med.level, (counts.get(med.level) ?? 0) + 1);
  }

  const digoxina = MEDICATIONS.find((m) => m.code === '1-A-1');
  const piridostigmina = MEDICATIONS.find((m) => m.code === '14-D-1');

  return (
    <div className="space-y-6">
      <div className="border-b border-slate-200 pb-4">
        <h2 className="text-lg font-bold tracking-tight text-slate-900">
          Guia de Consulta · Níveis de Prescrição e Estrutura do Código
        </h2>
        <p className="mt-0.5 text-sm text-slate-600">
          Cada especialidade farmacêutica é precedida pelo nível de prescrição entre parênteses (0 a 4) e por um código de 3 caracteres.
        </p>
      </div>

      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            5 Níveis de Prescrição Definidos no FNM
          </h3>
        </div>
        <div className="divide-y divide-slate-100">
          {PRESCRIPTION_LEVELS.map((lvl) => {
            const colors = getLevelColorClasses(lvl.level);
            const count = counts.get(lvl.level) ?? 0;
            return (
              <div
                key={lvl.level}
                className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2.5">
                    <span className={`font-mono text-sm font-bold tabular-nums ${colors.text}`}>
                      ({lvl.level})
                    </span>
                    <span className="text-sm font-bold text-slate-900">{lvl.label}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs font-medium text-slate-500">{lvl.shortLabel}</span>
                  </div>
                  <p className="mt-1 text-sm text-slate-600">{lvl.description}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onSelectLevel(lvl.level)}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-teal-600/30 hover:bg-teal-50 hover:text-teal-800 sm:self-center cursor-pointer"
                >
                  <span className="font-mono tabular-nums">{count} medicamentos</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            );
          })}
        </div>
        <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3 text-xs leading-relaxed text-slate-600">
          Nota do FNM: Estes 5 níveis não abrangem categorias específicas autorizadas em listas próprias, como Técnicos de Anestesia, Cirurgia, Oftalmologia, Psiquiatria e Enfermeiros do SMI.
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white">
        <div className="border-b border-slate-100 px-5 py-3.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
            Exemplos Oficiais de Leitura do Código
          </h3>
        </div>
        <div className="grid divide-y divide-slate-100 md:grid-cols-2 md:divide-x md:divide-y-0">
          {digoxina && (
            <div className="p-5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-base font-bold tabular-nums text-sky-700">
                  (2) 1-A-1 {digoxina.name}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectMedication('1-A-1')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
                >
                  <span>Abrir ficha</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              <p className="mt-0.5 text-sm font-medium text-slate-700">{digoxina.presentation}</p>
              <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <div className="flex gap-2">
                  <dt className="w-12 shrink-0 font-mono font-semibold text-slate-900">(2)</dt>
                  <dd>Nível de prescrição — Técnicos de Medicina Geral e categorias superiores.</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-12 shrink-0 font-mono font-semibold text-slate-900">1</dt>
                  <dd>Capítulo 1 do FNM (Aparelho Cardiovascular).</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-12 shrink-0 font-mono font-semibold text-slate-900">A</dt>
                  <dd>Subcapítulo A (Cardiotónicos).</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-12 shrink-0 font-mono font-semibold text-slate-900">1</dt>
                  <dd>Número de ordem da Digoxina dentro do subcapítulo 1-A.</dd>
                </div>
              </dl>
            </div>
          )}

          {piridostigmina && (
            <div className="p-5">
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-mono text-base font-bold tabular-nums text-rose-700">
                  (4) 14-D-1 {piridostigmina.name}
                </span>
                <button
                  type="button"
                  onClick={() => onSelectMedication('14-D-1')}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
                >
                  <span>Abrir ficha</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              </div>
              <p className="mt-0.5 text-sm font-medium text-slate-700">
                {piridostigmina.presentation}
              </p>
              <dl className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600">
                <div className="flex gap-2">
                  <dt className="w-12 shrink-0 font-mono font-semibold text-slate-900">(4)</dt>
                  <dd>Nível de prescrição — uso exclusivo por médicos especialistas.</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-12 shrink-0 font-mono font-semibold text-slate-900">14</dt>
                  <dd>Capítulo 14 (Fármacos Usados nas Afecções Musculo-Esqueléticas).</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-12 shrink-0 font-mono font-semibold text-slate-900">D</dt>
                  <dd>Subcapítulo D (Fármacos com Acção na Placa Motora).</dd>
                </div>
                <div className="flex gap-2">
                  <dt className="w-12 shrink-0 font-mono font-semibold text-slate-900">1</dt>
                  <dd>Primeiro fármaco do subcapítulo 14-D.</dd>
                </div>
              </dl>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
