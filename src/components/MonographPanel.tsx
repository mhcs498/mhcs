import { ArrowLeft, Check, Copy, ExternalLink, X } from 'lucide-react';
import { Fragment, useState } from 'react';
import type { Medication } from '../types/fnm';
import { formatMedicationLine, getLevelColorClasses, getLevelInfo } from '../utils/fnmHelpers';

interface MonographPanelProps {
  medication: Medication | null;
  allMedications: Medication[];
  medicationMap: Map<string, Medication>;
  historyStack: string[];
  onSelectCode: (code: string, pushHistory?: boolean) => void;
  onGoBack: () => void;
  onFilterChapter: (chapter: number, subchapter?: string) => void;
  onCloseMobile?: () => void;
}

const CODE_LINK_RE = /\b(\d{1,2}-[A-Z]-\d{1,2})\b/g;

export function MonographPanel({
  medication,
  allMedications,
  medicationMap,
  historyStack,
  onSelectCode,
  onGoBack,
  onFilterChapter,
  onCloseMobile,
}: MonographPanelProps) {
  const [copied, setCopied] = useState(false);

  if (!medication) {
    return (
      <div className="flex h-full min-h-[320px] flex-col items-center justify-center rounded-lg border border-slate-200 bg-white p-8 text-center">
        <p className="text-sm font-semibold text-slate-800">Nenhum medicamento selecionado</p>
        <p className="mt-1 max-w-xs text-xs leading-relaxed text-slate-500">
          Selecione um código na lista à esquerda para consultar a apresentação, nível de prescrição e monografia clínica completa.
        </p>
      </div>
    );
  }

  const levelInfo = getLevelInfo(medication.level);
  const levelColors = getLevelColorClasses(medication.level);

  const siblings = allMedications.filter(
    (m) => m.subchapter === medication.subchapter && m.code !== medication.code
  );

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(formatMedicationLine(medication));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored in restricted clipboard contexts
    }
  };

  const renderLinkedText = (text: string) => {
    const parts = text.split(CODE_LINK_RE);
    return parts.map((part, idx) => {
      if (idx % 2 === 1 && medicationMap.has(part)) {
        const target = medicationMap.get(part)!;
        return (
          <button
            key={`${part}-${idx}`}
            type="button"
            title={`Abrir ${target.code} ${target.name}`}
            onClick={() => onSelectCode(part, true)}
            className="mx-0.5 inline-flex items-center gap-0.5 font-mono text-[12px] font-semibold text-teal-700 underline decoration-teal-700/40 underline-offset-2 hover:text-teal-900 cursor-pointer"
          >
            <span>{part}</span>
            <ExternalLink className="h-2.5 w-2.5" />
          </button>
        );
      }
      return <Fragment key={idx}>{part}</Fragment>;
    });
  };

  const sections: { label: string; value: string; emphasis?: boolean }[] = [
    { label: 'Via de Administração', value: medication.route },
    { label: 'Indicações', value: medication.indications },
    { label: 'Doses', value: medication.dosage },
    { label: 'Efeitos Secundários', value: medication.sideEffects },
    { label: 'Contra-indicações', value: medication.contraindications, emphasis: true },
    { label: 'Notas e Precauções', value: medication.notes },
  ].filter((sec) => Boolean(sec.value));

  return (
    <aside className="flex flex-col rounded-lg border border-slate-200 bg-white">
      <div className="border-b border-slate-200 p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
              {historyStack.length > 0 && (
                <button
                  type="button"
                  onClick={onGoBack}
                  className="inline-flex items-center gap-1 font-medium text-teal-700 hover:text-teal-900 cursor-pointer"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Voltar</span>
                </button>
              )}
              {historyStack.length > 0 && <span className="text-slate-300">·</span>}
              <span className={`font-mono font-semibold tabular-nums ${levelColors.text}`}>
                ({medication.level}) {medication.code}
              </span>
              <span className="text-slate-300">·</span>
              <span className="font-mono tabular-nums text-slate-500">
                Pág. {medication.page}
              </span>
            </div>

            <h2 className="mt-1.5 text-lg font-bold tracking-tight text-slate-900">
              {medication.name}
            </h2>
            <p className="mt-0.5 text-sm font-semibold text-teal-800">
              {medication.presentation}
            </p>
          </div>

          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={handleCopy}
              title="Copiar nível, código, nome e apresentação"
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-100 cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                  <span className="text-emerald-700">Copiado</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-500" />
                  <span>Copiar</span>
                </>
              )}
            </button>
            {onCloseMobile && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Fechar detalhes"
                className="rounded-md border border-slate-200 p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        <div className="mt-3 border-t border-slate-100 pt-3 text-xs leading-relaxed text-slate-600">
          <div className="flex items-baseline gap-1.5">
            <span className={`font-semibold ${levelColors.text}`}>{levelInfo.label}:</span>
            <span>{levelInfo.description}</span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-slate-500">
            <button
              type="button"
              onClick={() => onFilterChapter(medication.chapter)}
              className="font-medium text-slate-700 hover:text-teal-700 hover:underline cursor-pointer text-left"
            >
              Cap. {medication.chapter} · {medication.chapterTitle}
            </button>
            <span>/</span>
            <button
              type="button"
              onClick={() => onFilterChapter(medication.chapter, medication.subchapter)}
              className="font-medium text-slate-700 hover:text-teal-700 hover:underline cursor-pointer text-left"
            >
              {medication.subchapter} · {medication.subchapterTitle}
            </button>
          </div>
        </div>
      </div>

      <div className="divide-y divide-slate-100 px-4 sm:px-5">
        {sections.map((section) => (
          <div key={section.label} className="py-3.5">
            <h3
              className={`text-[11px] font-bold uppercase tracking-wider ${
                section.emphasis ? 'text-rose-700' : 'text-slate-500'
              }`}
            >
              {section.label}
            </h3>
            <p className="mt-1 text-[13.5px] leading-relaxed text-slate-800">
              {renderLinkedText(section.value)}
            </p>
          </div>
        ))}
      </div>

      {siblings.length > 0 && (
        <div className="border-t border-slate-200 bg-slate-50/70 p-4 sm:px-5">
          <h3 className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
            Outros fármacos em {medication.subchapter} ({siblings.length})
          </h3>
          <div className="mt-2 flex flex-col divide-y divide-slate-200/70 rounded-md border border-slate-200 bg-white">
            {siblings.slice(0, 8).map((sib) => (
              <button
                key={sib.code}
                type="button"
                onClick={() => onSelectCode(sib.code, true)}
                className="flex items-baseline justify-between gap-3 px-3 py-2 text-left text-xs transition-colors hover:bg-slate-50 cursor-pointer"
              >
                <div className="min-w-0 truncate">
                  <span className="font-mono font-semibold tabular-nums text-teal-700">
                    ({sib.level}) {sib.code}
                  </span>{' '}
                  <span className="font-semibold text-slate-800">{sib.name}</span>
                </div>
                <span className="shrink-0 truncate max-w-[140px] text-[11px] text-slate-500">
                  {sib.presentation}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
