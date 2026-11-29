import { Check, Database, MonitorDown, Plus } from 'lucide-react';
import { DatabaseEngineInfo } from '../db/localDb';
import { StepId, WORKFLOW_STEPS } from '../types/strategy';
import { StepStatus } from '../utils/formulas';

interface StepSidebarProps {
  currentStep: StepId;
  statuses: Record<StepId, StepStatus>;
  completedCount: number;
  brandName: string;
  savedCount: number;
  dbInfo: DatabaseEngineInfo;
  isDesktopInstalled: boolean;
  onSelectStep: (step: StepId) => void;
  onOpenDatabase: () => void;
  onOpenInstall: () => void;
  onCreateNewStrategy: () => void;
  onLoadExample: () => void;
}

const STATUS_LABEL: Record<StepStatus, string> = {
  complete: 'Completo',
  in_progress: 'En progreso',
  empty: 'Pendiente',
};

export function StepSidebar({
  currentStep,
  statuses,
  completedCount,
  brandName,
  savedCount,
  dbInfo,
  isDesktopInstalled,
  onSelectStep,
  onOpenDatabase,
  onOpenInstall,
  onCreateNewStrategy,
  onLoadExample,
}: StepSidebarProps) {
  return (
    <>
      {/* Mobile step selector bar */}
      <div className="lg:hidden border-b border-slate-200 bg-white px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
          <span className="text-xs font-medium text-slate-500 tabular-nums">
            Avance: {completedCount} de {WORKFLOW_STEPS.length} secciones
          </span>
          <div className="flex items-center gap-3 text-xs font-medium text-slate-600">
            <button type="button" onClick={onOpenDatabase} className="hover:text-slate-900">
              Base de datos ({savedCount})
            </button>
            {!isDesktopInstalled && (
              <>
                <span aria-hidden="true" className="text-slate-300">·</span>
                <button type="button" onClick={onOpenInstall} className="text-blue-700 hover:text-blue-900">
                  Instalar
                </button>
              </>
            )}
          </div>
        </div>
        <select
          aria-label="Seleccionar sección del cuestionario"
          value={currentStep}
          onChange={(e) => onSelectStep(e.target.value as StepId)}
          className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-900"
        >
          {WORKFLOW_STEPS.map((step) => (
            <option key={step.id} value={step.id}>
              {step.index}. {step.shortTitle} — {STATUS_LABEL[statuses[step.id]]}
            </option>
          ))}
        </select>
      </div>

      {/* Desktop persistent left sidebar */}
      <aside className="hidden lg:flex lg:w-[276px] lg:shrink-0 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white">
        <div className="sticky top-14 flex h-[calc(100vh-3.5rem)] flex-col justify-between overflow-y-auto px-5 py-6">
          <div>
            {/* Active strategy header & quick DB switcher */}
            <div className="mb-6">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500">Estrategia activa</p>
                <button
                  type="button"
                  onClick={onOpenDatabase}
                  className="text-xs font-medium text-blue-700 hover:underline whitespace-nowrap tabular-nums"
                >
                  Cambiar ({savedCount})
                </button>
              </div>
              <p className="mt-1 text-sm font-semibold text-slate-900 truncate">
                {brandName.trim() || 'Sin nombre de marca'}
              </p>
              <div className="mt-3 flex items-center justify-between text-xs text-slate-500 tabular-nums">
                <span>Secciones completas</span>
                <span className="font-mono font-medium text-slate-800">
                  {completedCount}/{WORKFLOW_STEPS.length}
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-blue-700 transition-transform duration-200 origin-left"
                  style={{
                    transform: `scaleX(${completedCount / WORKFLOW_STEPS.length})`,
                  }}
                />
              </div>
            </div>

            <nav aria-label="Pasos del framework" className="space-y-1">
              {WORKFLOW_STEPS.map((step) => {
                const isActive = step.id === currentStep;
                const status = statuses[step.id];

                return (
                  <button
                    key={step.id}
                    type="button"
                    onClick={() => onSelectStep(step.id)}
                    className={`w-full flex items-start gap-3 rounded-md px-3 py-2.5 text-left transition-colors duration-150 ${
                      isActive
                        ? 'bg-slate-100 text-slate-900'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`}
                  >
                    <span
                      className={`mt-0.5 font-mono text-xs tabular-nums shrink-0 ${
                        isActive ? 'font-semibold text-blue-700' : 'text-slate-400'
                      }`}
                    >
                      {step.index}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span
                        className={`block text-sm leading-snug truncate ${
                          isActive ? 'font-semibold text-slate-900' : 'font-medium'
                        }`}
                      >
                        {step.shortTitle}
                      </span>
                      <span className="mt-0.5 flex items-center gap-1 text-xs text-slate-500">
                        {status === 'complete' && (
                          <Check className="h-3 w-3 text-emerald-700 shrink-0" aria-hidden="true" />
                        )}
                        <span className={status === 'complete' ? 'text-emerald-700' : ''}>
                          {STATUS_LABEL[status]}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="mt-8 border-t border-slate-200 pt-5 space-y-2.5">
            <div className="flex items-center justify-between text-xs text-slate-500">
              <span>{dbInfo.engine}</span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={onOpenDatabase}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                Mis marcas
              </button>
              <button
                type="button"
                onClick={onCreateNewStrategy}
                className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                Nueva
              </button>
            </div>

            <div className="flex items-center justify-between pt-1 text-xs">
              <button
                type="button"
                onClick={onLoadExample}
                className="font-medium text-slate-600 hover:text-slate-900 transition-colors"
              >
                Cargar ejemplo IA
              </button>
              {!isDesktopInstalled && (
                <button
                  type="button"
                  onClick={onOpenInstall}
                  className="inline-flex items-center gap-1 font-medium text-blue-700 hover:text-blue-900 transition-colors"
                >
                  <MonitorDown className="h-3.5 w-3.5" aria-hidden="true" />
                  Instalador
                </button>
              )}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
