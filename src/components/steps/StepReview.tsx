import { ReviewSection, StrategyData } from '../../types/strategy';
import { buildWeeklyReviewTemplate } from '../../utils/formulas';
import {
  FormField,
  FormulaPreview,
  inputClassName,
  textareaClassName,
} from '../FormControls';

interface StepReviewProps {
  data: StrategyData;
  value: ReviewSection;
  onChange: (next: ReviewSection) => void;
}

export function StepReview({ data, value, onChange }: StepReviewProps) {
  const update = <K extends keyof ReviewSection>(
    key: K,
    fieldVal: ReviewSection[K]
  ) => {
    onChange({ ...value, [key]: fieldVal });
  };

  return (
    <div className="space-y-8">
      <div className="space-y-5">
        <h2 className="text-base font-semibold text-slate-900">
          Cadencia de revisión (Diaria, Semanal y Cierre de ciclo)
        </h2>

        {/* Diaria */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-200 pt-5">
          <FormField label="Revisión diaria — Responsable">
            <input
              type="text"
              value={value.dailyOwner}
              onChange={(e) => update('dailyOwner', e.target.value)}
              placeholder="Ej. CM"
              className={inputClassName}
            />
          </FormField>
          <FormField label="Qué se revisa cada día" className="md:col-span-2">
            <textarea
              rows={2}
              value={value.dailyFocus}
              onChange={(e) => update('dailyFocus', e.target.value)}
              placeholder="Ej. Bandejas, casos abiertos, comentarios de anuncios y publicaciones del día."
              className={textareaClassName}
            />
          </FormField>
        </div>

        {/* Semanal */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-200 pt-5">
          <div className="space-y-3">
            <FormField label="Revisión semanal — Día fijo" required>
              <input
                type="text"
                value={value.weeklyDay}
                onChange={(e) => update('weeklyDay', e.target.value)}
                placeholder="Ej. Viernes"
                className={inputClassName}
              />
            </FormField>
            <FormField label="Decisor semanal" required>
              <input
                type="text"
                value={value.weeklyDecider}
                onChange={(e) => update('weeklyDecider', e.target.value)}
                placeholder="Ej. Marketing"
                className={inputClassName}
              />
            </FormField>
          </div>
          <FormField label="Qué se revisa cada semana" className="md:col-span-2">
            <textarea
              rows={4}
              value={value.weeklyFocus}
              onChange={(e) => update('weeklyFocus', e.target.value)}
              placeholder="Ej. Resultado frente al objetivo, calidad de las consultas, temas repetidos y capacidad disponible."
              className={textareaClassName}
            />
          </FormField>
        </div>

        {/* Cierre */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-slate-200 pt-5">
          <div className="space-y-3">
            <FormField label="Cierre de ciclo — Fecha o día">
              <input
                type="text"
                value={value.cycleCloseDay}
                onChange={(e) => update('cycleCloseDay', e.target.value)}
                placeholder="Ej. Día 30"
                className={inputClassName}
              />
            </FormField>
            <FormField label="Decisor de cierre" required>
              <input
                type="text"
                value={value.cycleCloseDecider}
                onChange={(e) => update('cycleCloseDecider', e.target.value)}
                placeholder="Ej. Marketing y Ventas"
                className={inputClassName}
              />
            </FormField>
          </div>
          <FormField label="Qué se evalúa al cierre del ciclo" className="md:col-span-2">
            <textarea
              rows={4}
              value={value.cycleCloseFocus}
              onChange={(e) => update('cycleCloseFocus', e.target.value)}
              placeholder="Ej. Cambio frente a la línea base, resultados por canal y formato, costo, servicio e incidentes."
              className={textareaClassName}
            />
          </FormField>
        </div>
      </div>

      <div className="border-t border-slate-200 pt-7 space-y-5">
        <h2 className="text-base font-semibold text-slate-900">
          Reglas de decisión y criterio de pruebas
        </h2>

        <FormField
          label="Condición para mantener, ajustar o detener acciones"
          required
          hint="Define de antemano cómo actuará el equipo ante desviaciones en el objetivo o el indicador de control."
        >
          <textarea
            rows={2}
            value={value.decisionRule}
            onChange={(e) => update('decisionRule', e.target.value)}
            placeholder="Ej. Si el SLA baja de 90 %, activar suplencia manteniendo el contenido aprobado y revisar el siguiente viernes."
            className={textareaClassName}
          />
        </FormField>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <FormField label="Pruebas o hipótesis activas en el ciclo (opcional)">
            <textarea
              rows={2}
              value={value.activeExperimentNotes}
              onChange={(e) => update('activeExperimentNotes', e.target.value)}
              placeholder="Ej. Comparar piezas con ejercicio práctico frente a publicaciones generales en el mismo canal."
              className={textareaClassName}
            />
          </FormField>

          <FormField label="Criterio para muestras pequeñas">
            <textarea
              rows={2}
              value={value.smallSampleCriteria}
              onChange={(e) => update('smallSampleCriteria', e.target.value)}
              placeholder="Ej. Tratar resultados con muestra pequeña como indicios y registrar distribución o estacionalidad."
              className={textareaClassName}
            />
          </FormField>
        </div>
      </div>

      <FormulaPreview
        label="Formato de revisión semanal generado para tu reporte"
        formula={buildWeeklyReviewTemplate({ ...data, review: value })}
      />
    </div>
  );
}
