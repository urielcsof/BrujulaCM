export type PriorityLevel = 'Alta' | 'Media' | 'Baja';

export type ActionStatus = 'Pendiente' | 'En curso' | 'En revisión' | 'Cerrada';

export type PurposeType =
  | 'Dar a conocer la marca'
  | 'Generar oportunidades'
  | 'Mejorar atención'
  | 'Cuidar reputación'
  | 'Personalizado';

export interface BrandContext {
  brandName: string;
  offer: string;
  businessObjective: string;
  channels: string[];
  cycleDuration: string;
  startDate: string;
  endDate: string;
  teamHoursPerWeek: string;
  budget: string;
  permissionsAccess: string;
  brandRestrictions: string;
}

export interface Finding {
  id: string;
  category: string;
  journeyStage: string;
  evidence: string;
  hypothesis: string;
  priority: PriorityLevel;
  pendingData: string;
}

export interface DiagnosisSection {
  analyzedPeriod: string;
  dataSources: string[];
  shareOfVoiceNotes: string;
  findings: Finding[];
  priorityProblem: string;
}

export interface GuardrailMetric {
  indicator: string;
  baseline: string;
  target: string;
  measurementCondition: string;
  source: string;
}

export interface ObjectiveSection {
  purpose: PurposeType;
  mainIndicator: string;
  baseline: string;
  target: string;
  timeframe: string;
  audienceScope: string;
  measurementSource: string;
  measurementCondition: string;
  validator: string;
  guardrail: GuardrailMetric;
}

export interface EditorialPillar {
  id: string;
  name: string;
  questionSolved: string;
  availableProof: string;
  format: string;
  cta: string;
  indicator: string;
}

export interface StrategySection {
  targetSegment: string;
  concreteSituation: string;
  mainBarrier: string;
  barrierEvidence: string;
  valueProposition: string;
  whyItMatters: string;
  proofMethod: string;
  discoveryChannel: string;
  discoveryRole: string;
  attentionChannel: string;
  attentionRole: string;
  conversionChannel: string;
  conversionRole: string;
  expectedAction: string;
  pillars: EditorialPillar[];
  attentionContentApproach: string;
  intentionContentApproach: string;
  continuityPlan: string;
  campaignPlan: string;
}

export interface ActionItem {
  id: string;
  priority: PriorityLevel;
  linkedReference: string;
  actionDeliverable: string;
  responsible: string;
  approver: string;
  consultedInformed: string;
  backupApprover: string;
  whenDependency: string;
  effortCost: string;
  closureEvidence: string;
  status: ActionStatus;
}

export interface OperationalChecklist {
  accessesVerified: boolean;
  trackingUtmTested: boolean;
  contactRouteTested: boolean;
  singleApproverAssigned: boolean;
  backupAssigned: boolean;
}

export interface ActionPlanSection {
  actions: ActionItem[];
  checklist: OperationalChecklist;
}

export interface EscalationRow {
  id: string;
  situation: string;
  action: string;
  route: string;
  sla: string;
}

export interface AttentionCrisisSection {
  coverageDaysHours: string;
  reviewWindows: string;
  firstResponseSla: string;
  usefulResponseDefinition: string;
  includesAdComments: boolean;
  escalationMatrix: EscalationRow[];
  crisisActivationCriteria: string;
  crisisOwner: string;
  crisisBackup: string;
  internalChannel: string;
  spokesperson: string;
  initialMessageGuideline: string;
  pausePostsRule: string;
  updateCadence: string;
  automationValidationNotes: string;
}

export interface ReviewSection {
  dailyFocus: string;
  dailyOwner: string;
  weeklyDay: string;
  weeklyFocus: string;
  weeklyDecider: string;
  cycleCloseDay: string;
  cycleCloseFocus: string;
  cycleCloseDecider: string;
  decisionRule: string;
  activeExperimentNotes: string;
  smallSampleCriteria: string;
}

export interface StrategyData {
  updatedAt: string;
  context: BrandContext;
  diagnosis: DiagnosisSection;
  objective: ObjectiveSection;
  strategy: StrategySection;
  actionPlan: ActionPlanSection;
  attention: AttentionCrisisSection;
  review: ReviewSection;
}

export type StepId =
  | 'context'
  | 'diagnosis'
  | 'objective'
  | 'strategy'
  | 'actionPlan'
  | 'attention'
  | 'review';

export interface StepDefinition {
  id: StepId;
  index: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  deliverable: string;
}

export const WORKFLOW_STEPS: StepDefinition[] = [
  {
    id: 'context',
    index: '01',
    shortTitle: 'Contexto y alcance',
    title: 'Contexto de la marca, alcance y capacidad',
    subtitle: 'Reúne la oferta, canales, periodo del ciclo, horas disponibles, presupuesto y restricciones de marca.',
    deliverable: 'Ficha de alcance y recursos',
  },
  {
    id: 'diagnosis',
    index: '02',
    shortTitle: 'Diagnóstico',
    title: 'Diagnostica antes de elegir acciones',
    subtitle: 'Separa lo observado de lo inferido, clasifica hallazgos por impacto y elige el problema prioritario del ciclo.',
    deliverable: 'Tabla de hallazgos y problema prioritario',
  },
  {
    id: 'objective',
    index: '03',
    shortTitle: 'Objetivo y medición',
    title: 'Fija el objetivo y la forma de medirlo',
    subtitle: 'Define un indicador principal con línea base, meta y fuente, más un indicador de control para proteger el servicio.',
    deliverable: 'Ficha del objetivo e indicador de control',
  },
  {
    id: 'strategy',
    index: '04',
    shortTitle: 'Estrategia y canales',
    title: 'Define la estrategia y el papel de cada canal',
    subtitle: 'Ubica a la audiencia en su recorrido, asigna la función de cada canal y diseña los pilares editoriales.',
    deliverable: 'Estrategia de una página y pilares',
  },
  {
    id: 'actionPlan',
    index: '05',
    shortTitle: 'Plan de acción',
    title: 'Convierte la estrategia en un plan de acción',
    subtitle: 'Planifica primero los habilitadores (accesos, medición, atención) y luego la ejecución con responsables RACI.',
    deliverable: 'Matriz de acciones del CM y checklist operativo',
  },
  {
    id: 'attention',
    index: '06',
    shortTitle: 'Atención y crisis',
    title: 'Organiza la atención y respuesta a incidentes',
    subtitle: 'Establece cobertura, tiempos de primera respuesta útil, rutas de escalamiento y manual básico de crisis.',
    deliverable: 'Protocolo de atención y escalamiento',
  },
  {
    id: 'review',
    index: '07',
    shortTitle: 'Seguimiento',
    title: 'Revisa datos y toma decisiones',
    subtitle: 'Define la rutina diaria, semanal y de cierre de ciclo junto con las reglas para mantener o ajustar acciones.',
    deliverable: 'Cadencia de seguimiento y formato semanal',
  },
];
