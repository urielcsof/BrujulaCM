import { ActionItem, EscalationRow, PurposeType, StrategyData } from '../types/strategy';

export const AVAILABLE_CHANNELS = [
  'Instagram',
  'WhatsApp Business',
  'LinkedIn',
  'Facebook',
  'TikTok',
  'YouTube',
  'X (Twitter)',
  'Comunidad / Discord / Slack',
  'Correo / CRM',
];

export const DATA_SOURCES_OPTIONS = [
  'Publicaciones orgánicas',
  'Mensajes directos (DM / Inbox)',
  'Comentarios orgánicos',
  'Comentarios de anuncios',
  'Quejas y tickets de soporte',
  'Menciones externas',
  'Datos de CRM / Ventas',
];

export const FINDING_CATEGORIES = [
  'Precio',
  'Horario',
  'Entrega',
  'Soporte',
  'Temario / Producto',
  'Confianza / Prueba',
  'Otros',
];

export const JOURNEY_STAGES = [
  'Descubrimiento',
  'Evaluación',
  'Conversión / Compra',
  'Atención / Postventa',
];

export interface PurposeTemplate {
  indicator: string;
  condition: string;
  guardrailIndicator: string;
  guardrailCondition: string;
}

export const PURPOSE_TEMPLATES: Record<Exclude<PurposeType, 'Personalizado'>, PurposeTemplate> = {
  'Dar a conocer la marca': {
    indicator: 'Alcance del segmento objetivo',
    condition:
      'Definir cómo se identifica el segmento objetivo. Si se usa alcance total como aproximación, registrarlo explícitamente y mantener el mismo criterio en todo el ciclo.',
    guardrailIndicator: 'Porcentaje de comentarios relevantes respondidos dentro del plazo',
    guardrailCondition: 'Comentarios con dudas reales contestados con respuesta útil dentro del horario de cobertura.',
  },
  'Generar oportunidades': {
    indicator: 'Consultas calificadas únicas de redes',
    condition:
      'Cuenta una vez por cliente o empresa en el periodo si cumple el criterio de calificación comercial. Registrar el origen mediante enlace identificado (UTM) o pregunta de procedencia y eliminar duplicados.',
    guardrailIndicator: 'Primera respuesta útil en el plazo acordado',
    guardrailCondition:
      'Casos contestados a tiempo ÷ total de casos con plazo vencido al corte × 100 (incluye abiertos vencidos).',
  },
  'Mejorar atención': {
    indicator: 'Porcentaje de casos atendidos dentro del plazo acordado',
    condition:
      'Precisar qué constituye una primera respuesta útil y qué horario entra en el cálculo. Medir desde la recepción dentro del horario de cobertura o desde la siguiente apertura.',
    guardrailIndicator: 'Porcentaje de casos resueltos sin recontacto por falta de información',
    guardrailCondition: 'Casos cerrados en el periodo que no requieren reapertura por respuesta incompleta.',
  },
  'Cuidar reputación': {
    indicator: 'Casos de riesgo atendidos dentro del plazo',
    condition:
      'Definir gravedad, hora de detección, acción requerida y responsable. Si no hubo casos durante el ciclo, registrar el indicador como no aplicable.',
    guardrailIndicator: 'Cumplimiento del protocolo de escalamiento documentado',
    guardrailCondition: 'Casos escalados con etiqueta, evidencia mínima, hora de detección y próxima actualización.',
  },
};

export function createDefaultEscalationMatrix(): EscalationRow[] {
  return [
    {
      id: 'E01',
      situation: 'Pregunta, solicitud o crítica de servicio',
      action: 'Responder con información verificada. Trasladar a canal privado si se requieren datos personales.',
      route: 'CM → Soporte o Ventas según el motivo',
      sla: 'Dentro del plazo de primera respuesta útil',
    },
    {
      id: 'E02',
      situation: 'Spam, insultos o publicación de datos personales',
      action: 'Aplicar el reglamento de comunidad y registrar el motivo y captura de la medida.',
      route: 'CM → Responsable de moderación si requiere validación',
      sla: 'Revisión inmediata en ventana activa',
    },
    {
      id: 'E03',
      situation: 'Queja reiterada o con aumento de difusión',
      action: 'Verificar contexto, alcance, recurrencia e impacto. Asignar responsable para investigar y responder.',
      route: 'CM → Operación y Comunicación',
      sla: 'Escalamiento en menos de 2 horas hábiles',
    },
    {
      id: 'E04',
      situation: 'Amenaza, posible daño grave o incidente de seguridad',
      action: 'Activar ruta prioritaria, documentar evidencia indispensable y confirmar vocería antes de responder.',
      route: 'CM → Responsable de crisis y suplente del directorio',
      sla: 'Activación inmediata',
    },
  ];
}

export function createEmptyStrategy(): StrategyData {
  const today = new Date();
  const end = new Date(today);
  end.setDate(today.getDate() + 30);

  const fmtDate = (d: Date) => d.toISOString().split('T')[0];

  return {
    updatedAt: new Date().toISOString(),
    context: {
      brandName: '',
      offer: '',
      businessObjective: '',
      channels: [],
      cycleDuration: '30 días',
      startDate: fmtDate(today),
      endDate: fmtDate(end),
      teamHoursPerWeek: '',
      budget: '',
      permissionsAccess: '',
      brandRestrictions: '',
    },
    diagnosis: {
      analyzedPeriod: 'Últimos 30 días',
      dataSources: [],
      shareOfVoiceNotes: '',
      findings: [
        {
          id: 'H01',
          category: 'Temario / Producto',
          journeyStage: 'Evaluación',
          evidence: '',
          hypothesis: '',
          priority: 'Alta',
          pendingData: '',
        },
      ],
      priorityProblem: '',
    },
    objective: {
      purpose: 'Generar oportunidades',
      mainIndicator: '',
      baseline: '',
      target: '',
      timeframe: '30 días',
      audienceScope: '',
      measurementSource: '',
      measurementCondition: '',
      validator: '',
      guardrail: {
        indicator: '',
        baseline: '',
        target: '',
        measurementCondition: '',
        source: '',
      },
    },
    strategy: {
      targetSegment: '',
      concreteSituation: '',
      mainBarrier: '',
      barrierEvidence: '',
      valueProposition: '',
      whyItMatters: '',
      proofMethod: '',
      discoveryChannel: '',
      discoveryRole: '',
      attentionChannel: '',
      attentionRole: '',
      conversionChannel: '',
      conversionRole: '',
      expectedAction: '',
      pillars: [
        {
          id: 'P01',
          name: '',
          questionSolved: '',
          availableProof: '',
          format: '',
          cta: '',
          indicator: '',
        },
      ],
      attentionContentApproach: '',
      intentionContentApproach: '',
      continuityPlan: '',
      campaignPlan: '',
    },
    actionPlan: {
      actions: [
        {
          id: 'A01',
          priority: 'Alta',
          linkedReference: 'H01 / Habilitador',
          actionDeliverable: '',
          responsible: 'CM',
          approver: '',
          consultedInformed: '',
          backupApprover: '',
          whenDependency: 'Días 1–3',
          effortCost: '',
          closureEvidence: '',
          status: 'Pendiente',
        },
      ],
      checklist: {
        accessesVerified: false,
        trackingUtmTested: false,
        contactRouteTested: false,
        singleApproverAssigned: false,
        backupAssigned: false,
      },
    },
    attention: {
      coverageDaysHours: 'Lunes a viernes de 9:00 a 18:00 h',
      reviewWindows: '3 revisiones diarias (apertura, mediodía y cierre), incluyendo comentarios de anuncios',
      firstResponseSla: 'Máximo 4 horas hábiles',
      usefulResponseDefinition:
        'Contesta la pregunta con información verificada, solicita el dato faltante o confirma quién dará seguimiento y cuándo.',
      includesAdComments: true,
      escalationMatrix: createDefaultEscalationMatrix(),
      crisisActivationCriteria: '',
      crisisOwner: '',
      crisisBackup: '',
      internalChannel: '',
      spokesperson: '',
      initialMessageGuideline: '',
      pausePostsRule: '',
      updateCadence: '',
      automationValidationNotes: '',
    },
    review: {
      dailyFocus: 'Bandejas, casos abiertos, comentarios de anuncios y publicaciones del día.',
      dailyOwner: 'CM',
      weeklyDay: 'Viernes',
      weeklyFocus: 'Resultado frente al objetivo, calidad de las consultas, temas repetidos y capacidad disponible.',
      weeklyDecider: '',
      cycleCloseDay: 'Día 30',
      cycleCloseFocus: 'Cambio frente a la línea base, resultados por canal y formato, costo, servicio e incidentes.',
      cycleCloseDecider: '',
      decisionRule: 'Mantener si avanza a meta sin deteriorar el indicador de control; ajustar una variable o detener si falla por 2 semanas.',
      activeExperimentNotes: '',
      smallSampleCriteria: 'Con muestras pequeñas, tratar el resultado como indicio y documentar distribución o estacionalidad.',
    },
  };
}

export const EXAMPLE_STRATEGY: StrategyData = {
  updatedAt: new Date().toISOString(),
  context: {
    brandName: 'Consultora de Talleres de IA Aplicada',
    offer: 'Talleres prácticos de inteligencia artificial aplicada para equipos corporativos.',
    businessObjective: 'Incrementar las solicitudes calificadas de cotización para talleres empresariales provenientes de redes sociales.',
    channels: ['Instagram', 'WhatsApp Business', 'Correo / CRM'],
    cycleDuration: '30 días',
    startDate: '2026-12-01',
    endDate: '2026-12-30',
    teamHoursPerWeek: '12 horas/semana de CM + 2 horas/semana de Capacitación y Ventas',
    budget: 'Sin pauta obligatoria inicial (prioridad orgánica y optimización de conversión)',
    permissionsAccess: 'Acceso administrador a Instagram, bandeja de WhatsApp Business y registro de origen en CRM.',
    brandRestrictions: 'No prometer ahorros de tiempo sin respaldo; cada demostración debe corresponder a un ejercicio real del taller.',
  },
  diagnosis: {
    analyzedPeriod: '30 días previos al ciclo',
    dataSources: ['Mensajes directos (DM / Inbox)', 'Comentarios orgánicos', 'Datos de CRM / Ventas'],
    shareOfVoiceNotes: 'Foco interno en conversaciones recibidas durante los últimos 30 días (24 mensajes revisados y 10 consultas en CRM).',
    findings: [
      {
        id: 'H01',
        category: 'Temario / Producto',
        journeyStage: 'Evaluación',
        evidence: '15 de 24 mensajes revisados preguntaron por el temario, la duración o la aplicación práctica del taller.',
        hypothesis: 'Mostrar un ejercicio real y explicar qué incluye el taller facilitará la evaluación de la oferta.',
        priority: 'Alta',
        pendingData: 'Confirmar qué porcentaje de las consultas por WhatsApp pasan a cotización formal en el CRM.',
      },
      {
        id: 'H02',
        category: 'Soporte',
        journeyStage: 'Conversión / Compra',
        evidence: 'En los 30 días previos se registraron 10 consultas calificadas únicas de redes en el CRM, con 90 % de respuestas útiles dentro de 4 horas hábiles.',
        hypothesis: 'Estandarizar la ficha del taller y el enlace identificado reducirá fricción al solicitar cotización sin sobrecargar la atención.',
        priority: 'Alta',
        pendingData: 'Validar cobertura de suplencia en horarios pico de Ventas.',
      },
    ],
    priorityProblem:
      'Los responsables de capacitación no encuentran evidencia rápida de la aplicación práctica ni del alcance del taller, lo que frena el paso hacia una solicitud de cotización.',
  },
  objective: {
    purpose: 'Generar oportunidades',
    mainIndicator: 'Consultas calificadas únicas de redes',
    baseline: '10 consultas',
    target: '16 consultas',
    timeframe: '30 días',
    audienceScope: 'responsables de capacitación y líderes de equipo',
    measurementSource: 'CRM (origen por enlace identificado o pregunta de procedencia)',
    measurementCondition:
      'Cuenta una vez por empresa en el periodo si identifica una necesidad de capacitación para su equipo y solicita información comercial o cotización.',
    validator: 'Dirección de Ventas / Marketing',
    guardrail: {
      indicator: 'Primera respuesta útil en el plazo acordado',
      baseline: '90 % dentro de 4 horas hábiles',
      target: 'Mantener al menos 90 % dentro de 4 horas hábiles',
      measurementCondition:
        'Casos del periodo contestados a tiempo ÷ total de casos del periodo que ya alcanzaron su plazo al corte × 100 (incluye abiertos vencidos). Medido desde la recepción en horario hábil.',
      source: 'Bandeja de atención (WhatsApp Business e Instagram)',
    },
  },
  strategy: {
    targetSegment: 'Responsables de capacitación y líderes de equipo',
    concreteSituation:
      'Cuando comparo talleres de IA para mi equipo, quiero ver un ejercicio concreto y la carga de trabajo para saber si puedo justificar la inversión.',
    mainBarrier: 'Desconocimiento del temario práctico, la duración y el resultado real del taller',
    barrierEvidence: '15 de 24 mensajes recientes pidieron temario, duración o ejemplos de aplicación práctica (H01).',
    valueProposition: 'Talleres de IA aplicada a tareas reales del equipo con temario claro y duración definida',
    whyItMatters: 'Permite justificar la inversión internamente con entregables aplicables desde el primer día.',
    proofMethod: 'demostraciones breves de tareas reales y una ficha clara con temario y criterios de contratación',
    discoveryChannel: 'Instagram',
    discoveryRole: 'Mostrar aplicaciones concretas en formato reel y responder dudas iniciales visibles.',
    attentionChannel: 'WhatsApp Business',
    attentionRole: 'Enviar la ficha del taller, resolver preguntas específicas y mantener respuesta útil en <4 horas hábiles.',
    conversionChannel: 'WhatsApp Business + CRM',
    conversionRole: 'Registrar solicitudes calificadas de cotización con origen trazable y traspaso a Ventas.',
    expectedAction: 'soliciten la ficha del taller y una cotización formal por WhatsApp',
    pillars: [
      {
        id: 'P01',
        name: 'Demostraciones de tareas',
        questionSolved: '¿Cómo se aplica realmente la IA en el día a día de un equipo?',
        availableProof: 'Ejercicios prácticos reales extraídos del taller.',
        format: 'Reels breves demostrativos',
        cta: 'Solicitar la ficha del taller por WhatsApp',
        indicator: 'Clics al enlace identificado y consultas originadas',
      },
      {
        id: 'P02',
        name: 'Criterios para contratar la capacitación',
        questionSolved: '¿Qué incluye el temario, cuánto dura y cómo se cotiza para mi equipo?',
        availableProof: 'Ficha estructurada con temario, duración, modalidades y pasos de cotización.',
        format: 'Ficha destacada / Carrusel informativo',
        cta: 'Enviar tamaño de equipo por WhatsApp para cotizar',
        indicator: 'Consultas calificadas únicas en CRM',
      },
    ],
    attentionContentApproach:
      'Para quien descubre: demostraciones breves de una tarea resuelta con IA aplicada a equipos.',
    intentionContentApproach:
      'Para quien evalúa: ficha visible con temario, duración, requisitos y enlace directo a WhatsApp para cotizar.',
    continuityPlan:
      'Mantener la ficha del taller siempre visible en destacados y respuestas rápidas verificadas para preguntas recurrentes.',
    campaignPlan:
      'Ciclo de 30 días con reels en semanas sucesivas (Semanas 2 a 4), seguimiento semanal cada viernes y cierre al Día 30.',
  },
  actionPlan: {
    actions: [
      {
        id: 'A01',
        priority: 'Alta',
        linkedReference: 'H02 / Objetivo principal',
        actionDeliverable: 'Confirmar la línea base, configurar origen y criterio de calificación en CRM.',
        responsible: 'CM',
        approver: 'Ventas',
        consultedInformed: 'C: Marketing / I: Dirección',
        backupApprover: 'Líder comercial suplente',
        whenDependency: 'Días 1–3 · Depende de accesos al canal y al CRM',
        effortCost: '4 horas / Sin costo adicional',
        closureEvidence: 'Consulta de prueba trazada desde Instagram hasta el registro en CRM.',
        status: 'Pendiente',
      },
      {
        id: 'A02',
        priority: 'Alta',
        linkedReference: 'H01 / Pilares P01 y P02',
        actionDeliverable: 'Producir dos demostraciones breves y una ficha con temario, duración y forma de solicitar cotización.',
        responsible: 'CM',
        approver: 'Responsable de capacitación',
        consultedInformed: 'C: Ventas / I: Marketing',
        backupApprover: 'Coordinador académico',
        whenDependency: 'Días 4–7 · Depende de ejercicios y condiciones confirmados',
        effortCost: '10 horas / Producción interna',
        closureEvidence: 'Piezas aprobadas y ruta de contacto hacia WhatsApp probada de extremo a extremo.',
        status: 'Pendiente',
      },
      {
        id: 'A03',
        priority: 'Alta',
        linkedReference: 'H01 y H02 / Estrategia',
        actionDeliverable: 'Publicar los reels en semanas sucesivas, mantener visible la ficha y revisar la bandeja dentro del horario de cobertura.',
        responsible: 'CM',
        approver: 'Marketing',
        consultedInformed: 'C: Ventas / I: Capacitación',
        backupApprover: 'Ventas (suplencia de bandeja en horarios pico)',
        whenDependency: 'Semanas 2–4 · Depende de piezas aprobadas y disponibilidad de Ventas',
        effortCost: '12 horas/semana',
        closureEvidence: 'Enlaces de publicación publicados y registro de derivaciones en bandeja y CRM.',
        status: 'Pendiente',
      },
      {
        id: 'A04',
        priority: 'Media',
        linkedReference: 'Objetivo + Indicador de control',
        actionDeliverable: 'Comparar nuevas consultas, empresas calificadas y casos fuera de plazo para decidir ajustes.',
        responsible: 'CM',
        approver: 'Marketing',
        consultedInformed: 'C: Ventas / I: Capacitación',
        backupApprover: 'Ventas',
        whenDependency: 'Cada viernes · Depende de CRM y bandeja conciliados',
        effortCost: '2 horas/semana',
        closureEvidence: 'Decisión semanal registrada con responsable y fecha de revisión.',
        status: 'Pendiente',
      },
      {
        id: 'A05',
        priority: 'Media',
        linkedReference: 'Cierre de ciclo 30 días',
        actionDeliverable: 'Comparar resultados con la meta (16 consultas y >=90 % SLA) y documentar qué acciones se sostienen o ajustan.',
        responsible: 'CM',
        approver: 'Marketing',
        consultedInformed: 'C: Ventas y Capacitación / I: Dirección',
        backupApprover: 'Dirección comercial',
        whenDependency: 'Día 30 · Depende de datos de los 30 días consolidados',
        effortCost: '4 horas',
        closureEvidence: 'Reporte de cierre y plan aprobado del siguiente ciclo.',
        status: 'Pendiente',
      },
    ],
    checklist: {
      accessesVerified: true,
      trackingUtmTested: true,
      contactRouteTested: true,
      singleApproverAssigned: true,
      backupAssigned: true,
    },
  },
  attention: {
    coverageDaysHours: 'Lunes a viernes de 9:00 a 18:00 h',
    reviewWindows: 'Revisión continua en tres bloques (9:30, 13:30 y 17:00 h), incluyendo comentarios de publicaciones y anuncios.',
    firstResponseSla: 'Menos de 4 horas hábiles (meta >= 90 % de cumplimiento)',
    usefulResponseDefinition:
      'Contesta la pregunta con información verificada, solicita el dato que falta o confirma quién dará seguimiento y cuándo.',
    includesAdComments: true,
    escalationMatrix: createDefaultEscalationMatrix(),
    crisisActivationCriteria:
      'Reclamos masivos sobre calidad del taller, exposición indebida de datos de clientes o suplantación de la marca.',
    crisisOwner: 'Dirección de Comunicación / Marketing',
    crisisBackup: 'Dirección General',
    internalChannel: 'Grupo prioritario de Slack / WhatsApp directivo',
    spokesperson: 'Dirección de Capacitación',
    initialMessageGuideline:
      'Reconocer la recepción del reporte, confirmar investigación activa y ofrecer un canal privado de seguimiento sin especular.',
    pausePostsRule: 'Pausar toda publicación programada de inmediato hasta validar la postura oficial con el responsable de crisis.',
    updateCadence: 'Actualización interna cada 60 minutos y externa según acuerdo con vocería.',
    automationValidationNotes:
      'Si se usa mensaje de bienvenida en WhatsApp, validar texto, registro de hora y transferencia a persona si la consulta requiere cotización a medida.',
  },
  review: {
    dailyFocus: 'Bandeja de WhatsApp e Instagram, casos abiertos próximos a vencer las 4 h, comentarios y publicaciones activas.',
    dailyOwner: 'CM',
    weeklyDay: 'Viernes',
    weeklyFocus: 'Nuevas consultas calificadas en CRM, cumplimiento del SLA de 4 horas hábiles y dudas repetidas en bandeja.',
    weeklyDecider: 'Marketing',
    cycleCloseDay: 'Día 30',
    cycleCloseFocus: 'Avance de 10 a 16 consultas calificadas, estabilidad del SLA >= 90 %, rendimiento por pilar y capacidad real del equipo.',
    cycleCloseDecider: 'Marketing y Ventas',
    decisionRule:
      'Si el indicador de servicio baja de 90 % (ej. 84.6 % al día 14), activar suplencia en horarios con atrasos manteniendo el contenido aprobado y revisar el siguiente viernes.',
    activeExperimentNotes:
      'Contrastar si los reels de demostración práctica generan mayor proporción de solicitudes con temario claro frente a publicaciones genéricas.',
    smallSampleCriteria:
      'Con muestras pequeñas (menores a 20 consultas), tratar las variaciones semanales como indicios y revisar estacionalidad o distribución antes de descartar un pilar.',
  },
};

export function buildStarterActionPlan(data: StrategyData): ActionItem[] {
  const brand = data.context.brandName.trim() || 'la marca';
  const mainChannel = data.strategy.discoveryChannel.trim() || data.context.channels[0] || 'canal principal';
  const attentionChannel = data.strategy.attentionChannel.trim() || data.context.channels[1] || 'bandeja de atención';
  const firstFinding = data.diagnosis.findings[0]?.id || 'H01';
  const validator = data.objective.validator.trim() || 'Marketing / Dirección';

  return [
    {
      id: 'A01',
      priority: 'Alta',
      linkedReference: `${firstFinding} / Habilitador de medición`,
      actionDeliverable: `Confirmar accesos, línea base y trazabilidad de origen para ${brand} en ${mainChannel} y ${attentionChannel}.`,
      responsible: 'CM',
      approver: validator,
      consultedInformed: 'C: Ventas / Soporte',
      backupApprover: 'Suplente de área',
      whenDependency: 'Días 1–3 · Depende de permisos y accesos confirmados',
      effortCost: '3–4 horas',
      closureEvidence: 'Recorrido de prueba verificado desde el enlace hasta el registro de consulta.',
      status: 'Pendiente',
    },
    {
      id: 'A02',
      priority: 'Alta',
      linkedReference: `${firstFinding} / Pilares editoriales`,
      actionDeliverable: `Preparar piezas base de prueba y material de respuesta para dudas recurrentes en ${mainChannel}.`,
      responsible: 'CM',
      approver: validator,
      consultedInformed: 'C: Responsable de producto/servicio',
      backupApprover: 'Suplente de aprobación',
      whenDependency: 'Días 4–7 · Depende de condiciones y evidencia aprobadas',
      effortCost: '8–10 horas',
      closureEvidence: 'Piezas aprobadas y ruta de contacto probada.',
      status: 'Pendiente',
    },
    {
      id: 'A03',
      priority: 'Alta',
      linkedReference: 'Estrategia y Atención',
      actionDeliverable: `Ejecutar cadencia editorial en ${mainChannel} y operar la atención en ${attentionChannel} dentro del SLA acordado.`,
      responsible: 'CM',
      approver: validator,
      consultedInformed: 'I: Equipo comercial / soporte',
      backupApprover: 'Suplente de atención',
      whenDependency: 'Semanas 2–4 · Depende de piezas aprobadas',
      effortCost: data.context.teamHoursPerWeek.trim() || 'Horas semanales asignadas',
      closureEvidence: 'Registro de publicaciones con enlaces activos y bitácora de derivaciones.',
      status: 'Pendiente',
    },
    {
      id: 'A04',
      priority: 'Media',
      linkedReference: 'Indicador principal y de control',
      actionDeliverable: 'Realizar revisión semanal de resultados, calidad de consultas y casos fuera de plazo.',
      responsible: 'CM',
      approver: data.review.weeklyDecider.trim() || validator,
      consultedInformed: 'C: Ventas / Soporte',
      backupApprover: 'Suplente del decisor',
      whenDependency: `Cada ${data.review.weeklyDay.trim() || 'viernes'} · Depende de datos conciliados`,
      effortCost: '2 horas/semana',
      closureEvidence: 'Formato de decisión semanal completado con responsable y fecha.',
      status: 'Pendiente',
    },
    {
      id: 'A05',
      priority: 'Media',
      linkedReference: 'Cierre de ciclo',
      actionDeliverable: `Evaluar resultados del ciclo (${data.context.cycleDuration || '30 días'}) frente a la línea base y definir el siguiente ciclo.`,
      responsible: 'CM',
      approver: data.review.cycleCloseDecider.trim() || validator,
      consultedInformed: 'I: Dirección y áreas involucradas',
      backupApprover: 'Dirección',
      whenDependency: `${data.review.cycleCloseDay.trim() || 'Día 30'} · Depende de datos consolidados`,
      effortCost: '3–4 horas',
      closureEvidence: 'Reporte de cierre comparativo y plan del siguiente periodo.',
      status: 'Pendiente',
    },
  ];
}
