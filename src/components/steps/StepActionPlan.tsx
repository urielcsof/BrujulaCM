import { ListPlus, Plus, Trash2 } from 'lucide-react';
import { buildStarterActionPlan } from '../../data/presets';
import {
  ActionItem,
  ActionPlanSection,
  ActionStatus,
  PriorityLevel,
  StrategyData,
} from '../../types/strategy';
import { FormField, inputClassName, textareaClassName } from '../FormControls';

interface StepActionPlanProps {
  data: StrategyData;
  value: ActionPlanSection;
  onChange: (next: ActionPlanSection) => void;
}

export function StepActionPlan({ data, value, onChange }: StepActionPlanProps) {
  const updateAction = (index: number, patch: Partial<ActionItem>) => {
    const next = value.actions.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    onChange({ ...value, actions: next });
  };

  const addAction = () => {
    const id = `A${String(value.actions.length + 1).padStart(2, '0')}`;
    onChange({
      ...value,
      actions: [
        ...value.actions,
        {
          id,
          priority: 'Media',
          linkedReference: '',
          actionDeliverable: '',
          responsible: 'CM',
          approver: '',
          consultedInformed: '',
          backupApprover: '',
          whenDependency: '',
          effortCost: '',
          closureEvidence: '',
          status: 'Pendiente',
        },
      ],
    });
  };

  const removeAction = (index: number) => {
    const filtered = value.actions.filter((_, idx) => idx !== index);
    const reindexed = filtered.map((item, idx) => ({
      ...item,
      id: `A${String(idx + 1).padStart(2, '0')}`,
    }));
    onChange({ ...value, actions: reindexed });
  };

  const generateStarterPlan = () => {
    const starter = buildStarterActionPlan(data);
    onChange({ ...value, actions: starter });
  };

  const toggleCheck = (key: keyof ActionPlanSection['checklist']) => {
    onChange({
      ...value,
      checklist: {
        ...value.checklist,
        [key]: !value.checklist[key],
      },
    });
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Matriz de acciones del Community Manager (RACI)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Planea primero lo que habilita el resto (accesos, medición, atención). Nombra una sola persona A (aprueba) por tarea.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={generateStarterPlan}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            <ListPlus className="h-3.5 w-3.5 text-blue-700" aria-hidden="true" />
            Sugerir plan base de 30 días
          </button>
          <button
            type="button"
            onClick={addAction}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Agregar acción
          </button>
        </div>
      </div>

      <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
        {value.actions.map((action, idx) => (
          <div key={action.id} className="py-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  {action.id}
                </span>
                <span className="text-xs text-slate-400">·</span>
                <label className="flex items-center gap-1.5 text-xs text-slate-500">
                  Prioridad
                  <select
                    value={action.priority}
                    onChange={(e) =>
                      updateAction(idx, { priority: e.target.value as PriorityLevel })
                    }
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                  >
                    <option value="Alta">Alta</option>
                    <option value="Media">Media</option>
                    <option value="Baja">Baja</option>
                  </select>
                </label>

                <label className="flex items-center gap-1.5 text-xs text-slate-500">
                  Estado
                  <select
                    value={action.status}
                    onChange={(e) =>
                      updateAction(idx, { status: e.target.value as ActionStatus })
                    }
                    className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                  >
                    <option value="Pendiente">Pendiente</option>
                    <option value="En curso">En curso</option>
                    <option value="En revisión">En revisión</option>
                    <option value="Cerrada">Cerrada</option>
                  </select>
                </label>
              </div>

              {value.actions.length > 1 && (
                <button
                  type="button"
                  onClick={() => removeAction(idx)}
                  className="text-slate-400 hover:text-red-700 transition-colors"
                  aria-label={`Eliminar ${action.id}`}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField label="Hallazgo, hipótesis u objetivo" className="md:col-span-1">
                <input
                  type="text"
                  value={action.linkedReference}
                  onChange={(e) =>
                    updateAction(idx, { linkedReference: e.target.value })
                  }
                  placeholder="Ej. H01 / Objetivo principal"
                  className={inputClassName}
                />
              </FormField>

              <FormField label="Acción y entregable verificable" className="md:col-span-2">
                <textarea
                  rows={2}
                  value={action.actionDeliverable}
                  onChange={(e) =>
                    updateAction(idx, { actionDeliverable: e.target.value })
                  }
                  placeholder="Ej. Confirmar línea base, configurar origen UTM y criterio de calificación en CRM."
                  className={textareaClassName}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              <FormField label="Ejecuta (R)">
                <input
                  type="text"
                  value={action.responsible}
                  onChange={(e) => updateAction(idx, { responsible: e.target.value })}
                  placeholder="Ej. CM"
                  className={inputClassName}
                />
              </FormField>

              <FormField label="Aprueba (A — 1 persona)">
                <input
                  type="text"
                  value={action.approver}
                  onChange={(e) => updateAction(idx, { approver: e.target.value })}
                  placeholder="Ej. Ventas / Marketing"
                  className={inputClassName}
                />
              </FormField>

              <FormField label="Consultado / Informado (C/I)">
                <input
                  type="text"
                  value={action.consultedInformed}
                  onChange={(e) =>
                    updateAction(idx, { consultedInformed: e.target.value })
                  }
                  placeholder="Ej. C: Producto / I: Dirección"
                  className={inputClassName}
                />
              </FormField>

              <FormField label="Suplente de aprobación">
                <input
                  type="text"
                  value={action.backupApprover}
                  onChange={(e) =>
                    updateAction(idx, { backupApprover: e.target.value })
                  }
                  placeholder="Ej. Líder suplente"
                  className={inputClassName}
                />
              </FormField>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FormField label="Fecha / Cuándo y dependencia">
                <input
                  type="text"
                  value={action.whenDependency}
                  onChange={(e) =>
                    updateAction(idx, { whenDependency: e.target.value })
                  }
                  placeholder="Ej. Días 1–3 · Accesos al CRM"
                  className={inputClassName}
                />
              </FormField>

              <FormField label="Esfuerzo o costo">
                <input
                  type="text"
                  value={action.effortCost}
                  onChange={(e) => updateAction(idx, { effortCost: e.target.value })}
                  placeholder="Ej. 4 horas / Producción interna"
                  className={inputClassName}
                />
              </FormField>

              <FormField label="Evidencia o indicador de cierre">
                <input
                  type="text"
                  value={action.closureEvidence}
                  onChange={(e) =>
                    updateAction(idx, { closureEvidence: e.target.value })
                  }
                  placeholder="Ej. Consulta de prueba registrada en CRM"
                  className={inputClassName}
                />
              </FormField>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">
          Verificación operativa antes de ejecutar
        </h2>
        <p className="text-xs text-slate-500">
          Marca los controles habilitadores que ya están listos antes de iniciar el ciclo.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {(
            [
              ['accessesVerified', 'Accesos y permisos a canales y CRM confirmados'],
              ['trackingUtmTested', 'Enlaces identificados (UTM) probados hasta el destino'],
              ['contactRouteTested', 'Recorrido completo probado desde publicación hasta consulta'],
              ['singleApproverAssigned', 'Una sola persona A (aprobador) asignada por tarea'],
              ['backupAssigned', 'Suplente registrado para aprobaciones que puedan bloquear'],
            ] as const
          ).map(([key, label]) => (
            <label
              key={key}
              className="flex items-start gap-2.5 rounded-md border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-700 cursor-pointer hover:bg-slate-50 transition-colors"
            >
              <input
                type="checkbox"
                checked={value.checklist[key]}
                onChange={() => toggleCheck(key)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
              />
              <span className="leading-snug">{label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
