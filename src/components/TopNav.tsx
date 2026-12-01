import { BookOpen, Download, FileText, Layers, ListFilter, Pill } from 'lucide-react';

export type ActiveTab = 'catalog' | 'chapters' | 'levels' | 'abbreviations';

interface TopNavProps {
  activeTab: ActiveTab;
  onTabChange: (tab: ActiveTab) => void;
  totalCount: number;
  filteredCount: number;
  onExportCsv: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string; icon: typeof Pill }[] = [
  { id: 'catalog', label: 'Catálogo', icon: Pill },
  { id: 'chapters', label: 'Capítulos', icon: Layers },
  { id: 'levels', label: 'Níveis e Códigos', icon: BookOpen },
  { id: 'abbreviations', label: 'Abreviaturas', icon: FileText },
];

export function TopNav({
  activeTab,
  onTabChange,
  totalCount,
  filteredCount,
  onExportCsv,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-teal-700/20 bg-teal-700 text-white">
            <span className="font-mono text-xs font-semibold tracking-tight">FNM</span>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="truncate text-sm font-bold tracking-tight text-slate-900 sm:text-base">
                Medicamentos e Códigos
              </h1>
              <span className="hidden text-xs font-medium text-slate-300 md:inline">·</span>
              <span className="hidden text-xs font-medium text-slate-500 md:inline whitespace-nowrap">
                5.ª Ed. (2007)
              </span>
              <span className="hidden text-xs font-medium text-slate-300 xl:inline">·</span>
              <span className="hidden text-xs font-semibold text-teal-800 xl:inline whitespace-nowrap">
                Autor: A. MAREGA
              </span>
            </div>
          </div>
        </div>

        <nav
          aria-label="Navegação principal"
          className="hidden items-center gap-1 md:flex"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onTabChange(item.id)}
                className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-sm font-medium transition-colors cursor-pointer ${
                  isActive
                    ? 'bg-teal-50 text-teal-800'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <span className="hidden font-mono text-xs tabular-nums text-slate-500 xl:inline whitespace-nowrap">
            {filteredCount === totalCount
              ? `${totalCount} registos`
              : `${filteredCount} de ${totalCount}`}
          </span>
          <button
            type="button"
            onClick={onExportCsv}
            title="Exportar lista filtrada em CSV"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-slate-300 hover:bg-slate-50 cursor-pointer"
          >
            <Download className="h-3.5 w-3.5 text-teal-700" />
            <span className="hidden sm:inline">Exportar CSV</span>
            <span className="sm:hidden">CSV</span>
          </button>
        </div>
      </div>

      <div className="flex items-center gap-1 overflow-x-auto border-t border-slate-100 px-4 py-1.5 md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onTabChange(item.id)}
              className={`inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'bg-teal-50 text-teal-800'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </button>
          );
        })}
        <span className="ml-auto flex items-center gap-1 pl-2 font-mono text-[11px] tabular-nums text-slate-500 whitespace-nowrap">
          <ListFilter className="h-3 w-3" />
          {filteredCount}
        </span>
      </div>
    </header>
  );
}
