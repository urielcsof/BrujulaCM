import { Plus, Trash2 } from 'lucide-react';
import { EditorialPillar, StrategyData, StrategySection } from '../../types/strategy';
import { buildOnePageStrategyFormula } from '../../utils/formulas';
import {
  FormField,
  FormulaPreview,
  inputClassName,
  textareaClassName,
} from '../FormControls';

interface StepStrategyProps {
  data: StrategyData;
  value: StrategySection;
  onChange: (next: StrategySection) => void;
}

export function StepStrategy({ data, value, onChange }: StepStrategyProps) {
  const update = <K extends keyof StrategySection>(
    key: K,
    fieldVal: StrategySection[K]
  ) => {
    onChange({ ...value, [key]: fieldVal });
  };

  const updatePillar = (index: number, patch: Partial<EditorialPillar>) => {
    const next = value.pillars.map((item, idx) =>
      idx === index ? { ...item, ...patch } : item
    );
    update('pillars', next);
  };

  const addPillar = () => {
    const id = `P${String(value.pillars.length + 1).padStart(2, '0')}`;
    update('pillars', [
      ...value.pillars,
      {
        id,
        name: '',
        questionSolved: '',
        availableProof: '',
        format: '',
        cta: '',
        indicator: '',
      },
    ]);
  };

  const removePillar = (index: number) => {
    const filtered = value.pillars.filter((_, idx) => idx !== index);
    const reindexed = filtered.map((item, idx) => ({
      ...item,
      id: `P${String(idx + 1).padStart(2, '0')}`,
    }));
    update('pillars', reindexed);
  };

  return (
    <div className="space-y-8">
      {/* Audiencia y problema */}
      <div className="space-y-5">
        <h2 className="text-base font-semibold text-slate-900">
          Audiencia, barrera y propuesta con prueba
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Segmento prioritario" required>
            <input
              type="text"
              value={value.targetSegment}
              onChange={(e) => update('targetSegment', e.target.value)}
              placeholder="Ej. Responsables de capacitación y líderes de equipo"
              className={inputClassName}
            />
          </FormField>

          <FormField label="Barrera principal que frena su avance" required>
            <input
              type="text"
              value={value.mainBarrier}
              onChange={(e) => update('mainBarrier', e.target.value)}
              placeholder="Ej. Desconocimiento del temario práctico y duración real"
              className={inputClassName}
            />
          </FormField>
        </div>

        <FormField
          label="Situación concreta en su recorrido"
          hint="Formato sugerido: «Cuando [situación], quiero [ver/saber] para [decisión]»."
        >
          <textarea
            rows={2}
            value={value.concreteSituation}
            onChange={(e) => update('concreteSituation', e.target.value)}
            placeholder="Ej. Cuando comparo talleres para mi equipo, quiero ver un ejercicio real y la carga de trabajo para justificar la inversión."
            className={textareaClassName}
          />
        </FormField>

        <FormField label="Evidencia del diagnóstico que sustenta esta barrera">
          <input
            type="text"
            value={value.barrierEvidence}
            onChange={(e) => update('barrierEvidence', e.target.value)}
            placeholder="Ej. 15 de 24 mensajes recientes preguntaron por temario o aplicación práctica (H01)."
            className={inputClassName}
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Propuesta de valor (qué ofrece y por qué importa)" required>
            <textarea
              rows={2}
              value={value.valueProposition}
              onChange={(e) => update('valueProposition', e.target.value)}
              placeholder="Ej. Talleres de IA aplicada a tareas reales del equipo con resultados aplicables desde el día uno."
              className={textareaClassName}
            />
          </FormField>

          <FormField label="Prueba disponible (cómo se demuestra)">
            <textarea
              rows={2}
              value={value.proofMethod}
              onChange={(e) => update('proofMethod', e.target.value)}
              placeholder="Ej. Demostraciones breves de tareas reales y ficha clara de temario y criterios."
              className={textareaClassName}
            />
          </FormField>
        </div>

        <FormField label="Acción esperada de la audiencia" required>
          <input
            type="text"
            value={value.expectedAction}
            onChange={(e) => update('expectedAction', e.target.value)}
            placeholder="Ej. Soliciten la ficha del taller y una cotización formal por WhatsApp"
            className={inputClassName}
          />
        </FormField>
      </div>

      {/* Papel de cada canal */}
      <div className="border-t border-slate-200 pt-7 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Papel de cada canal en el recorrido
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Asigna cada función según el comportamiento observado de la audiencia y la capacidad real del equipo.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="space-y-2.5">
            <FormField label="Canal de descubrimiento" required>
              <input
                type="text"
                value={value.discoveryChannel}
                onChange={(e) => update('discoveryChannel', e.target.value)}
                placeholder="Ej. Instagram"
                className={inputClassName}
              />
            </FormField>
            <textarea
              rows={2}
              value={value.discoveryRole}
              onChange={(e) => update('discoveryRole', e.target.value)}
              placeholder="Función: mostrar aplicaciones concretas y captar atención."
              className={textareaClassName}
            />
          </div>

          <div className="space-y-2.5">
            <FormField label="Canal de atención">
              <input
                type="text"
                value={value.attentionChannel}
                onChange={(e) => update('attentionChannel', e.target.value)}
                placeholder="Ej. WhatsApp Business"
                className={inputClassName}
              />
            </FormField>
            <textarea
              rows={2}
              value={value.attentionRole}
              onChange={(e) => update('attentionRole', e.target.value)}
              placeholder="Función: resolver dudas, enviar ficha y cumplir SLA."
              className={textareaClassName}
            />
          </div>

          <div className="space-y-2.5">
            <FormField label="Canal de conversión">
              <input
                type="text"
                value={value.conversionChannel}
                onChange={(e) => update('conversionChannel', e.target.value)}
                placeholder="Ej. WhatsApp + CRM"
                className={inputClassName}
              />
            </FormField>
            <textarea
              rows={2}
              value={value.conversionRole}
              onChange={(e) => update('conversionRole', e.target.value)}
              placeholder="Función: registrar solicitudes calificadas con origen trazable."
              className={textareaClassName}
            />
          </div>
        </div>
      </div>

      {/* Pilares editoriales */}
      <div className="border-t border-slate-200 pt-7">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Pilares editoriales estratégicos
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Define los temas que responden dudas reales (no guiones de publicaciones, sino criterio estratégico).
            </p>
          </div>
          <button
            type="button"
            onClick={addPillar}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            Agregar pilar
          </button>
        </div>

        <div className="divide-y divide-slate-200 border-t border-b border-slate-200">
          {value.pillars.map((pillar, idx) => (
            <div key={pillar.id} className="py-5 space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs font-semibold text-blue-700 tabular-nums">
                  {pillar.id}
                </span>
                {value.pillars.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removePillar(idx)}
                    className="text-slate-400 hover:text-red-700 transition-colors"
                    aria-label={`Eliminar ${pillar.id}`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Nombre del pilar">
                  <input
                    type="text"
                    value={pillar.name}
                    onChange={(e) => updatePillar(idx, { name: e.target.value })}
                    placeholder="Ej. Demostraciones de tareas"
                    className={inputClassName}
                  />
                </FormField>

                <FormField label="Formato principal">
                  <input
                    type="text"
                    value={pillar.format}
                    onChange={(e) => updatePillar(idx, { format: e.target.value })}
                    placeholder="Ej. Reels breves / Ficha destacada"
                    className={inputClassName}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Duda o objeción que resuelve">
                  <input
                    type="text"
                    value={pillar.questionSolved}
                    onChange={(e) => updatePillar(idx, { questionSolved: e.target.value })}
                    placeholder="Ej. ¿Cómo se aplica la IA en el trabajo diario de un equipo?"
                    className={inputClassName}
                  />
                </FormField>

                <FormField label="Prueba disponible">
                  <input
                    type="text"
                    value={pillar.availableProof}
                    onChange={(e) => updatePillar(idx, { availableProof: e.target.value })}
                    placeholder="Ej. Ejercicios reales del taller"
                    className={inputClassName}
                  />
                </FormField>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField label="Llamada a la acción (CTA)">
                  <input
                    type="text"
                    value={pillar.cta}
                    onChange={(e) => updatePillar(idx, { cta: e.target.value })}
                    placeholder="Ej. Solicitar ficha por WhatsApp"
                    className={inputClassName}
                  />
                </FormField>

                <FormField label="Indicador asociado">
                  <input
                    type="text"
                    value={pillar.indicator}
                    onChange={(e) => updatePillar(idx, { indicator: e.target.value })}
                    placeholder="Ej. Consultas originadas con enlace identificado"
                    className={inputClassName}
                  />
                </FormField>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Atención vs intención y continuidad */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FormField label="Contenido de atención (descubrimiento)">
          <textarea
            rows={2}
            value={value.attentionContentApproach}
            onChange={(e) => update('attentionContentApproach', e.target.value)}
            placeholder="Ej. Demostraciones breves o preguntas relevantes para captar interés."
            className={textareaClassName}
          />
        </FormField>

        <FormField label="Contenido de intención (evaluación)">
          <textarea
            rows={2}
            value={value.intentionContentApproach}
            onChange={(e) => update('intentionContentApproach', e.target.value)}
            placeholder="Ej. Evidencia, condiciones, temario y un paso claro para avanzar."
            className={textareaClassName}
          />
        </FormField>

        <FormField label="Continuidad (preguntas recurrentes)">
          <textarea
            rows={2}
            value={value.continuityPlan}
            onChange={(e) => update('continuityPlan', e.target.value)}
            placeholder="Ej. Ficha visible permanente en destacados y respuestas rápidas verificadas."
            className={textareaClassName}
          />
        </FormField>

        <FormField label="Campañas del periodo">
          <textarea
            rows={2}
            value={value.campaignPlan}
            onChange={(e) => update('campaignPlan', e.target.value)}
            placeholder="Ej. Ciclo de 30 días con cierre definido y capacidad de seguimiento validada."
            className={textareaClassName}
          />
        </FormField>
      </div>

      <FormulaPreview
        label="Vista previa — Estrategia de una página (Fórmula del framework)"
        formula={buildOnePageStrategyFormula({ ...data, strategy: value })}
      />
    </div>
  );
}
