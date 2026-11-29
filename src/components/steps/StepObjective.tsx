import { PURPOSE_TEMPLATES } from '../../data/presets';
import { ObjectiveSection, PurposeType, StrategyData } from '../../types/strategy';
import { buildObjectiveFormula } from '../../utils/formulas';
import {
  FormField,
  FormulaPreview,
  inputClassName,
  textareaClassName,
} from '../FormControls';

interface StepObjectiveProps {
  data: StrategyData;
  value: ObjectiveSection;
  onChange: (next: ObjectiveSection) => void;
}

const PURPOSES: PurposeType[] = [
  'Dar a conocer la marca',
  'Generar oportunidades',
  'Mejorar atención',
  'Cuidar reputación',
  'Personalizado',
];

export function StepObjective({ data, value, onChange }: StepObjectiveProps) {
  const update = <K extends keyof ObjectiveSection>(
    key: K,
    fieldVal: ObjectiveSection[K]
  ) => {
    onChange({ ...value, [key]: fieldVal });
  };

  const updateGuardrail = <K extends keyof ObjectiveSection['guardrail']>(
    key: K,
    fieldVal: string
  ) => {
    onChange({
      ...value,
      guardrail: {
        ...value.guardrail,
        [key]: fieldVal,
      },
    });
  };

  const applyPurposeTemplate = (purpose: PurposeType) => {
    if (purpose === 'Personalizado') {
      update('purpose', purpose);
      return;
    }
    const tpl = PURPOSE_TEMPLATES[purpose];
    onChange({
      ...value,
      purpose,
      mainIndicator: tpl.indicator,
      measurementCondition: tpl.condition,
      guardrail: {
        ...value.guardrail,
        indicator: value.guardrail.indicator.trim() || tpl.guardrailIndicator,
        measurementCondition:
          value.guardrail.measurementCondition.trim() || tpl.guardrailCondition,
      },
    });
  };

  return (
    <div className="space-y-8">
      <FormField
        label="Propósito principal del ciclo"
        hint="Seleccionar un propósito aplica el indicador principal y la condición de medición sugeridos por el framework (puedes editarlos libremente)."
      >
        <div className="flex flex-wrap gap-2 pt-1">
          {PURPOSES.map((purpose) => {
            const active = value.purpose === purpose;
            return (
              <button
                key={purpose}
                type="button"
                onClick={() => applyPurposeTemplate(purpose)}
                aria-pressed={active}
                className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                {purpose}
              </button>
            );
          })}
        </div>
      </FormField>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FormField label="Indicador principal" required>
          <input
            type="text"
            value={value.mainIndicator}
            onChange={(e) => update('mainIndicator', e.target.value)}
            placeholder="Ej. Consultas calificadas únicas de redes"
            className={inputClassName}
          />
        </FormField>

        <FormField label="Plazo del objetivo">
          <input
            type="text"
            value={value.timeframe}
            onChange={(e) => update('timeframe', e.target.value)}
            placeholder="Ej. 30 días"
            className={inputClassName}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        <FormField label="Línea base (valor actual)" required>
          <input
            type="text"
            value={value.baseline}
            onChange={(e) => update('baseline', e.target.value)}
            placeholder="Ej. 10 consultas"
            className={`${inputClassName} tabular-nums`}
          />
        </FormField>

        <FormField label="Meta del ciclo" required>
          <input
            type="text"
            value={value.target}
            onChange={(e) => update('target', e.target.value)}
            placeholder="Ej. 16 consultas"
            className={`${inputClassName} tabular-nums`}
          />
        </FormField>

        <FormField label="Responsable de validación" required>
          <input
            type="text"
            value={value.validator}
            onChange={(e) => update('validator', e.target.value)}
            placeholder="Ej. Ventas / Marketing"
            className={inputClassName}
          />
        </FormField>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <FormField label="Audiencia o ámbito del objetivo">
          <input
            type="text"
            value={value.audienceScope}
            onChange={(e) => update('audienceScope', e.target.value)}
            placeholder="Ej. responsables de capacitación y líderes de equipo"
            className={inputClassName}
          />
        </FormField>

        <FormField label="Fuente de medición" required>
          <input
            type="text"
            value={value.measurementSource}
            onChange={(e) => update('measurementSource', e.target.value)}
            placeholder="Ej. CRM (enlace UTM o pregunta de procedencia)"
            className={inputClassName}
          />
        </FormField>
      </div>

      <FormField
        label="Condición de medición y criterio de conteo"
        hint="Registra fórmula, denominador, qué califica y cómo se eliminan duplicados."
      >
        <textarea
          rows={2}
          value={value.measurementCondition}
          onChange={(e) => update('measurementCondition', e.target.value)}
          placeholder="Ej. Cuenta una vez por empresa en el periodo si solicita información comercial o cotización."
          className={textareaClassName}
        />
      </FormField>

      <FormulaPreview
        label="Vista previa — Ficha del objetivo (Fórmula del framework)"
        formula={buildObjectiveFormula({ ...data, objective: value })}
      />

      <div className="border-t border-slate-200 pt-7 space-y-5">
        <div>
          <h2 className="text-base font-semibold text-slate-900">
            Indicador de control (alerta de calidad o servicio)
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Advierte si el avance hacia el objetivo afecta la atención, el presupuesto o la calidad de las oportunidades.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Indicador de control">
            <input
              type="text"
              value={value.guardrail.indicator}
              onChange={(e) => updateGuardrail('indicator', e.target.value)}
              placeholder="Ej. Primera respuesta útil en el plazo acordado"
              className={inputClassName}
            />
          </FormField>

          <FormField label="Fuente de medición del control">
            <input
              type="text"
              value={value.guardrail.source}
              onChange={(e) => updateGuardrail('source', e.target.value)}
              placeholder="Ej. Bandeja de atención (WhatsApp e Instagram)"
              className={inputClassName}
            />
          </FormField>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Línea base actual">
            <input
              type="text"
              value={value.guardrail.baseline}
              onChange={(e) => updateGuardrail('baseline', e.target.value)}
              placeholder="Ej. 90 % dentro de 4 horas hábiles"
              className={`${inputClassName} tabular-nums`}
            />
          </FormField>

          <FormField label="Umbral o meta a sostener">
            <input
              type="text"
              value={value.guardrail.target}
              onChange={(e) => updateGuardrail('target', e.target.value)}
              placeholder="Ej. Mantener al menos 90 % dentro de 4 horas hábiles"
              className={`${inputClassName} tabular-nums`}
            />
          </FormField>
        </div>

        <FormField label="Cálculo y condición de medición">
          <textarea
            rows={2}
            value={value.guardrail.measurementCondition}
            onChange={(e) => updateGuardrail('measurementCondition', e.target.value)}
            placeholder="Ej. Casos contestados a tiempo ÷ total de casos vencidos al corte × 100 (incluye abiertos vencidos)."
            className={textareaClassName}
          />
        </FormField>
      </div>
    </div>
  );
}
