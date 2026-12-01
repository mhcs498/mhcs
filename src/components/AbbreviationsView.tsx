import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { ABBREVIATIONS } from '../data/fnmData';
import { normalizeText } from '../utils/fnmHelpers';

export function AbbreviationsView() {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = normalizeText(query);
    if (!q) return ABBREVIATIONS;
    return ABBREVIATIONS.filter(
      (item) =>
        normalizeText(item.abbr).includes(q) ||
        normalizeText(item.meaning).includes(q)
    );
  }, [query]);

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 border-b border-slate-200 pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-lg font-bold tracking-tight text-slate-900">
            Abreviaturas e Acrónimos ({ABBREVIATIONS.length})
          </h2>
          <p className="mt-0.5 text-sm text-slate-600">
            Siglas de formas farmacêuticas, vias de administração e termos clínicos usados no FNM 2007.
          </p>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filtrar abreviatura…"
            className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-9 pr-8 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/15"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Limpar filtro"
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-slate-400 hover:text-slate-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-8 text-center">
          <p className="text-sm font-semibold text-slate-800">
            Nenhuma abreviatura encontrada para "{query}"
          </p>
          <button
            type="button"
            onClick={() => setQuery('')}
            className="mt-2 text-xs font-semibold text-teal-700 hover:underline cursor-pointer"
          >
            Mostrar todas as abreviaturas
          </button>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="grid divide-y divide-slate-100 sm:grid-cols-2 sm:divide-x sm:divide-slate-100">
            {filtered.map((item) => (
              <div
                key={item.abbr}
                className="flex items-baseline gap-4 px-4 py-2.5 text-sm hover:bg-slate-50"
              >
                <span className="w-24 shrink-0 font-mono text-xs font-bold text-teal-800">
                  {item.abbr}
                </span>
                <span className="min-w-0 text-slate-700">{item.meaning}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
