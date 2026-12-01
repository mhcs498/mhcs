import {
  ArrowUpDown,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { AbbreviationsView } from './components/AbbreviationsView';
import { ChaptersDirectory } from './components/ChaptersDirectory';
import { LevelsGuide } from './components/LevelsGuide';
import { MonographPanel } from './components/MonographPanel';
import { TopNav, type ActiveTab } from './components/TopNav';
import { CHAPTERS, MEDICATIONS, PRESCRIPTION_LEVELS } from './data/fnmData';
import type { Medication, PrescriptionLevel } from './types/fnm';
import {
  compareFnmCodes,
  exportMedicationsCsv,
  formatMedicationLine,
  getLevelColorClasses,
  normalizeText,
} from './utils/fnmHelpers';

const PAGE_SIZE = 100;

interface SearchIndexEntry {
  med: Medication;
  codeNorm: string;
  levelCodeNorm: string;
  nameNorm: string;
  presentationNorm: string;
  routeNorm: string;
  chapterNorm: string;
  clinicalNorm: string;
}

const SEARCH_INDEX: SearchIndexEntry[] = MEDICATIONS.map((med) => ({
  med,
  codeNorm: normalizeText(med.code),
  levelCodeNorm: normalizeText(`(${med.level}) ${med.code}`),
  nameNorm: normalizeText(med.name),
  presentationNorm: normalizeText(med.presentation),
  routeNorm: normalizeText(med.route),
  chapterNorm: normalizeText(`${med.chapter} ${med.chapterTitle} ${med.subchapter} ${med.subchapterTitle}`),
  clinicalNorm: normalizeText(`${med.indications} ${med.dosage} ${med.notes}`),
}));

const MEDICATION_MAP = new Map<string, Medication>(
  MEDICATIONS.map((m) => [m.code, m])
);

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('catalog');
  const [query, setQuery] = useState('');
  const [selectedChapter, setSelectedChapter] = useState<number | 'all'>('all');
  const [selectedSubchapter, setSelectedSubchapter] = useState<string>('all');
  const [selectedLevel, setSelectedLevel] = useState<PrescriptionLevel | 'all'>('all');
  const [sortBy, setSortBy] = useState<'code' | 'name'>('code');
  const [page, setPage] = useState(1);

  const [selectedCode, setSelectedCode] = useState<string>('1-A-1');
  const [historyStack, setHistoryStack] = useState<string[]>([]);
  const [mobileDetailOpen, setMobileDetailOpen] = useState(false);
  const [copiedRowCode, setCopiedRowCode] = useState<string | null>(null);

  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'SELECT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        setActiveTab('catalog');
        window.setTimeout(() => searchInputRef.current?.focus(), 0);
      } else if (e.key === 'Escape' && mobileDetailOpen) {
        setMobileDetailOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileDetailOpen]);

  const currentChapterObj = useMemo(() => {
    if (selectedChapter === 'all') return null;
    return CHAPTERS.find((c) => c.number === selectedChapter) ?? null;
  }, [selectedChapter]);

  // Base search + chapter/subchapter match (before level filter, for accurate level counts)
  const baseMatched = useMemo(() => {
    const q = normalizeText(query);
    const terms = q ? q.split(/\s+/).filter(Boolean) : [];

    const results: { med: Medication; score: number }[] = [];

    for (const entry of SEARCH_INDEX) {
      const { med } = entry;
      if (selectedChapter !== 'all' && med.chapter !== selectedChapter) continue;
      if (selectedSubchapter !== 'all' && med.subchapter !== selectedSubchapter) continue;

      if (terms.length === 0) {
        results.push({ med, score: 0 });
        continue;
      }

      let matchesAll = true;
      let score = 0;

      for (const term of terms) {
        if (entry.codeNorm === term || entry.levelCodeNorm === term) {
          score += 100;
        } else if (entry.codeNorm.startsWith(term) || entry.levelCodeNorm.includes(term)) {
          score += 60;
        } else if (entry.nameNorm.startsWith(term)) {
          score += 50;
        } else if (entry.nameNorm.includes(term)) {
          score += 30;
        } else if (entry.presentationNorm.includes(term) || entry.routeNorm.includes(term)) {
          score += 15;
        } else if (entry.chapterNorm.includes(term)) {
          score += 8;
        } else if (entry.clinicalNorm.includes(term)) {
          score += 3;
        } else {
          matchesAll = false;
          break;
        }
      }

      if (matchesAll) {
        results.push({ med, score });
      }
    }

    return results;
  }, [query, selectedChapter, selectedSubchapter]);

  const levelCounts = useMemo(() => {
    const counts: Record<PrescriptionLevel, number> = { 0: 0, 1: 0, 2: 0, 3: 0, 4: 0 };
    for (const { med } of baseMatched) {
      counts[med.level] += 1;
    }
    return counts;
  }, [baseMatched]);

  const filteredMedications = useMemo(() => {
    const hasQuery = normalizeText(query).length > 0;
    const list =
      selectedLevel === 'all'
        ? baseMatched
        : baseMatched.filter((item) => item.med.level === selectedLevel);

    const sorted = [...list].sort((a, b) => {
      if (hasQuery && b.score !== a.score) {
        return b.score - a.score;
      }
      if (sortBy === 'name') {
        const nameCmp = a.med.name.localeCompare(b.med.name, 'pt');
        if (nameCmp !== 0) return nameCmp;
      }
      return compareFnmCodes(a.med.code, b.med.code);
    });

    return sorted.map((item) => item.med);
  }, [baseMatched, selectedLevel, sortBy, query]);

  const totalPages = Math.max(1, Math.ceil(filteredMedications.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const pagedMedications = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredMedications.slice(start, start + PAGE_SIZE);
  }, [filteredMedications, safePage]);

  const selectedMedication = useMemo(() => {
    return MEDICATION_MAP.get(selectedCode) ?? filteredMedications[0] ?? null;
  }, [selectedCode, filteredMedications]);

  const hasActiveFilters =
    query.trim() !== '' ||
    selectedChapter !== 'all' ||
    selectedSubchapter !== 'all' ||
    selectedLevel !== 'all';

  const handleResetFilters = () => {
    setQuery('');
    setSelectedChapter('all');
    setSelectedSubchapter('all');
    setSelectedLevel('all');
    setPage(1);
  };

  const handleSelectMedication = (code: string, pushHistory = false, openMobile = false) => {
    if (pushHistory && code !== selectedCode) {
      setHistoryStack((prev) => [...prev.slice(-12), selectedCode]);
    } else if (!pushHistory) {
      setHistoryStack([]);
    }
    setSelectedCode(code);
    if (openMobile) {
      setMobileDetailOpen(true);
    }
  };

  const handleGoBack = () => {
    setHistoryStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setSelectedCode(last);
      return prev.slice(0, -1);
    });
  };

  const handleFilterChapter = (chapter: number, subchapter?: string) => {
    setSelectedChapter(chapter);
    setSelectedSubchapter(subchapter ?? 'all');
    setPage(1);
    setActiveTab('catalog');
    setMobileDetailOpen(false);
  };

  const handleFilterLevelFromGuide = (level: PrescriptionLevel) => {
    setSelectedLevel(level);
    setPage(1);
    setActiveTab('catalog');
  };

  const handleOpenMedicationFromRef = (code: string) => {
    if (!MEDICATION_MAP.has(code)) return;
    handleResetFilters();
    setSelectedCode(code);
    setHistoryStack([]);
    setActiveTab('catalog');
  };

  const handleCopyRow = async (e: React.MouseEvent, med: Medication) => {
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(formatMedicationLine(med));
      setCopiedRowCode(med.code);
      window.setTimeout(() => {
        setCopiedRowCode((curr) => (curr === med.code ? null : curr));
      }, 1500);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFB] text-slate-900">
      <TopNav
        activeTab={activeTab}
        onTabChange={setActiveTab}
        totalCount={MEDICATIONS.length}
        filteredCount={filteredMedications.length}
        onExportCsv={() => exportMedicationsCsv(filteredMedications)}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-5 sm:px-6">
        {activeTab === 'catalog' && (
          <div className="space-y-4">
            {/* Search & Filters Bar */}
            <section
              aria-label="Pesquisa e filtros"
              className="rounded-lg border border-slate-200 bg-white p-3.5 sm:p-4"
            >
              <div className="grid gap-3 lg:grid-cols-[minmax(0,1fr)_240px_220px]">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Pesquisar código (ex: 1-A-1), medicamento (ex: DIGOXINA), forma ou indicação…"
                    className="w-full rounded-md border border-slate-200 bg-slate-50/60 py-2 pl-9 pr-16 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-600/15"
                  />
                  <div className="absolute right-2.5 top-1/2 flex -translate-y-1/2 items-center gap-1.5">
                    {query ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery('');
                          setPage(1);
                          searchInputRef.current?.focus();
                        }}
                        aria-label="Limpar pesquisa"
                        className="rounded p-0.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 cursor-pointer"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    ) : (
                      <kbd className="hidden rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-400 sm:inline-block">
                        /
                      </kbd>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="chapter-select" className="sr-only">
                    Filtrar por capítulo
                  </label>
                  <select
                    id="chapter-select"
                    value={selectedChapter}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedChapter(val === 'all' ? 'all' : Number(val));
                      setSelectedSubchapter('all');
                      setPage(1);
                    }}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
                  >
                    <option value="all">Todos os capítulos (22)</option>
                    {CHAPTERS.map((ch) => (
                      <option key={ch.number} value={ch.number}>
                        Cap. {ch.number} — {ch.title}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="subchapter-select" className="sr-only">
                    Filtrar por subcapítulo
                  </label>
                  <select
                    id="subchapter-select"
                    disabled={!currentChapterObj}
                    value={selectedSubchapter}
                    onChange={(e) => {
                      setSelectedSubchapter(e.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 disabled:bg-slate-50 disabled:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
                  >
                    <option value="all">
                      {currentChapterObj
                        ? `Todos os subcapítulos (${currentChapterObj.subchapters.length})`
                        : 'Subcapítulo (escolha capítulo)'}
                    </option>
                    {currentChapterObj?.subchapters.map((sub) => (
                      <option key={sub.code} value={sub.code}>
                        {sub.code} — {sub.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
                <div className="flex flex-wrap items-center gap-1" role="group" aria-label="Nível de prescrição">
                  <span className="mr-1.5 text-xs font-semibold text-slate-500">Nível:</span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedLevel('all');
                      setPage(1);
                    }}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                      selectedLevel === 'all'
                        ? 'bg-slate-900 text-white'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    Todos <span className="font-mono tabular-nums opacity-75">({baseMatched.length})</span>
                  </button>
                  {PRESCRIPTION_LEVELS.map((lvl) => {
                    const isActive = selectedLevel === lvl.level;
                    const colors = getLevelColorClasses(lvl.level);
                    return (
                      <button
                        key={lvl.level}
                        type="button"
                        title={`${lvl.label}: ${lvl.description}`}
                        onClick={() => {
                          setSelectedLevel(isActive ? 'all' : lvl.level);
                          setPage(1);
                        }}
                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors cursor-pointer ${
                          isActive
                            ? `border ${colors.surface}`
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <span className="font-mono tabular-nums">({lvl.level})</span>{' '}
                        <span className="hidden sm:inline font-medium">{lvl.shortLabel}</span>{' '}
                        <span className="font-mono tabular-nums opacity-75">
                          {levelCounts[lvl.level]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setSortBy((prev) => (prev === 'code' ? 'name' : 'code'))}
                    className="inline-flex items-center gap-1.5 font-medium text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />
                    <span>Ordenar: {sortBy === 'code' ? 'Código FNM' : 'Nome (A–Z)'}</span>
                  </button>

                  {hasActiveFilters && (
                    <>
                      <span className="text-slate-300">·</span>
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="inline-flex items-center gap-1 font-semibold text-teal-700 hover:text-teal-900 cursor-pointer"
                      >
                        <RotateCcw className="h-3 w-3" />
                        <span>Limpar filtros</span>
                      </button>
                    </>
                  )}
                </div>
              </div>
            </section>

            {/* Master-Detail Catalog Grid */}
            <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_440px]">
              {/* Left: Medication & Code List */}
              <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
                <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {filteredMedications.length}
                    </span>
                    <span>
                      {filteredMedications.length === 1
                        ? 'especialidade encontrada'
                        : 'especialidades encontradas'}
                    </span>
                    {selectedChapter !== 'all' && currentChapterObj && (
                      <>
                        <span className="text-slate-300">·</span>
                        <span>Cap. {currentChapterObj.number}</span>
                      </>
                    )}
                    {selectedSubchapter !== 'all' && (
                      <>
                        <span className="text-slate-300">·</span>
                        <span className="font-mono">{selectedSubchapter}</span>
                      </>
                    )}
                    {selectedLevel !== 'all' && (
                      <>
                        <span className="text-slate-300">·</span>
                        <span>Nível ({selectedLevel})</span>
                      </>
                    )}
                  </div>

                  {totalPages > 1 && (
                    <span className="font-mono tabular-nums text-slate-500 whitespace-nowrap">
                      Pág. {safePage}/{totalPages}
                    </span>
                  )}
                </div>

                {pagedMedications.length === 0 ? (
                  <div className="px-6 py-14 text-center">
                    <p className="text-sm font-semibold text-slate-800">
                      Nenhum medicamento corresponde aos filtros atuais
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Experimente pesquisar por outro código (ex: <span className="font-mono">1-A-1</span>), nome genérico ou limpar os filtros.
                    </p>
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-md bg-teal-700 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-teal-800 cursor-pointer"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Mostrar todos os {MEDICATIONS.length} medicamentos</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <div className="hidden grid-cols-[118px_minmax(0,1fr)_130px_76px_38px] items-center gap-3 border-b border-slate-200 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-500 sm:grid">
                      <span>(Nível) Código</span>
                      <span>Medicamento e Apresentação</span>
                      <span>Via</span>
                      <span className="text-right">Cap.</span>
                      <span className="sr-only">Copiar</span>
                    </div>

                    <div className="divide-y divide-slate-100">
                      {pagedMedications.map((med) => {
                        const isSelected = selectedMedication?.code === med.code;
                        const lvlColors = getLevelColorClasses(med.level);
                        const isCopied = copiedRowCode === med.code;

                        return (
                          <div
                            key={med.code}
                            role="button"
                            tabIndex={0}
                            onClick={() => handleSelectMedication(med.code, false, true)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' || e.key === ' ') {
                                e.preventDefault();
                                handleSelectMedication(med.code, false, true);
                              }
                            }}
                            className={`group grid cursor-pointer grid-cols-[1fr_auto] items-center gap-2 px-4 py-2.5 transition-colors sm:grid-cols-[118px_minmax(0,1fr)_130px_76px_38px] sm:gap-3 ${
                              isSelected
                                ? 'bg-teal-50/75'
                                : 'bg-white hover:bg-slate-50'
                            }`}
                          >
                            {/* Code cell */}
                            <div className="flex items-center gap-2">
                              <span
                                className={`font-mono text-xs font-semibold tabular-nums whitespace-nowrap ${
                                  isSelected ? 'text-teal-900' : 'text-slate-900'
                                }`}
                              >
                                <span className={lvlColors.text}>({med.level})</span>{' '}
                                {med.code}
                              </span>
                            </div>

                            {/* Mobile copy action */}
                            <div className="flex items-center gap-2 sm:hidden">
                              <span className="font-mono text-[11px] text-slate-400">
                                {med.subchapter}
                              </span>
                              <button
                                type="button"
                                onClick={(e) => handleCopyRow(e, med)}
                                aria-label={`Copiar ${med.code}`}
                                className="rounded p-1 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700"
                              >
                                {isCopied ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>

                            {/* Name & Presentation */}
                            <div className="col-span-2 min-w-0 sm:col-span-1">
                              <div className="truncate text-[13.5px] font-semibold text-slate-900">
                                {med.name}
                              </div>
                              <div className="truncate text-xs text-slate-600">
                                {med.presentation}
                              </div>
                            </div>

                            {/* Route */}
                            <div className="hidden truncate text-xs text-slate-600 sm:block">
                              {med.route || '—'}
                            </div>

                            {/* Chapter / Subchapter */}
                            <div
                              className="hidden text-right font-mono text-xs tabular-nums text-slate-500 sm:block"
                              title={`Cap. ${med.chapter} · ${med.chapterTitle}`}
                            >
                              {med.subchapter}
                            </div>

                            {/* Desktop Copy */}
                            <div className="hidden justify-end sm:flex">
                              <button
                                type="button"
                                onClick={(e) => handleCopyRow(e, med)}
                                title={`Copiar: ${formatMedicationLine(med)}`}
                                aria-label={`Copiar ${med.code} ${med.name}`}
                                className="rounded p-1.5 text-slate-400 opacity-75 transition-opacity hover:bg-slate-200/70 hover:text-slate-800 group-hover:opacity-100 cursor-pointer"
                              >
                                {isCopied ? (
                                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                                ) : (
                                  <Copy className="h-3.5 w-3.5" />
                                )}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {totalPages > 1 && (
                      <div className="flex items-center justify-between border-t border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs">
                        <span className="font-mono tabular-nums text-slate-500">
                          {(safePage - 1) * PAGE_SIZE + 1}–
                          {Math.min(safePage * PAGE_SIZE, filteredMedications.length)} de{' '}
                          {filteredMedications.length}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={safePage <= 1}
                            onClick={() => setPage((p) => Math.max(1, p - 1))}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer disabled:cursor-default"
                          >
                            <ChevronLeft className="h-3.5 w-3.5" />
                            <span>Anterior</span>
                          </button>
                          <button
                            type="button"
                            disabled={safePage >= totalPages}
                            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                            className="inline-flex items-center gap-1 rounded border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 disabled:opacity-40 hover:bg-slate-50 cursor-pointer disabled:cursor-default"
                          >
                            <span>Seguinte</span>
                            <ChevronRight className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>

              {/* Right: Sticky Desktop Monograph Detail */}
              <div className="hidden lg:sticky lg:top-[72px] lg:block lg:max-h-[calc(100vh-88px)] lg:overflow-y-auto">
                <MonographPanel
                  medication={selectedMedication}
                  allMedications={MEDICATIONS}
                  medicationMap={MEDICATION_MAP}
                  historyStack={historyStack}
                  onSelectCode={(code, push) => handleSelectMedication(code, push, false)}
                  onGoBack={handleGoBack}
                  onFilterChapter={handleFilterChapter}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'chapters' && (
          <ChaptersDirectory
            onSelectChapter={handleFilterChapter}
            onSelectMedication={handleOpenMedicationFromRef}
          />
        )}

        {activeTab === 'levels' && (
          <LevelsGuide
            onSelectLevel={handleFilterLevelFromGuide}
            onSelectMedication={handleOpenMedicationFromRef}
          />
        )}

        {activeTab === 'abbreviations' && <AbbreviationsView />}
      </main>

      <footer className="mt-auto border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start justify-between gap-1 px-4 py-3 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6">
          <span>
            Formulário Nacional de Medicamentos (5.ª Edição, 2007) · Consulta de Medicamentos e Códigos
          </span>
          <span className="font-semibold text-slate-700">
            Autor: A. MAREGA
          </span>
        </div>
      </footer>

      {/* Mobile Monograph Slide-Over */}
      {mobileDetailOpen && activeTab === 'catalog' && selectedMedication && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-0 sm:items-center sm:p-4 lg:hidden"
          onClick={() => setMobileDetailOpen(false)}
        >
          <div
            className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-xl bg-white sm:rounded-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <MonographPanel
              medication={selectedMedication}
              allMedications={MEDICATIONS}
              medicationMap={MEDICATION_MAP}
              historyStack={historyStack}
              onSelectCode={(code, push) => handleSelectMedication(code, push, true)}
              onGoBack={handleGoBack}
              onFilterChapter={handleFilterChapter}
              onCloseMobile={() => setMobileDetailOpen(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
