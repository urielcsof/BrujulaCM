import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  FileDown,
  FileSpreadsheet,
  Pencil,
  Printer,
  Square,
} from 'lucide-react';
import { PriorityLevel, StepId, StrategyData } from '../types/strategy';
import {
  buildObjectiveFormula,
  buildOnePageStrategyFormula,
  buildWeeklyReviewTemplate,
} from '../utils/formulas';

interface ReportViewProps {
  data: StrategyData;
  completedSteps: number;
  totalSteps: number;
  onBackToWizard: () => void;
  onEditStep: (step: StepId) => void;
  onExportPdf: () => void;
  onExportExcel: () => void;
  onLoadExample: () => void;
}

function display(value: string | undefined, fallback = 'Por definir'): string {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function priorityTextClass(priority: PriorityLevel): string {
  if (priority === 'Alta') return 'text-red-700 font-semibold';
  if (priority === 'Media') return 'text-amber-700 font-medium';
  return 'text-slate-600';
}

export function ReportView({
  data,
  completedSteps,
  totalSteps,
  onBackToWizard,
  onEditStep,
  onExportPdf,
  onExportExcel,
  onLoadExample,
}: ReportViewProps) {
  const [priorityFilter, setPriorityFilter] = useState<'Todas' | PriorityLevel>('Todas');

  const filteredActions = useMemo(() => {
    if (priorityFilter === 'Todas') return data.actionPlan.actions;
    return data.actionPlan.actions.filter((a) => a.priority === priorityFilter);
  }, [data.actionPlan.actions, priorityFilter]);

  const highPriorityCount = data.actionPlan.actions.filter(
    (a) => a.priority === 'Alta' && a.actionDeliverable.trim().length > 0
  ).length;

  const filledActionsCount = data.actionPlan.actions.filter(
    (a) => a.actionDeliverable.trim().length > 0
  ).length;

  const filledFindingsCount = data.diagnosis.findings.filter(
    (f) => f.evidence.trim().length > 0
  ).length;

  const filledPillarsCount = data.strategy.pillars.filter(
    (p) => p.name.trim().length > 0
  ).length;

  const isMostlyEmpty = completedSteps === 0 && !data.context.brandName.trim();

  const generatedDate = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const checklistItems = [
    { key: 'accessesVerified', label: 'Accesos y permisos a canales y CRM confirmados', done: data.actionPlan.checklist.accessesVerified },
    { key: 'trackingUtmTested', label: 'Enlaces identificados (UTM) probados hasta el registro', done: data.actionPlan.checklist.trackingUtmTested },
    { key: 'contactRouteTested', label: 'Recorrido completo probado desde publicación hasta consulta', done: data.actionPlan.checklist.contactRouteTested },
    { key: 'singleApproverAssigned', label: 'Una sola persona A (aprobador) por tarea', done: data.actionPlan.checklist.singleApproverAssigned },
    { key: 'backupAssigned', label: 'Suplente registrado para aprobaciones críticas', done: data.actionPlan.checklist.backupAssigned },
  ];

  return (
    <div className="mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8 py-8 print-full">
      {/* Toolbar (non-printable) */}
      <div className="no-print mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onBackToWizard}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Volver al cuestionario
          </button>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="text-xs text-slate-500 tabular-nums">
            {completedSteps} de {totalSteps} secciones completas
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Imprimir
          </button>
          <button
            type="button"
            onClick={onExportExcel}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs sm:text-sm font-medium text-slate-900 hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            Exportar Excel (.xlsx)
          </button>
          <button
            type="button"
            onClick={onExportPdf}
            className="inline-flex items-center gap-1.5 rounded-md bg-blue-700 px-4 py-2 text-xs sm:text-sm font-medium text-white hover:bg-blue-800 transition-colors whitespace-nowrap"
          >
            <FileDown className="h-4 w-4" aria-hidden="true" />
            Descargar PDF
          </button>
        </div>
      </div>

      {/* Empty state helper */}
      {isMostlyEmpty && (
        <div className="no-print mb-6 rounded-lg border border-slate-200 bg-white px-6 py-5 flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <h2 className="text-sm font-semibold text-slate-900">
              Aún no has completado las preguntas del diagnóstico
            </h2>
            <p className="mt-1 text-xs text-slate-600 leading-relaxed">
              Puedes completar el cuestionario paso a paso o cargar el caso práctico del framework (Consultora de Talleres de IA) para explorar un reporte completo y probar las exportaciones a PDF y Excel.
            </p>
          </div>
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onLoadExample}
              className="rounded-md border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-800 hover:bg-slate-50 whitespace-nowrap"
            >
              Cargar caso de ejemplo
            </button>
            <button
              type="button"
              onClick={() => onEditStep('context')}
              className="rounded-md bg-slate-900 px-3.5 py-2 text-xs font-medium text-white hover:bg-slate-800 whitespace-nowrap"
            >
              Empezar paso 01
            </button>
          </div>
        </div>
      )}

      {/* Printable Executive Report Sheet */}
      <article className="rounded-xl border border-slate-200 bg-white px-6 py-8 sm:px-10 sm:py-11 print-full">
        {/* Report Cover Header */}
        <header className="border-b border-slate-200 pb-8">
          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <span className="font-medium text-blue-700">Reporte estratégico de Community Management</span>
            <span aria-hidden="true">·</span>
            <span>Ciclo: {display(data.context.cycleDuration, '30 días')}</span>
            {data.context.startDate && data.context.endDate && (
              <>
                <span aria-hidden="true">·</span>
                <span className="font-mono tabular-nums">
                  {data.context.startDate} / {data.context.endDate}
                </span>
              </>
            )}
            <span aria-hidden="true">·</span>
            <span>Emitido el {generatedDate}</span>
          </div>

          <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            {display(data.context.brandName, 'Estrategia de Community Management')}
          </h1>

          <p className="mt-2 max-w-3xl text-sm text-slate-600 leading-relaxed">
            {display(
              data.context.businessObjective,
              'Plan operativo basado en diagnóstico, objetivo medible, papel de canales, plan de acción RACI, protocolo de atención y rutina de seguimiento.'
            )}
          </p>

          {/* Compact factual metrics strip */}
          <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-6 border-t border-slate-100 pt-6">
            <div>
              <dt className="text-xs text-slate-500">Canales en alcance</dt>
              <dd className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {data.context.channels.length}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Hallazgos documentados</dt>
              <dd className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {filledFindingsCount}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Pilares editoriales</dt>
              <dd className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {filledPillarsCount}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-500">Acciones del CM</dt>
              <dd className="mt-1 font-mono text-lg font-semibold text-slate-900 tabular-nums">
                {filledActionsCount}
                {highPriorityCount > 0 && (
                  <span className="ml-1.5 font-sans text-xs font-normal text-slate-500">
                    ({highPriorityCount} prioridad alta)
                  </span>
                )}
              </dd>
            </div>
          </dl>
        </header>

        {/* Executive Synthesis Formulas */}
        <section className="py-8 border-b border-slate-200 space-y-5 print-break-avoid">
          <h2 className="text-lg font-semibold text-slate-900">
            Síntesis ejecutiva del ciclo
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-5">
              <p className="text-xs font-medium text-blue-700 mb-2">
                Ficha del objetivo
              </p>
              <p className="text-sm text-slate-900 leading-relaxed">
                {buildObjectiveFormula(data)}
              </p>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-5">
              <p className="text-xs font-medium text-blue-700 mb-2">
                Estrategia de una página
              </p>
              <p className="text-sm text-slate-900 leading-relaxed">
                {buildOnePageStrategyFormula(data)}
              </p>
            </div>
          </div>

          <div className="pt-1">
            <p className="text-xs font-medium text-slate-500">
              Problema prioritario que atiende el ciclo
            </p>
            <p className="mt-1 text-sm text-slate-800 leading-relaxed">
              {display(data.diagnosis.priorityProblem)}
            </p>
          </div>
        </section>

        {/* 01. Contexto y Recursos */}
        <section className="py-8 border-b border-slate-200 print-break-avoid">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              01. Alcance, canales y capacidad operativa
            </h2>
            <button
              type="button"
              onClick={() => onEditStep('context')}
              className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-700"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar
            </button>
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-sm">
            <div>
              <dt className="text-xs font-medium text-slate-500">Oferta principal</dt>
              <dd className="mt-1 text-slate-900 leading-relaxed">{display(data.context.offer)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Canales en operación</dt>
              <dd className="mt-1 text-slate-900">
                {data.context.channels.length > 0
                  ? data.context.channels.join(' · ')
                  : 'Por definir'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Horas disponibles del equipo</dt>
              <dd className="mt-1 text-slate-900">{display(data.context.teamHoursPerWeek)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Presupuesto asignado</dt>
              <dd className="mt-1 text-slate-900">{display(data.context.budget)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Accesos y permisos</dt>
              <dd className="mt-1 text-slate-900 leading-relaxed">{display(data.context.permissionsAccess)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Restricciones de marca</dt>
              <dd className="mt-1 text-slate-900 leading-relaxed">{display(data.context.brandRestrictions)}</dd>
            </div>
          </dl>
        </section>

        {/* 02. Diagnóstico y Hallazgos */}
        <section className="py-8 border-b border-slate-200">
          <div className="flex items-center justify-between gap-4 mb-2">
            <h2 className="text-lg font-semibold text-slate-900">
              02. Diagnóstico y tabla de hallazgos
            </h2>
            <button
              type="button"
              onClick={() => onEditStep('diagnosis')}
              className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-700"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar
            </button>
          </div>
          <p className="text-xs text-slate-500 mb-5">
            Periodo analizado: {display(data.diagnosis.analyzedPeriod)} · Fuentes:{' '}
            {data.diagnosis.dataSources.length > 0
              ? data.diagnosis.dataSources.join(', ')
              : 'Por definir'}
          </p>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-3 font-medium">ID</th>
                  <th className="py-2.5 px-3 font-medium">Motivo / Etapa</th>
                  <th className="py-2.5 px-3 font-medium">Evidencia observada</th>
                  <th className="py-2.5 px-3 font-medium">Hipótesis</th>
                  <th className="py-2.5 px-3 font-medium">Prioridad</th>
                  <th className="py-2.5 pl-3 font-medium">Dato pendiente</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {data.diagnosis.findings.map((f) => (
                  <tr key={f.id}>
                    <td className="py-3 pr-3 font-mono text-xs font-semibold text-blue-700 tabular-nums whitespace-nowrap">
                      {f.id}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-600 whitespace-nowrap">
                      <span className="block font-medium text-slate-900">{f.category}</span>
                      <span>{f.journeyStage}</span>
                    </td>
                    <td className="py-3 px-3 text-slate-800 leading-relaxed min-w-[200px]">
                      {display(f.evidence)}
                    </td>
                    <td className="py-3 px-3 text-slate-700 leading-relaxed min-w-[200px]">
                      {display(f.hypothesis)}
                    </td>
                    <td className={`py-3 px-3 text-xs whitespace-nowrap ${priorityTextClass(f.priority)}`}>
                      {f.priority}
                    </td>
                    <td className="py-3 pl-3 text-xs text-slate-600 min-w-[150px]">
                      {display(f.pendingData, 'Ninguno')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* 03. Objetivos y Medición */}
        <section className="py-8 border-b border-slate-200 print-break-avoid">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              03. Indicadores, línea base y criterio de medición
            </h2>
            <button
              type="button"
              onClick={() => onEditStep('objective')}
              className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-700"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-3 font-medium">Rol</th>
                  <th className="py-2.5 px-3 font-medium">Indicador</th>
                  <th className="py-2.5 px-3 font-medium">Línea base y meta</th>
                  <th className="py-2.5 px-3 font-medium">Fuente y condición de medición</th>
                  <th className="py-2.5 pl-3 font-medium">Valida</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                <tr>
                  <td className="py-3 pr-3 text-xs whitespace-nowrap">
                    <span className="block font-semibold text-slate-900">Principal</span>
                    <span className="text-slate-500">{data.objective.purpose}</span>
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-900">
                    {display(data.objective.mainIndicator)}
                  </td>
                  <td className="py-3 px-3 text-slate-800 tabular-nums whitespace-nowrap">
                    {display(data.objective.baseline)} → <strong>{display(data.objective.target)}</strong>
                    <span className="block text-xs text-slate-500">
                      Plazo: {display(data.objective.timeframe)}
                    </span>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed min-w-[240px]">
                    <span className="block font-medium text-slate-900">
                      {display(data.objective.measurementSource)}
                    </span>
                    {display(data.objective.measurementCondition, '')}
                  </td>
                  <td className="py-3 pl-3 text-xs text-slate-700 whitespace-nowrap">
                    {display(data.objective.validator)}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3 text-xs whitespace-nowrap">
                    <span className="block font-semibold text-slate-900">Control</span>
                    <span className="text-slate-500">Alerta operativa</span>
                  </td>
                  <td className="py-3 px-3 font-medium text-slate-900">
                    {display(data.objective.guardrail.indicator)}
                  </td>
                  <td className="py-3 px-3 text-slate-800 tabular-nums">
                    {display(data.objective.guardrail.baseline)} →{' '}
                    <strong>{display(data.objective.guardrail.target)}</strong>
                  </td>
                  <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed min-w-[240px]">
                    <span className="block font-medium text-slate-900">
                      {display(data.objective.guardrail.source)}
                    </span>
                    {display(data.objective.guardrail.measurementCondition, '')}
                  </td>
                  <td className="py-3 pl-3 text-xs text-slate-700 whitespace-nowrap">
                    {display(data.objective.validator)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* 04. Estrategia, Canales y Pilares */}
        <section className="py-8 border-b border-slate-200">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              04. Estrategia, papel de canales y pilares editoriales
            </h2>
            <button
              type="button"
              onClick={() => onEditStep('strategy')}
              className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-700"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-7">
            <div className="border-t border-slate-200 pt-3">
              <p className="text-xs font-medium text-slate-500">Descubrimiento</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {display(data.strategy.discoveryChannel)}
              </p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {display(data.strategy.discoveryRole)}
              </p>
            </div>
            <div className="border-t border-slate-200 pt-3">
              <p className="text-xs font-medium text-slate-500">Atención</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {display(data.strategy.attentionChannel)}
              </p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {display(data.strategy.attentionRole)}
              </p>
            </div>
            <div className="border-t border-slate-200 pt-3">
              <p className="text-xs font-medium text-slate-500">Conversión</p>
              <p className="mt-1 text-sm font-semibold text-slate-900">
                {display(data.strategy.conversionChannel)}
              </p>
              <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                {display(data.strategy.conversionRole)}
              </p>
            </div>
          </div>

          <div className="overflow-x-auto mb-6">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-3 font-medium">Pilar</th>
                  <th className="py-2.5 px-3 font-medium">Duda que resuelve</th>
                  <th className="py-2.5 px-3 font-medium">Prueba disponible</th>
                  <th className="py-2.5 px-3 font-medium">Formato</th>
                  <th className="py-2.5 px-3 font-medium">Llamada a la acción</th>
                  <th className="py-2.5 pl-3 font-medium">Indicador</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {data.strategy.pillars.map((p) => (
                  <tr key={p.id}>
                    <td className="py-3 pr-3 font-medium text-slate-900 whitespace-nowrap">
                      <span className="font-mono text-xs text-blue-700 mr-1.5">{p.id}</span>
                      {display(p.name)}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed min-w-[160px]">
                      {display(p.questionSolved)}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed min-w-[150px]">
                      {display(p.availableProof)}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-800">{display(p.format)}</td>
                    <td className="py-3 px-3 text-xs text-slate-800">{display(p.cta)}</td>
                    <td className="py-3 pl-3 text-xs text-slate-600">{display(p.indicator)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-xs text-slate-700">
            <div>
              <dt className="font-medium text-slate-500">Contenido de atención vs. intención</dt>
              <dd className="mt-1 leading-relaxed">
                <strong>Atención:</strong> {display(data.strategy.attentionContentApproach)}
                <br />
                <strong>Intención:</strong> {display(data.strategy.intentionContentApproach)}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Continuidad y campañas</dt>
              <dd className="mt-1 leading-relaxed">
                <strong>Continuidad:</strong> {display(data.strategy.continuityPlan)}
                <br />
                <strong>Campañas:</strong> {display(data.strategy.campaignPlan)}
              </dd>
            </div>
          </dl>
        </section>

        {/* 05. Plan de Acción Operativo (Lo que debe hacer el CM) */}
        <section className="py-8 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                05. Plan de acción operativo del Community Manager (RACI)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Actividades priorizadas, entregables verificables, responsables (R/A) y evidencia de cierre.
              </p>
            </div>

            <div className="no-print flex items-center gap-3">
              <div className="flex items-center gap-1 rounded-md bg-slate-100 p-0.5">
                {(['Todas', 'Alta', 'Media', 'Baja'] as const).map((level) => (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setPriorityFilter(level)}
                    className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                      priorityFilter === level
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={() => onEditStep('actionPlan')}
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-700 whitespace-nowrap"
              >
                <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                Editar
              </button>
            </div>
          </div>

          {filteredActions.length === 0 ? (
            <p className="py-6 text-sm text-slate-500">
              No hay acciones con prioridad «{priorityFilter}».
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                    <th className="py-2.5 pr-3 font-medium">ID / Prio</th>
                    <th className="py-2.5 px-3 font-medium">Vínculo</th>
                    <th className="py-2.5 px-3 font-medium">Acción y entregable</th>
                    <th className="py-2.5 px-3 font-medium">R / A (Suplente)</th>
                    <th className="py-2.5 px-3 font-medium">Cuándo y dependencia</th>
                    <th className="py-2.5 px-3 font-medium">Esfuerzo</th>
                    <th className="py-2.5 px-3 font-medium">Evidencia de cierre</th>
                    <th className="py-2.5 pl-3 font-medium">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 align-top">
                  {filteredActions.map((a) => (
                    <tr key={a.id}>
                      <td className="py-3 pr-3 whitespace-nowrap">
                        <span className="block font-mono text-xs font-semibold text-blue-700 tabular-nums">
                          {a.id}
                        </span>
                        <span className={`text-xs ${priorityTextClass(a.priority)}`}>
                          {a.priority}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-600 min-w-[110px]">
                        {display(a.linkedReference)}
                      </td>
                      <td className="py-3 px-3 text-slate-900 leading-relaxed min-w-[200px]">
                        {display(a.actionDeliverable)}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">
                        <span className="block">
                          <strong>R:</strong> {display(a.responsible)}
                        </span>
                        <span className="block">
                          <strong>A:</strong> {display(a.approver)}
                        </span>
                        {a.backupApprover.trim() && (
                          <span className="block text-slate-500">
                            Sup: {a.backupApprover}
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 min-w-[140px]">
                        {display(a.whenDependency)}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 tabular-nums whitespace-nowrap">
                        {display(a.effortCost)}
                      </td>
                      <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed min-w-[160px]">
                        {display(a.closureEvidence)}
                      </td>
                      <td className="py-3 pl-3 text-xs font-medium text-slate-700 whitespace-nowrap">
                        {a.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Operational Pre-flight Checklist */}
          <div className="mt-6 pt-5 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-3">
              Verificación operativa previa al arranque
            </p>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
              {checklistItems.map((item) => (
                <li key={item.key} className="flex items-center gap-2">
                  {item.done ? (
                    <Check className="h-3.5 w-3.5 text-emerald-700 shrink-0" aria-hidden="true" />
                  ) : (
                    <Square className="h-3.5 w-3.5 text-slate-300 shrink-0" aria-hidden="true" />
                  )}
                  <span className={item.done ? 'text-slate-900' : 'text-slate-500'}>
                    {item.label}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* 06. Atención y Crisis */}
        <section className="py-8 border-b border-slate-200 print-break-avoid">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              06. Protocolo de atención, escalamiento y crisis
            </h2>
            <button
              type="button"
              onClick={() => onEditStep('attention')}
              className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-700"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar
            </button>
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm mb-6">
            <div>
              <dt className="text-xs font-medium text-slate-500">Cobertura y ventanas</dt>
              <dd className="mt-1 text-slate-900">{display(data.attention.coverageDaysHours)}</dd>
              <dd className="mt-0.5 text-xs text-slate-600">{display(data.attention.reviewWindows)}</dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Plazo de primera respuesta (SLA)</dt>
              <dd className="mt-1 text-slate-900 font-medium">{display(data.attention.firstResponseSla)}</dd>
              <dd className="mt-0.5 text-xs text-slate-600">
                {data.attention.includesAdComments
                  ? 'Incluye comentarios en anuncios'
                  : 'Solo canales orgánicos'}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-medium text-slate-500">Definición de respuesta útil</dt>
              <dd className="mt-1 text-xs text-slate-700 leading-relaxed">
                {display(data.attention.usefulResponseDefinition)}
              </dd>
            </div>
          </dl>

          <div className="overflow-x-auto mb-6">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-3 font-medium">Situación</th>
                  <th className="py-2.5 px-3 font-medium">Acción inmediata</th>
                  <th className="py-2.5 px-3 font-medium">Ruta de escalamiento</th>
                  <th className="py-2.5 pl-3 font-medium">Plazo</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                {data.attention.escalationMatrix.map((row) => (
                  <tr key={row.id}>
                    <td className="py-3 pr-3 text-xs font-medium text-slate-900 min-w-[170px]">
                      {row.situation}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-700 leading-relaxed min-w-[200px]">
                      {display(row.action)}
                    </td>
                    <td className="py-3 px-3 text-xs text-slate-800 min-w-[160px]">
                      {display(row.route)}
                    </td>
                    <td className="py-3 pl-3 text-xs text-slate-600 whitespace-nowrap">
                      {display(row.sla)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-xs text-slate-700 pt-2 border-t border-slate-100">
            <div>
              <dt className="font-medium text-slate-500">Activación y directorio de crisis</dt>
              <dd className="mt-1 leading-relaxed">
                <strong>Criterio:</strong> {display(data.attention.crisisActivationCriteria)}
                <br />
                <strong>Responsable:</strong> {display(data.attention.crisisOwner)} ·{' '}
                <strong>Suplente:</strong> {display(data.attention.crisisBackup)} ·{' '}
                <strong>Vocería:</strong> {display(data.attention.spokesperson)}
              </dd>
            </div>
            <div>
              <dt className="font-medium text-slate-500">Operación durante incidente</dt>
              <dd className="mt-1 leading-relaxed">
                <strong>Canal interno:</strong> {display(data.attention.internalChannel)} ·{' '}
                <strong>Actualización:</strong> {display(data.attention.updateCadence)}
                <br />
                <strong>Pausa de publicaciones:</strong> {display(data.attention.pausePostsRule)}
              </dd>
            </div>
          </dl>
        </section>

        {/* 07. Rutina de Seguimiento */}
        <section className="pt-8 print-break-avoid">
          <div className="flex items-center justify-between gap-4 mb-5">
            <h2 className="text-lg font-semibold text-slate-900">
              07. Rutina de seguimiento y toma de decisiones
            </h2>
            <button
              type="button"
              onClick={() => onEditStep('review')}
              className="no-print inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-blue-700"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              Editar
            </button>
          </div>

          <div className="overflow-x-auto mb-6">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-medium text-slate-500">
                  <th className="py-2.5 pr-3 font-medium">Frecuencia</th>
                  <th className="py-2.5 px-3 font-medium">Cuándo / Decisor</th>
                  <th className="py-2.5 pl-3 font-medium">Qué se revisa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 align-top">
                <tr>
                  <td className="py-3 pr-3 font-medium text-slate-900 whitespace-nowrap">Diaria</td>
                  <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">
                    Responsable: {display(data.review.dailyOwner, 'CM')}
                  </td>
                  <td className="py-3 pl-3 text-xs text-slate-700 leading-relaxed">
                    {display(data.review.dailyFocus)}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3 font-medium text-slate-900 whitespace-nowrap">Semanal</td>
                  <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">
                    {display(data.review.weeklyDay)} · Decide: {display(data.review.weeklyDecider)}
                  </td>
                  <td className="py-3 pl-3 text-xs text-slate-700 leading-relaxed">
                    {display(data.review.weeklyFocus)}
                  </td>
                </tr>
                <tr>
                  <td className="py-3 pr-3 font-medium text-slate-900 whitespace-nowrap">Cierre del ciclo</td>
                  <td className="py-3 px-3 text-xs text-slate-700 whitespace-nowrap">
                    {display(data.review.cycleCloseDay)} · Decide: {display(data.review.cycleCloseDecider)}
                  </td>
                  <td className="py-3 pl-3 text-xs text-slate-700 leading-relaxed">
                    {display(data.review.cycleCloseFocus)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs text-slate-700">
              <div>
                <p className="font-medium text-slate-500">Regla para mantener, ajustar o detener</p>
                <p className="mt-1 leading-relaxed">{display(data.review.decisionRule)}</p>
              </div>
              <div>
                <p className="font-medium text-slate-500">Criterio para pruebas y muestras pequeñas</p>
                <p className="mt-1 leading-relaxed">
                  {display(data.review.smallSampleCriteria)}
                  {data.review.activeExperimentNotes.trim() && (
                    <>
                      <br />
                      <strong>Prueba activa:</strong> {data.review.activeExperimentNotes}
                    </>
                  )}
                </p>
              </div>
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4">
              <p className="text-xs font-medium text-blue-700 mb-1.5">
                Formato de revisión semanal listo para usar
              </p>
              <p className="text-sm text-slate-800 leading-relaxed">
                {buildWeeklyReviewTemplate(data)}
              </p>
            </div>
          </div>
        </section>
      </article>
    </div>
  );
}
