import { RotateCcw } from 'lucide-react';
import { createDefaultEscalationMatrix } from '../../data/presets';
import { AttentionCrisisSection, EscalationRow } from '../../types/strategy';
import { FormField, inputClassName, textareaClassName } from '../FormControls';

interface StepAttentionProps {
  value: AttentionCrisisSection;
  onChange: (next: AttentionCrisisSection) => void;
}

export function StepAttention({ value, onChange }: StepAttentionProps) {
  const update = <K extends keyof AttentionCrisisSection>(
    key: K,
    fieldVal: AttentionCrisisSection[K]
  ) => {
    onChange({ ...value, [key]: fieldVal });
  };

  const updateRow = (index: number, patch: Partial<EscalationRow>) => {
    const next = value.escalationMatrix.map((row, idx) =>
      idx === index ? { ...row, ...patch } : row
    );
    update('escalationMatrix', next);
  };

  const resetMatrix = () => {
    update('escalationMatrix', createDefaultEscalationMatrix());
  };

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <h2 className="text-base font-semibold text-slate-900">
          Cobertura, SLA y respuesta útil
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Días y horario de cobertura" required>
            <input
              type="text"
              value={value.coverageDaysHours}
              onChange={(e) => update('coverageDaysHours', e.target.value)}
              placeholder="Ej. Lunes a viernes de 9:00 a 18:00 h"
              className={inputClassName}
            />
          </FormField>

          <FormField label="Tiempo máximo de primera respuesta (SLA)" required>
            <input
              type="text"
              value={value.firstResponseSla}
              onChange={(e) => update('firstResponseSla', e.target.value)}
              placeholder="Ej. Menos de 4 horas hábiles"
              className={inputClassName}
            />
          </FormField>
        </div>

        <FormField label="Ventanas de revisión de bandejas y comentarios">
          <input
            type="text"
            value={value.reviewWindows}
            onChange={(e) => update('reviewWindows', e.target.value)}
            placeholder="Ej. 3 bloques diarios (9:30, 13:30 y 17:00 h)"
            className={inputClassName}
          />
        </FormField>

        <label className="flex items-center gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={value.includesAdComments}
            onChange={(e) => update('includesAdComments', e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-blue-700 focus:ring-blue-700"
          />
          <span>Incluir revisión sistemática de comentarios en anuncios activos</span>
        </label>

        <FormField
          label="Definición de primera respuesta útil"
          required
          hint="Acuerda qué cuenta como respuesta útil para evitar cerrar casos con respuestas vacías."
        >
          <textarea
            rows={2}
            value={value.usefulResponseDefinition}
            onChange={(e) => update('usefulResponseDefinition', e.target.value)}
            placeholder="Ej. Contesta la pregunta con información verificada, solicita el dato faltante o confirma quién dará seguimiento y cuándo."
            className={textareaClassName}
          />
        </FormField>
      </div>

      {/* Matriz de escalamiento */}
      <div className="border-t border-slate-200 pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Matriz de atención y escalamiento
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Cada caso escalado debe llevar etiqueta, evidencia mínima, hora de detección, responsable y próxima actualización.
            </p>
          </div>
          <button
            type="button"
            onClick={resetMatrix}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Restaurar matriz base
          </button>
        </div>

        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
          {value.escalationMatrix.map((row, idx) => (
            <div key={row.id} className="py-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-900">
                <span className="font-mono text-blue-700">{row.id}</span>
                <span className="text-slate-400">·</span>
                <span>{row.situation}</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <FormField label="Acción inmediata">
                  <textarea
                    rows={2}
                    value={row.action}
                    onChange={(e) => updateRow(idx, { action: e.target.value })}
                    className={textareaClassName}
                  />
                </FormField>
                <FormField label="Ruta y responsables">
                  <textarea
                    rows={2}
                    value={row.route}
                    onChange={(e) => updateRow(idx, { route: e.target.value })}
                    className={textareaClassName}
                  />
                </FormField>
                <FormField label="Plazo de respuesta / escalamiento">
                  <textarea
                    rows={2}
                    value={row.sla}
                    onChange={(e) => updateRow(idx, { sla: e.target.value })}
                    className={textareaClassName}
                  />
                </FormField>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Protocolo de crisis */}
      <div className="border-t border-slate-200 pt-7 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Manual básico de crisis y automatizaciones
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Define quién decide, cómo se comunican internamente y cuándo se pausan publicaciones programadas.
          </p>
        </div>

        <FormField label="Criterios de activación de crisis">
          <textarea
            rows={2}
            value={value.crisisActivationCriteria}
            onChange={(e) => update('crisisActivationCriteria', e.target.value)}
            placeholder="Ej. Reclamos masivos reiterados, falla grave de servicio, exposición de datos personales o suplantación."
            className={textareaClassName}
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Responsable de crisis" required>
            <input
              type="text"
              value={value.crisisOwner}
              onChange={(e) => update('crisisOwner', e.target.value)}
              placeholder="Ej. Dirección de Comunicación / Marketing"
              className={inputClassName}
            />
          </FormField>

          <FormField label="Suplente de crisis">
            <input
              type="text"
              value={value.crisisBackup}
              onChange={(e) => update('crisisBackup', e.target.value)}
              placeholder="Ej. Dirección General"
              className={inputClassName}
            />
          </FormField>

          <FormField label="Canal interno prioritario">
            <input
              type="text"
              value={value.internalChannel}
              onChange={(e) => update('internalChannel', e.target.value)}
              placeholder="Ej. Canal de alertas en Slack / Grupo directivo"
              className={inputClassName}
            />
          </FormField>

          <FormField label="Vocería oficial">
            <input
              type="text"
              value={value.spokesperson}
              onChange={(e) => update('spokesperson', e.target.value)}
              placeholder="Ej. Dirección de Capacitación / Dirección General"
              className={inputClassName}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Regla para pausar publicaciones programadas">
            <textarea
              rows={2}
              value={value.pausePostsRule}
              onChange={(e) => update('pausePostsRule', e.target.value)}
              placeholder="Ej. Pausar inmediatamente toda publicación programada hasta definir postura oficial."
              className={textareaClassName}
            />
          </FormField>

          <FormField label="Guía de mensaje inicial y hora de actualización">
            <textarea
              rows={2}
              value={value.initialMessageGuideline}
              onChange={(e) => update('initialMessageGuideline', e.target.value)}
              placeholder="Ej. Acusar recibo, confirmar investigación y dar canal privado sin especular."
              className={textareaClassName}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Frecuencia de actualización en crisis">
            <input
              type="text"
              value={value.updateCadence}
              onChange={(e) => update('updateCadence', e.target.value)}
              placeholder="Ej. Interna cada 60 min; externa según vocería"
              className={inputClassName}
            />
          </FormField>

          <FormField label="Validación de respuestas automatizadas (si existen)">
            <input
              type="text"
              value={value.automationValidationNotes}
              onChange={(e) => update('automationValidationNotes', e.target.value)}
              placeholder="Ej. Transferir a una persona cuando la consulta salga del alcance previsto."
              className={inputClassName}
            />
          </FormField>
        </div>
      </div>
    </div>
  );
}
