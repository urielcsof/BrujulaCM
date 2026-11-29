import * as XLSX from 'xlsx';
import { StrategyData } from '../types/strategy';
import {
  buildObjectiveFormula,
  buildOnePageStrategyFormula,
  buildWeeklyReviewTemplate,
} from './formulas';

function safeText(value: string | undefined | null, fallback = 'Por definir'): string {
  const trimmed = (value ?? '').trim();
  return trimmed.length > 0 ? trimmed : fallback;
}

function slugifyFilename(name: string): string {
  const base = (name || 'estrategia-cm')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return base || 'estrategia-cm';
}

function setColumnWidths(ws: XLSX.WorkSheet, widths: number[]) {
  ws['!cols'] = widths.map((wch) => ({ wch }));
}

export function exportStrategyToExcel(data: StrategyData): void {
  const wb = XLSX.utils.book_new();

  // Sheet 1: Resumen Estratégico
  const summaryRows = [
    ['REPORTE ESTRATÉGICO DE COMMUNITY MANAGEMENT', ''],
    ['Fecha de generación', new Date().toLocaleDateString('es-ES')],
    ['', ''],
    ['SÍNTESIS EJECUTIVA', ''],
    ['Ficha del objetivo (Fórmula oficial)', buildObjectiveFormula(data)],
    ['Estrategia de una página', buildOnePageStrategyFormula(data)],
    ['Problema prioritario del ciclo', safeText(data.diagnosis.priorityProblem)],
    ['', ''],
    ['CONTEXTO Y CAPACIDAD', ''],
    ['Marca / Proyecto', safeText(data.context.brandName)],
    ['Oferta principal', safeText(data.context.offer)],
    ['Objetivo de negocio', safeText(data.context.businessObjective)],
    ['Canales disponibles', data.context.channels.length ? data.context.channels.join(', ') : 'Por definir'],
    ['Duración del ciclo', safeText(data.context.cycleDuration)],
    ['Fecha de inicio', safeText(data.context.startDate)],
    ['Fecha de cierre', safeText(data.context.endDate)],
    ['Horas del equipo', safeText(data.context.teamHoursPerWeek)],
    ['Presupuesto', safeText(data.context.budget)],
    ['Accesos y permisos', safeText(data.context.permissionsAccess)],
    ['Restricciones de marca', safeText(data.context.brandRestrictions)],
  ];
  const wsSummary = XLSX.utils.aoa_to_sheet(summaryRows);
  setColumnWidths(wsSummary, [34, 86]);
  XLSX.utils.book_append_sheet(wb, wsSummary, 'Resumen Estrategico');

  // Sheet 2: Diagnóstico y Hallazgos
  const diagnosisRows = [
    ['Periodo analizado', safeText(data.diagnosis.analyzedPeriod), '', '', '', ''],
    [
      'Fuentes revisadas',
      data.diagnosis.dataSources.length ? data.diagnosis.dataSources.join(', ') : 'Por definir',
      '',
      '',
      '',
      '',
    ],
    ['Problema prioritario', safeText(data.diagnosis.priorityProblem), '', '', '', ''],
    ['Notas de contexto / cuota', safeText(data.diagnosis.shareOfVoiceNotes, 'Sin notas'), '', '', '', ''],
    ['', '', '', '', '', ''],
    ['ID', 'Categoría / Motivo', 'Etapa del recorrido', 'Evidencia observada (Dato)', 'Interpretación / Hipótesis', 'Prioridad', 'Dato pendiente'],
    ...data.diagnosis.findings.map((f) => [
      f.id,
      f.category,
      f.journeyStage,
      safeText(f.evidence),
      safeText(f.hypothesis),
      f.priority,
      safeText(f.pendingData, 'Ninguno'),
    ]),
  ];
  const wsDiagnosis = XLSX.utils.aoa_to_sheet(diagnosisRows);
  setColumnWidths(wsDiagnosis, [10, 20, 20, 42, 42, 12, 30]);
  XLSX.utils.book_append_sheet(wb, wsDiagnosis, 'Diagnostico Hallazgos');

  // Sheet 3: Objetivos e Indicadores
  const kpiRows = [
    ['Tipo', 'Propósito', 'Indicador', 'Línea base', 'Meta', 'Plazo / Ámbito', 'Fuente de medición', 'Condición / Fórmula de conteo', 'Valida'],
    [
      'Indicador Principal',
      data.objective.purpose,
      safeText(data.objective.mainIndicator),
      safeText(data.objective.baseline),
      safeText(data.objective.target),
      `${safeText(data.objective.timeframe)} · ${safeText(data.objective.audienceScope)}`,
      safeText(data.objective.measurementSource),
      safeText(data.objective.measurementCondition),
      safeText(data.objective.validator),
    ],
    [
      'Indicador de Control (Alerta)',
      'Protección de servicio / calidad',
      safeText(data.objective.guardrail.indicator),
      safeText(data.objective.guardrail.baseline),
      safeText(data.objective.guardrail.target),
      safeText(data.objective.timeframe),
      safeText(data.objective.guardrail.source),
      safeText(data.objective.guardrail.measurementCondition),
      safeText(data.objective.validator),
    ],
  ];
  const wsKpi = XLSX.utils.aoa_to_sheet(kpiRows);
  setColumnWidths(wsKpi, [24, 24, 30, 18, 18, 28, 28, 45, 22]);
  XLSX.utils.book_append_sheet(wb, wsKpi, 'Objetivos e Indicadores');

  // Sheet 4: Estrategia, Canales y Pilares
  const strategyRows = [
    ['DECISIONES ESTRATÉGICAS', 'DETALLE'],
    ['Segmento prioritario', safeText(data.strategy.targetSegment)],
    ['Situación concreta de la audiencia', safeText(data.strategy.concreteSituation)],
    ['Barrera principal', safeText(data.strategy.mainBarrier)],
    ['Evidencia que sustenta la barrera', safeText(data.strategy.barrierEvidence)],
    ['Propuesta de valor', safeText(data.strategy.valueProposition)],
    ['Por qué le importa a la audiencia', safeText(data.strategy.whyItMatters)],
    ['Cómo se demuestra (Prueba)', safeText(data.strategy.proofMethod)],
    ['Acción esperada de la audiencia', safeText(data.strategy.expectedAction)],
    ['Canal de descubrimiento', `${safeText(data.strategy.discoveryChannel)} — ${safeText(data.strategy.discoveryRole)}`],
    ['Canal de atención', `${safeText(data.strategy.attentionChannel)} — ${safeText(data.strategy.attentionRole)}`],
    ['Canal de conversión', `${safeText(data.strategy.conversionChannel)} — ${safeText(data.strategy.conversionRole)}`],
    ['Contenido de atención (Descubrimiento)', safeText(data.strategy.attentionContentApproach)],
    ['Contenido de intención (Evaluación)', safeText(data.strategy.intentionContentApproach)],
    ['Continuidad (Preguntas recurrentes)', safeText(data.strategy.continuityPlan)],
    ['Campañas del ciclo', safeText(data.strategy.campaignPlan)],
    ['', ''],
    ['PILARES EDITORIALES', ''],
    ['ID', 'Pilar', 'Duda que resuelve', 'Prueba disponible', 'Formato', 'Llamada a la acción', 'Indicador'],
    ...data.strategy.pillars.map((p) => [
      p.id,
      safeText(p.name),
      safeText(p.questionSolved),
      safeText(p.availableProof),
      safeText(p.format),
      safeText(p.cta),
      safeText(p.indicator),
    ]),
  ];
  const wsStrategy = XLSX.utils.aoa_to_sheet(strategyRows);
  setColumnWidths(wsStrategy, [14, 28, 36, 36, 22, 30, 28]);
  XLSX.utils.book_append_sheet(wb, wsStrategy, 'Canales y Pilares');

  // Sheet 5: Plan de Acción (Actividades del CM)
  const chk = data.actionPlan.checklist;
  const actionRows = [
    [
      'ID',
      'Prioridad',
      'Hallazgo, hipótesis u objetivo',
      'Acción y entregable verificable',
      'Ejecuta (R)',
      'Aprueba (A)',
      'Consultado / Informado (C/I)',
      'Suplente',
      'Fecha y dependencia',
      'Esfuerzo o costo',
      'Indicador o evidencia de cierre',
      'Estado',
    ],
    ...data.actionPlan.actions.map((a) => [
      a.id,
      a.priority,
      safeText(a.linkedReference),
      safeText(a.actionDeliverable),
      safeText(a.responsible),
      safeText(a.approver),
      safeText(a.consultedInformed, '—'),
      safeText(a.backupApprover, '—'),
      safeText(a.whenDependency),
      safeText(a.effortCost),
      safeText(a.closureEvidence),
      a.status,
    ]),
    [],
    ['CHECKLIST OPERATIVO PREVIO', 'ESTADO'],
    ['Accesos y permisos verificados', chk.accessesVerified ? 'Sí' : 'Pendiente'],
    ['Enlaces / UTM probados hasta el registro', chk.trackingUtmTested ? 'Sí' : 'Pendiente'],
    ['Ruta completa de contacto probada', chk.contactRouteTested ? 'Sí' : 'Pendiente'],
    ['Un solo aprobador (A) por tarea', chk.singleApproverAssigned ? 'Sí' : 'Pendiente'],
    ['Suplente registrado para aprobaciones sensibles', chk.backupAssigned ? 'Sí' : 'Pendiente'],
  ];
  const wsActions = XLSX.utils.aoa_to_sheet(actionRows);
  setColumnWidths(wsActions, [10, 12, 26, 44, 16, 20, 22, 18, 30, 18, 36, 14]);
  XLSX.utils.book_append_sheet(wb, wsActions, 'Plan de Accion');

  // Sheet 6: Atención y Crisis
  const attentionRows = [
    ['COBERTURA Y PROTOCOLO DE CRISIS', 'DETALLE'],
    ['Días y horario de cobertura', safeText(data.attention.coverageDaysHours)],
    ['Ventanas de revisión', safeText(data.attention.reviewWindows)],
    ['Incluye comentarios de anuncios', data.attention.includesAdComments ? 'Sí' : 'No'],
    ['Tiempo máximo de primera respuesta', safeText(data.attention.firstResponseSla)],
    ['Definición de primera respuesta útil', safeText(data.attention.usefulResponseDefinition)],
    ['Criterios de activación de crisis', safeText(data.attention.crisisActivationCriteria)],
    ['Responsable de crisis', safeText(data.attention.crisisOwner)],
    ['Suplente de crisis', safeText(data.attention.crisisBackup)],
    ['Canal interno prioritario', safeText(data.attention.internalChannel)],
    ['Vocería oficial', safeText(data.attention.spokesperson)],
    ['Guía de mensaje inicial', safeText(data.attention.initialMessageGuideline)],
    ['Regla para pausar publicaciones', safeText(data.attention.pausePostsRule)],
    ['Frecuencia de actualización', safeText(data.attention.updateCadence)],
    ['Validación de respuestas automatizadas', safeText(data.attention.automationValidationNotes, 'No aplica')],
    ['', ''],
    ['MATRIZ DE ESCALAMIENTO', '', '', ''],
    ['ID', 'Situación', 'Acción inmediata', 'Ruta de escalamiento', 'Plazo'],
    ...data.attention.escalationMatrix.map((row) => [
      row.id,
      safeText(row.situation),
      safeText(row.action),
      safeText(row.route),
      safeText(row.sla),
    ]),
  ];
  const wsAttention = XLSX.utils.aoa_to_sheet(attentionRows);
  setColumnWidths(wsAttention, [12, 34, 46, 36, 26]);
  XLSX.utils.book_append_sheet(wb, wsAttention, 'Atencion y Crisis');

  // Sheet 7: Rutina de Seguimiento
  const reviewRows = [
    ['Frecuencia', 'Cuándo / Responsable', 'Qué se revisa'],
    ['Diaria', safeText(data.review.dailyOwner, 'CM'), safeText(data.review.dailyFocus)],
    [
      'Semanal',
      `${safeText(data.review.weeklyDay)} · Decide: ${safeText(data.review.weeklyDecider)}`,
      safeText(data.review.weeklyFocus),
    ],
    [
      'Cierre del ciclo',
      `${safeText(data.review.cycleCloseDay)} · Decide: ${safeText(data.review.cycleCloseDecider)}`,
      safeText(data.review.cycleCloseFocus),
    ],
    [],
    ['REGLAS DE DECISIÓN Y PRUEBAS', 'DETALLE'],
    ['Condición para mantener, ajustar o detener', safeText(data.review.decisionRule)],
    ['Pruebas activas del ciclo', safeText(data.review.activeExperimentNotes, 'Sin pruebas específicas registradas')],
    ['Criterio para muestras pequeñas', safeText(data.review.smallSampleCriteria)],
    ['Formato de revisión semanal', buildWeeklyReviewTemplate(data)],
  ];
  const wsReview = XLSX.utils.aoa_to_sheet(reviewRows);
  setColumnWidths(wsReview, [24, 34, 70]);
  XLSX.utils.book_append_sheet(wb, wsReview, 'Rutina de Seguimiento');

  XLSX.writeFile(wb, `reporte-cm-${slugifyFilename(data.context.brandName)}.xlsx`);
}
