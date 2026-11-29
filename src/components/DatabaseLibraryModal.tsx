import React, { useMemo, useRef, useState } from 'react';
import {
  Copy,
  Database,
  Download,
  FolderOpen,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { DatabaseEngineInfo, StoredStrategyRecord } from '../db/localDb';
import { WORKFLOW_STEPS } from '../types/strategy';
import { countCompletedSteps, getStepCompletion } from '../utils/formulas';

interface DatabaseLibraryModalProps {
  open: boolean;
  records: StoredStrategyRecord[];
  activeId: string;
  dbInfo: DatabaseEngineInfo;
  onClose: () => void;
  onSelectRecord: (id: string) => void;
  onCreateNew: () => void;
  onCreateExample: () => void;
  onDuplicateRecord: (record: StoredStrategyRecord) => void;
  onDeleteRecord: (id: string) => void;
  onExportDatabaseBackup: () => void;
  onImportDatabaseBackup: (file: File) => void;
  onOpenDataFolder: () => void;
}

export function DatabaseLibraryModal({
  open,
  records,
  activeId,
  dbInfo,
  onClose,
  onSelectRecord,
  onCreateNew,
  onCreateExample,
  onDuplicateRecord,
  onDeleteRecord,
  onExportDatabaseBackup,
  onImportDatabaseBackup,
  onOpenDataFolder,
}: DatabaseLibraryModalProps) {
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return records;
    return records.filter((rec) => {
      const brand = (rec.data.context.brandName || rec.title).toLowerCase();
      const obj = (rec.data.context.businessObjective || '').toLowerCase();
      const channels = rec.data.context.channels.join(' ').toLowerCase();
      return brand.includes(q) || obj.includes(q) || channels.includes(q);
    });
  }, [records, query]);

  if (!open) return null;

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImportDatabaseBackup(file);
      e.target.value = '';
    }
  };

  const formatDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString('es-ES', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch {
      return iso;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="db-library-title"
      className="no-print fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
    >
      <div className="flex max-h-[88vh] w-full max-w-3xl flex-col rounded-xl border border-slate-200 bg-white shadow-xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-6 py-5">
          <div>
            <h2
              id="db-library-title"
              className="text-lg font-semibold text-slate-900"
            >
              Base de datos local de estrategias
            </h2>
            <p className="mt-1 text-xs text-slate-500">
              Motor: <strong className="font-medium text-slate-700">{dbInfo.engine}</strong>
              <span aria-hidden="true"> · </span>
              <span className="tabular-nums">
                {records.length} {records.length === 1 ? 'estrategia guardada' : 'estrategias guardadas'}
              </span>
              <span aria-hidden="true"> · </span>
              Funciona sin conexión a internet
            </p>
            {dbInfo.dbPath && (
              <p className="mt-1 font-mono text-[11px] text-slate-400 break-all">
                {dbInfo.dbPath}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar base de datos"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 bg-slate-50/70 px-6 py-3.5">
          <div className="relative flex-1 min-w-[200px]">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar por marca, objetivo o canal..."
              className="w-full rounded-md border border-slate-200 bg-white py-1.5 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-700 focus:outline-none focus:ring-1 focus:ring-blue-700"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onCreateExample();
                onClose();
              }}
              className="rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Añadir caso de ejemplo
            </button>
            <button
              type="button"
              onClick={() => {
                onCreateNew();
                onClose();
              }}
              className="inline-flex items-center gap-1.5 rounded-md bg-slate-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Nueva marca
            </button>
          </div>
        </div>

        {/* Strategy List */}
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {filtered.length === 0 ? (
            <div className="py-12 text-center">
              <Database className="mx-auto h-7 w-7 text-slate-300" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-slate-700">
                No se encontraron estrategias con «{query}»
              </p>
              <button
                type="button"
                onClick={() => setQuery('')}
                className="mt-3 text-xs font-medium text-blue-700 hover:underline"
              >
                Mostrar todas las estrategias
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200">
              {filtered.map((rec) => {
                const isActive = rec.id === activeId;
                const completed = countCompletedSteps(getStepCompletion(rec.data));
                const brandTitle =
                  rec.data.context.brandName.trim() || rec.title || 'Sin nombre de marca';
                const isDeleting = confirmDeleteId === rec.id;

                return (
                  <div
                    key={rec.id}
                    className={`py-4 flex flex-wrap items-center justify-between gap-4 ${
                      isActive ? 'bg-blue-50/40 -mx-3 px-3 rounded-lg' : ''
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectRecord(rec.id);
                        onClose();
                      }}
                      className="min-w-0 flex-1 text-left group"
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 truncate">
                          {brandTitle}
                        </span>
                        {isActive && (
                          <span className="text-xs font-medium text-blue-700 shrink-0">
                            · Activa
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-600 line-clamp-1">
                        {rec.data.context.businessObjective.trim() ||
                          'Sin objetivo de negocio registrado'}
                      </p>
                      <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 tabular-nums">
                        <span>
                          Avance: {completed}/{WORKFLOW_STEPS.length} secciones
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>Ciclo: {rec.data.context.cycleDuration || '30 días'}</span>
                        <span aria-hidden="true">·</span>
                        <span>Actualizado: {formatDate(rec.updatedAt)}</span>
                      </div>
                    </button>

                    <div className="flex items-center gap-2 shrink-0">
                      {isDeleting ? (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50"
                          >
                            Cancelar
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              onDeleteRecord(rec.id);
                              setConfirmDeleteId(null);
                            }}
                            className="rounded-md bg-red-700 px-2.5 py-1 text-xs font-medium text-white hover:bg-red-800"
                          >
                            Confirmar
                          </button>
                        </div>
                      ) : (
                        <>
                          <button
                            type="button"
                            onClick={() => onDuplicateRecord(rec)}
                            title="Duplicar para nuevo ciclo"
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors"
                          >
                            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                            Duplicar
                          </button>
                          {records.length > 1 && (
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(rec.id)}
                              title="Eliminar estrategia"
                              aria-label={`Eliminar ${brandTitle}`}
                              className="rounded-md border border-slate-200 bg-white p-1.5 text-slate-400 hover:border-red-200 hover:text-red-700 transition-colors"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer backup actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/70 px-6 py-4 rounded-b-xl">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onExportDatabaseBackup}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Exportar respaldo completo (.json)
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Restaurar respaldo (.json)
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            {dbInfo.isDesktopElectron && (
              <button
                type="button"
                onClick={onOpenDataFolder}
                className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
              >
                <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                Abrir carpeta SQLite
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-slate-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-slate-800 transition-colors"
          >
            Listo
          </button>
        </div>
      </div>
    </div>
  );
}
