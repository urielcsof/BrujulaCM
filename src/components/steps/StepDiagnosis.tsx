import { Plus, Trash2 } from 'lucide-react';
import {
  DATA_SOURCES_OPTIONS,
  FINDING_CATEGORIES,
  JOURNEY_STAGES,
} from '../../data/presets';
import { DiagnosisSection, Finding, PriorityLevel } from '../../types/strategy';
import {
  FormField,
  inputClassName,
  selectClassName,
  textareaClassName,
} from '../FormControls';

interface StepDiagnosisProps {
  value: DiagnosisSection;
  onChange: (next: DiagnosisSection) => void;
}

export function StepDiagnosis({ value, onChange }: StepDiagnosisProps) {
  const update = <K extends keyof DiagnosisSection>(
    key: K,
    fieldVal: DiagnosisSection[K]
  ) => {
    onChange({ ...value, [key]: fieldVal });
  };

  const toggleSource = (source: string) => {
    const exists = value.dataSources.includes(source);
    const next = exists
      ? value.dataSources.filter((s) => s !== source)
      : [...value.dataSources, source];
    update('dataSources', next);
  };

  const updateFinding = (index: number, patch: Partial<Finding>) => {
    const next = value.findings.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    update('findings', next);
  };

  const addFinding = () => {
    const nextIndex = value.findings.length + 1;
    const id = `H${String(nextIndex).padStart(2, '0')}`;
    update('findings', [
      ...value.findings,
      {
        id,
        category: 'Precio',
        journeyStage: 'Evaluación',
        evidence: '',
        hypothesis: '',
        priority: 'Media',
        pendingData: '',
      },
    ]);
  };

  const removeFinding = (index: number) => {
    const filtered = value.findings.filter((_, idx) => idx !== index);
    const reindexed = filtered.map((item, idx) => ({
      ...item,
      id: `H${String(idx + 1).padStart(2, '0')}`,
    }));
    update('findings', reindexed);
  };

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FormField
          label="Periodo comparable revisado"
          hint="Ejemplo: últimos 30 días o trimestre anterior en todos los canales."
        >
          <input
            type="text"
            value={value.analyzedPeriod}
            onChange={(e) => update('analyzedPeriod', e.target.value)}
            placeholder="Ej. Últimos 30 días previos al ciclo"
            className={inputClassName}
          />
        </FormField>

        <FormField
          label="Notas de contexto o cuota de conversación (opcional)"
          hint="Si comparas menciones con otras marcas, registra el mismo periodo y canales."
        >
          <input
            type="text"
            value={value.shareOfVoiceNotes}
            onChange={(e) => update('shareOfVoiceNotes', e.target.value)}
            placeholder="Ej. 24 mensajes analizados; sin pauta comparativa"
            className={inputClassName}
          />
        </FormField>
      </div>

      <FormField
        label="Fuentes revisadas en el diagnóstico"
        hint="Confirma qué fuentes permiten medir la situación actual antes de fijar metas."
      >
        <div className="flex flex-wrap gap-2 pt-1">
          {DATA_SOURCES_OPTIONS.map((source) => {
            const selected = value.dataSources.includes(source);
            return (
              <button
                key={source}
                type="button"
                onClick={() => toggleSource(source)}
                aria-pressed={selected}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  selected
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {source}
              </button>
            );
          })}
        </div>
      </FormField>

      <div className="border-t border-slate-200 pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Tabla de hallazgos (Entregable 1)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Separa siempre lo observado (dato) de lo inferido (hipótesis a contrastar).
            </p>
          </div>
          <button
            type="button"
            onClick={addFinding}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Agregar hallazgo
          </button>
        </div>

        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
          {value.findings.map((finding, idx) => (
            <div key={finding.id} className="py-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                    {finding.id}
                  </span>
                  <span className="text-xs text-slate-400">·</span>
                  <select
                    aria-label={`Categoría de ${finding.id}`}
                    value={finding.category}
                    onChange={(e) => updateFinding(idx, { category: e.target.value })}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                  >
                    {FINDING_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <select
                    aria-label={`Etapa de ${finding.id}`}
                    value={finding.journeyStage}
                    onChange={(e) => updateFinding(idx, { journeyStage: e.target.value })}
                    className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-800"
                  >
                    {JOURNEY_STAGES.map((stage) => (
                      <option key={stage} value={stage}>
                        {stage}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-1.5 text-xs text-slate-500">
                    Prioridad
                    <select
                      value={finding.priority}
                      onChange={(e) =>
                        updateFinding(idx, { priority: e.target.value as PriorityLevel })
                      }
                      className="rounded-md border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-800"
                    >
                      <option value="Alta">Alta</option>
                      <option value="Media">Media</option>
                      <option value="Baja">Baja</option>
                    </select>
                  </label>

                  {value.findings.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeFinding(idx)}
                      className="inline-flex items-center gap-1 text-xs text-slate-400 hover:text-red-700 transition-colors"
                      aria-label={`Eliminar ${finding.id}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Evidencia observada (Dato concreto)">
                  <textarea
                    rows={2}
                    value={finding.evidence}
                    onChange={(e) => updateFinding(idx, { evidence: e.target.value })}
                    placeholder="Ej. 15 de 24 mensajes preguntaron por el temario, la duración o la aplicación práctica."
                    className={textareaClassName}
                  />
                </FormField>

                <FormField label="Interpretación o hipótesis">
                  <textarea
                    rows={2}
                    value={finding.hypothesis}
                    onChange={(e) => updateFinding(idx, { hypothesis: e.target.value })}
                    placeholder="Ej. Mostrar un ejercicio real y explicar qué incluye facilitará la evaluación."
                    className={textareaClassName}
                  />
                </FormField>
              </div>

              <FormField label="Dato pendiente o línea base por confirmar (opcional)">
                <input
                  type="text"
                  value={finding.pendingData}
                  onChange={(e) => updateFinding(idx, { pendingData: e.target.value })}
                  placeholder="Ej. Confirmar tasa de paso de consulta en WhatsApp a cotización formal en CRM."
                  className={selectClassName}
                />
              </FormField>
            </div>
          ))}
        </div>
      </div>

      <FormField
        label="Problema prioritario que atenderá este ciclo"
        required
        hint="Elige un problema principal para concentrar la estrategia del periodo."
      >
        <textarea
          rows={3}
          value={value.priorityProblem}
          onChange={(e) => update('priorityProblem', e.target.value)}
          placeholder="Ej. Los responsables de capacitación no encuentran evidencia rápida de la aplicación práctica ni del alcance del taller, frenando las solicitudes de cotización."
          className={textareaClassName}
        />
      </FormField>
    </div>
  );
}
