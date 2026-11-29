import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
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

export function exportStrategyToPdf(data: StrategyData): void {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;
  let y = 18;

  const inkDark: [number, number, number] = [15, 23, 42];
  const inkMuted: [number, number, number] = [71, 85, 105];
  const accentBlue: [number, number, number] = [29, 78, 216];
  const borderLight: [number, number, number] = [226, 232, 240];
  const surfaceSoft: [number, number, number] = [248, 250, 252];

  const ensureSpace = (neededMm: number) => {
    if (y + neededMm > pageHeight - 18) {
      doc.addPage();
      y = 18;
    }
  };

  const addSectionTitle = (num: string, title: string) => {
    ensureSpace(16);
    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.3);
    doc.line(margin, y, pageWidth - margin, y);
    y += 6;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(12);
    doc.setTextColor(...inkDark);
    doc.text(`${num}. ${title}`, margin, y);
    y += 5.5;
  };

  const addCalloutBox = (label: string, text: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    const wrapped = doc.splitTextToSize(text, contentWidth - 8);
    const boxHeight = wrapped.length * 4.6 + 10;
    ensureSpace(boxHeight + 4);

    doc.setFillColor(...surfaceSoft);
    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.3);
    doc.roundedRect(margin, y, contentWidth, boxHeight, 1.5, 1.5, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(...accentBlue);
    doc.text(label, margin + 4, y + 5.5);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9.5);
    doc.setTextColor(...inkDark);
    doc.text(wrapped, margin + 4, y + 10.5);

    y += boxHeight + 5;
  };

  const addKeyValueParagraph = (label: string, value: string) => {
    const cleanVal = safeText(value);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    const lines = doc.splitTextToSize(`${label}: ${cleanVal}`, contentWidth);
    ensureSpace(lines.length * 4.5 + 2);
    doc.setTextColor(...inkDark);
    doc.text(lines, margin, y);
    y += lines.length * 4.5 + 1.5;
  };

  // --- Header Banner ---
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...accentBlue);
  doc.text('REPORTE ESTRATÉGICO DE COMMUNITY MANAGEMENT', margin, y);
  y += 6.5;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(...inkDark);
  const brandTitle = safeText(data.context.brandName, 'Estrategia sin nombre de marca');
  const titleLines = doc.splitTextToSize(brandTitle, contentWidth);
  doc.text(titleLines, margin, y);
  y += titleLines.length * 7 + 1;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...inkMuted);
  const periodMeta = [
    `Ciclo: ${safeText(data.context.cycleDuration, '30 días')}`,
    data.context.startDate && data.context.endDate
      ? `${data.context.startDate} al ${data.context.endDate}`
      : null,
    `Canales: ${data.context.channels.length > 0 ? data.context.channels.join(', ') : 'Por definir'}`,
  ]
    .filter(Boolean)
    .join('  ·  ');
  const metaLines = doc.splitTextToSize(periodMeta, contentWidth);
  doc.text(metaLines, margin, y);
  y += metaLines.length * 4.5 + 4;

  // --- Executive Formulas ---
  addCalloutBox('Ficha del objetivo (Fórmula oficial)', buildObjectiveFormula(data));
  addCalloutBox('Estrategia de una página (Síntesis operativa)', buildOnePageStrategyFormula(data));

  // --- 01. Contexto y Recursos ---
  addSectionTitle('01', 'Contexto de marca, alcance y recursos');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 8.5, cellPadding: 2.5, textColor: inkDark, lineColor: borderLight, lineWidth: 0.2 },
    headStyles: { fillColor: surfaceSoft, textColor: inkDark, fontStyle: 'bold' },
    columnStyles: { 0: { cellWidth: 46, fontStyle: 'bold', textColor: inkMuted } },
    body: [
      ['Oferta principal', safeText(data.context.offer)],
      ['Objetivo de negocio', safeText(data.context.businessObjective)],
      ['Canales disponibles', data.context.channels.length ? data.context.channels.join(', ') : 'Por definir'],
      ['Horas del equipo', safeText(data.context.teamHoursPerWeek)],
      ['Presupuesto', safeText(data.context.budget)],
      ['Accesos y permisos', safeText(data.context.permissionsAccess)],
      ['Restricciones de marca', safeText(data.context.brandRestrictions)],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // --- 02. Diagnóstico y Hallazgos ---
  addSectionTitle('02', 'Diagnóstico y tabla de hallazgos');
  addKeyValueParagraph('Periodo analizado', data.diagnosis.analyzedPeriod);
  addKeyValueParagraph(
    'Fuentes revisadas',
    data.diagnosis.dataSources.length > 0 ? data.diagnosis.dataSources.join(', ') : 'Por definir'
  );
  addKeyValueParagraph('Problema prioritario del ciclo', data.diagnosis.priorityProblem);
  if (data.diagnosis.shareOfVoiceNotes.trim()) {
    addKeyValueParagraph('Notas de contexto / cuota de conversación', data.diagnosis.shareOfVoiceNotes);
  }
  y += 1;

  const findingsRows =
    data.diagnosis.findings.length > 0
      ? data.diagnosis.findings.map((f) => [
          f.id,
          `${f.category}\n(${f.journeyStage})`,
          safeText(f.evidence),
          safeText(f.hypothesis),
          f.priority,
          safeText(f.pendingData, 'Ninguno'),
        ])
      : [['—', '—', 'Sin hallazgos registrados', '—', '—', '—']];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2.2, textColor: inkDark, lineColor: borderLight, lineWidth: 0.2 },
    headStyles: { fillColor: inkDark, textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 12, fontStyle: 'bold' },
      1: { cellWidth: 26 },
      4: { cellWidth: 16 },
    },
    head: [['ID', 'Motivo / Etapa', 'Evidencia observada', 'Interpretación / Hipótesis', 'Prioridad', 'Dato pendiente']],
    body: findingsRows,
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // --- 03. Objetivos e Indicadores ---
  addSectionTitle('03', 'Objetivos e indicadores de medición');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 8.2, cellPadding: 2.4, textColor: inkDark, lineColor: borderLight, lineWidth: 0.2 },
    headStyles: { fillColor: inkDark, textColor: [255, 255, 255], fontStyle: 'bold' },
    head: [['Tipo', 'Indicador', 'Línea base -> Meta', 'Fuente y condición de medición', 'Valida']],
    body: [
      [
        `Principal\n(${data.objective.purpose})`,
        safeText(data.objective.mainIndicator),
        `${safeText(data.objective.baseline)} -> ${safeText(data.objective.target)}\n(${safeText(data.objective.timeframe)})`,
        `${safeText(data.objective.measurementSource)}\n${safeText(data.objective.measurementCondition, '')}`.trim(),
        safeText(data.objective.validator),
      ],
      [
        'Control\n(Alerta)',
        safeText(data.objective.guardrail.indicator),
        `${safeText(data.objective.guardrail.baseline)} -> ${safeText(data.objective.guardrail.target)}`,
        `${safeText(data.objective.guardrail.source)}\n${safeText(data.objective.guardrail.measurementCondition, '')}`.trim(),
        safeText(data.objective.validator),
      ],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // --- 04. Estrategia, Canales y Pilares ---
  addSectionTitle('04', 'Estrategia, papel de canales y pilares editoriales');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 8.3, cellPadding: 2.4, textColor: inkDark, lineColor: borderLight, lineWidth: 0.2 },
    columnStyles: { 0: { cellWidth: 44, fontStyle: 'bold', textColor: inkMuted } },
    body: [
      ['Audiencia y situación', `${safeText(data.strategy.targetSegment)}\n${safeText(data.strategy.concreteSituation, '')}`.trim()],
      ['Barrera y evidencia', `${safeText(data.strategy.mainBarrier)}\nEvidencia: ${safeText(data.strategy.barrierEvidence)}`],
      ['Propuesta y prueba', `${safeText(data.strategy.valueProposition)}\nPrueba: ${safeText(data.strategy.proofMethod)}`],
      ['Canal de descubrimiento', `${safeText(data.strategy.discoveryChannel)} — ${safeText(data.strategy.discoveryRole)}`],
      ['Canal de atención', `${safeText(data.strategy.attentionChannel)} — ${safeText(data.strategy.attentionRole)}`],
      ['Canal de conversión', `${safeText(data.strategy.conversionChannel)} — ${safeText(data.strategy.conversionRole)}`],
      ['Atención vs. Intención', `Descubrimiento: ${safeText(data.strategy.attentionContentApproach)}\nEvaluación: ${safeText(data.strategy.intentionContentApproach)}`],
      ['Continuidad y campañas', `Continuidad: ${safeText(data.strategy.continuityPlan)}\nCampañas: ${safeText(data.strategy.campaignPlan)}`],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 5;

  const pillarRows =
    data.strategy.pillars.length > 0
      ? data.strategy.pillars.map((p) => [
          `${p.id}\n${safeText(p.name)}`,
          safeText(p.questionSolved),
          safeText(p.availableProof),
          safeText(p.format),
          safeText(p.cta),
          safeText(p.indicator),
        ])
      : [['—', 'Sin pilares definidos', '—', '—', '—', '—']];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2.2, textColor: inkDark, lineColor: borderLight, lineWidth: 0.2 },
    headStyles: { fillColor: inkDark, textColor: [255, 255, 255], fontStyle: 'bold' },
    head: [['Pilar', 'Duda que resuelve', 'Prueba disponible', 'Formato', 'Llamada a la acción', 'Indicador']],
    body: pillarRows,
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // --- 05. Plan de Acción (Actividades del CM) ---
  addSectionTitle('05', 'Plan de acción y responsabilidades (RACI)');
  const actionRows =
    data.actionPlan.actions.length > 0
      ? data.actionPlan.actions.map((a) => [
          `${a.id}\n${a.priority}`,
          safeText(a.linkedReference),
          safeText(a.actionDeliverable),
          `R: ${safeText(a.responsible)}\nA: ${safeText(a.approver)}${a.backupApprover.trim() ? `\nSup: ${a.backupApprover.trim()}` : ''}`,
          safeText(a.whenDependency),
          safeText(a.effortCost),
          safeText(a.closureEvidence),
          a.status,
        ])
      : [['—', '—', 'Sin acciones registradas', '—', '—', '—', '—', '—']];

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 7.5, cellPadding: 2, textColor: inkDark, lineColor: borderLight, lineWidth: 0.2 },
    headStyles: { fillColor: inkDark, textColor: [255, 255, 255], fontStyle: 'bold' },
    columnStyles: {
      0: { cellWidth: 14, fontStyle: 'bold' },
      7: { cellWidth: 17 },
    },
    head: [['ID / Prio', 'Hallazgo / Obj', 'Acción y entregable', 'Ejecuta (R) / Aprueba (A)', 'Fecha / Dependencia', 'Esfuerzo / Costo', 'Evidencia de cierre', 'Estado']],
    body: actionRows,
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;

  const chk = data.actionPlan.checklist;
  const checklistSummary = [
    `[${chk.accessesVerified ? 'X' : ' '}] Accesos y permisos verificados`,
    `[${chk.trackingUtmTested ? 'X' : ' '}] Enlaces / UTM probados hasta el registro`,
    `[${chk.contactRouteTested ? 'X' : ' '}] Ruta completa de contacto validada`,
    `[${chk.singleApproverAssigned ? 'X' : ' '}] Un solo aprobador (A) por tarea`,
    `[${chk.backupAssigned ? 'X' : ' '}] Suplente asignado para aprobaciones sensibles`,
  ].join('   ·   ');
  addKeyValueParagraph('Verificación operativa previa', checklistSummary);
  y += 2;

  // --- 06. Atención y Crisis ---
  addSectionTitle('06', 'Protocolo de atención, escalamiento y crisis');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 8.2, cellPadding: 2.2, textColor: inkDark, lineColor: borderLight, lineWidth: 0.2 },
    columnStyles: { 0: { cellWidth: 46, fontStyle: 'bold', textColor: inkMuted } },
    body: [
      ['Horario de cobertura', safeText(data.attention.coverageDaysHours)],
      ['Ventanas de revisión', `${safeText(data.attention.reviewWindows)} (${data.attention.includesAdComments ? 'Incluye comentarios de anuncios' : 'Solo orgánico'})`],
      ['Plazo de primera respuesta', safeText(data.attention.firstResponseSla)],
      ['Qué es una respuesta útil', safeText(data.attention.usefulResponseDefinition)],
      ['Activación de crisis', safeText(data.attention.crisisActivationCriteria)],
      ['Directorio de crisis', `Responsable: ${safeText(data.attention.crisisOwner)} · Suplente: ${safeText(data.attention.crisisBackup)} · Vocería: ${safeText(data.attention.spokesperson)}`],
      ['Canal interno y pausa', `Canal: ${safeText(data.attention.internalChannel)} · Pausa de publicaciones: ${safeText(data.attention.pausePostsRule)}`],
      ['Mensaje inicial y actualización', `${safeText(data.attention.initialMessageGuideline)} · Frecuencia: ${safeText(data.attention.updateCadence)}`],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;

  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 8, cellPadding: 2.2, textColor: inkDark, lineColor: borderLight, lineWidth: 0.2 },
    headStyles: { fillColor: inkDark, textColor: [255, 255, 255], fontStyle: 'bold' },
    head: [['Situación', 'Acción inmediata', 'Ruta de escalamiento', 'Plazo']],
    body: data.attention.escalationMatrix.map((row) => [
      safeText(row.situation),
      safeText(row.action),
      safeText(row.route),
      safeText(row.sla),
    ]),
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 6;

  // --- 07. Rutina de Seguimiento ---
  addSectionTitle('07', 'Rutina de seguimiento y toma de decisiones');
  autoTable(doc, {
    startY: y,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: { fontSize: 8.2, cellPadding: 2.4, textColor: inkDark, lineColor: borderLight, lineWidth: 0.2 },
    headStyles: { fillColor: inkDark, textColor: [255, 255, 255], fontStyle: 'bold' },
    head: [['Frecuencia', 'Cuándo / Responsable', 'Qué se revisa']],
    body: [
      ['Diaria', safeText(data.review.dailyOwner, 'CM'), safeText(data.review.dailyFocus)],
      ['Semanal', `${safeText(data.review.weeklyDay)} · Decide: ${safeText(data.review.weeklyDecider)}`, safeText(data.review.weeklyFocus)],
      ['Cierre del ciclo', `${safeText(data.review.cycleCloseDay)} · Decide: ${safeText(data.review.cycleCloseDecider)}`, safeText(data.review.cycleCloseFocus)],
    ],
  });
  y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 4;

  addKeyValueParagraph('Regla de decisión', data.review.decisionRule);
  if (data.review.activeExperimentNotes.trim()) {
    addKeyValueParagraph('Pruebas / experimentos del ciclo', data.review.activeExperimentNotes);
  }
  addKeyValueParagraph('Criterio para muestras pequeñas', data.review.smallSampleCriteria);
  y += 2;
  addCalloutBox('Formato de revisión semanal', buildWeeklyReviewTemplate(data));

  // --- Footer on every page ---
  const totalPages = doc.getNumberOfPages();
  const dateStamp = new Date().toLocaleDateString('es-ES', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i);
    doc.setDrawColor(...borderLight);
    doc.setLineWidth(0.2);
    doc.line(margin, pageHeight - 12, pageWidth - margin, pageHeight - 12);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(...inkMuted);
    doc.text(
      `Brújula CM · ${brandTitle} · Generado el ${dateStamp}`,
      margin,
      pageHeight - 7.5
    );
    doc.text(`Página ${i} de ${totalPages}`, pageWidth - margin, pageHeight - 7.5, {
      align: 'right',
    });
  }

  doc.save(`reporte-cm-${slugifyFilename(data.context.brandName)}.pdf`);
}
