import { FileDown, FileText } from 'lucide-react';

export type AppView = 'wizard' | 'report';

interface HeaderProps {
  activeView: AppView;
  savedCount: number;
  isDesktopInstalled: boolean;
  onChangeView: (view: AppView) => void;
  onOpenDatabase: () => void;
  onOpenInstall: () => void;
  onQuickExportPdf: () => void;
}

export function Header({
  activeView,
  savedCount,
  isDesktopInstalled,
  onChangeView,
  onOpenDatabase,
  onOpenInstall,
  onQuickExportPdf,
}: HeaderProps) {
  return (
    <header className="no-print sticky top-0 z-30 h-14 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => onChangeView('wizard')}
          className="font-display text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 hover:text-blue-700 transition-colors"
        >
          Brújula CM
        </button>

        {/* Zone 2: Clean Single-line Text Navigation Links (4 items max) */}
        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          <button
            type="button"
            onClick={() => onChangeView('wizard')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeView === 'wizard'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Cuestionario
          </button>
          <button
            type="button"
            onClick={onOpenDatabase}
            className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-slate-600 hover:text-slate-900 transition-colors tabular-nums"
          >
            Base de datos ({savedCount})
          </button>
          <button
            type="button"
            onClick={() => onChangeView('report')}
            className={`whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
              activeView === 'report'
                ? 'border-slate-900 text-slate-900'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            Vista del reporte
          </button>
          {!isDesktopInstalled && (
            <button
              type="button"
              onClick={onOpenInstall}
              className="whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent text-blue-700 hover:text-blue-900 transition-colors"
            >
              Instalar app
            </button>
          )}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          {activeView === 'wizard' ? (
            <button
              type="button"
              onClick={() => onChangeView('report')}
              className="inline-flex items-center gap-2 rounded-md bg-slate-900 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <FileText className="h-4 w-4" aria-hidden="true" />
              Ver reporte
            </button>
          ) : (
            <button
              type="button"
              onClick={onQuickExportPdf}
              className="inline-flex items-center gap-2 rounded-md bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap shrink-0"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              Descargar PDF
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
