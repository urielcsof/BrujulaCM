import { StepId, StrategyData } from '../types/strategy';

export function buildObjectiveFormula(data: StrategyData): string {
  const { objective, context } = data;
  const period = objective.timeframe.trim() || context.cycleDuration.trim() || '[periodo]';
  const indicator = objective.mainIndicator.trim() || '[indicador]';
  const baseline = objective.baseline.trim() || '[línea base]';
  const target = objective.target.trim() || '[meta]';
  const scope = objective.audienceScope.trim() || '[audiencia o ámbito]';
  const source = objective.measurementSource.trim() || '[fuente]';
  const validator = objective.validator.trim() || '[responsable]';

  return `En ${period}, llevar ${indicator} de ${baseline} a ${target} para ${scope}, medido con ${source} y validado por ${validator}.`;
}

export function buildOnePageStrategyFormula(data: StrategyData): string {
  const { strategy, context, objective } = data;
  const audience = strategy.targetSegment.trim() || '[audiencia]';
  const barrier = strategy.mainBarrier.trim() || '[barrera]';
  const messageProof = [strategy.valueProposition.trim(), strategy.proofMethod.trim()]
    .filter(Boolean)
    .join(' demostrado con ') || '[mensaje y prueba]';

  const channels = [strategy.discoveryChannel.trim(), strategy.attentionChannel.trim(), strategy.conversionChannel.trim()]
    .filter(Boolean)
    .filter((val, idx, arr) => arr.indexOf(val) === idx)
    .join(' y ');
  const formats = strategy.pillars
    .map((p) => p.format.trim())
    .filter(Boolean)
    .filter((val, idx, arr) => arr.indexOf(val) === idx)
    .slice(0, 2)
    .join(' / ');

  const channelFormat =
    channels && formats
      ? `${channels} (${formats})`
      : channels || formats || '[canal y formato]';

  const action = strategy.expectedAction.trim() || '[acción esperada]';
  const capacityParts = [
    context.teamHoursPerWeek.trim() ? `${context.teamHoursPerWeek.trim()}` : '',
    context.budget.trim() ? `presupuesto ${context.budget.trim()}` : '',
  ].filter(Boolean);
  const capacity = capacityParts.length > 0 ? capacityParts.join(', ') : '[capacidad operativa]';
  const indicator = objective.mainIndicator.trim() || '[indicador]';

  return `Para ${audience} que enfrenta ${barrier}, usaremos ${messageProof} en ${channelFormat} para que ${action}. La operación podrá sostener ${capacity} y mediremos ${indicator}.`;
}

export function buildWeeklyReviewTemplate(data: StrategyData): string {
  const decider = data.review.weeklyDecider.trim() || '[Responsable]';
  const day = data.review.weeklyDay.trim() || '[día acordado]';
  const indicator = data.objective.mainIndicator.trim() || '[indicador principal]';
  const rule = data.review.decisionRule.trim() || '[criterio de decisión]';

  return `Observamos [dato actual de ${indicator} frente a referencia]. La explicación que vamos a probar es [hipótesis]. Decidimos [mantener / ajustar / detener acción]. ${decider} validará la ejecución antes del próximo ${day} y revisaremos ${rule}.`;
}

export type StepStatus = 'complete' | 'in_progress' | 'empty';

export function getStepCompletion(data: StrategyData): Record<StepId, StepStatus> {
  const ctxFilled = [
    data.context.brandName,
    data.context.offer,
    data.context.businessObjective,
    data.context.teamHoursPerWeek,
  ].filter((v) => v.trim().length > 0).length;
  const ctxChannels = data.context.channels.length > 0 ? 1 : 0;
  const context: StepStatus =
    ctxFilled >= 3 && ctxChannels > 0 ? 'complete' : ctxFilled > 0 || ctxChannels > 0 ? 'in_progress' : 'empty';

  const validFindings = data.diagnosis.findings.filter((f) => f.evidence.trim().length > 0).length;
  const hasProblem = data.diagnosis.priorityProblem.trim().length > 0;
  const diagnosis: StepStatus =
    validFindings >= 1 && hasProblem
      ? 'complete'
      : validFindings > 0 || hasProblem || data.diagnosis.dataSources.length > 0
      ? 'in_progress'
      : 'empty';

  const objFilled = [
    data.objective.mainIndicator,
    data.objective.baseline,
    data.objective.target,
    data.objective.measurementSource,
    data.objective.validator,
  ].filter((v) => v.trim().length > 0).length;
  const objective: StepStatus = objFilled >= 4 ? 'complete' : objFilled > 0 ? 'in_progress' : 'empty';

  const stratFilled = [
    data.strategy.targetSegment,
    data.strategy.mainBarrier,
    data.strategy.valueProposition,
    data.strategy.discoveryChannel,
    data.strategy.expectedAction,
  ].filter((v) => v.trim().length > 0).length;
  const validPillars = data.strategy.pillars.filter((p) => p.name.trim().length > 0).length;
  const strategy: StepStatus =
    stratFilled >= 4 && validPillars >= 1
      ? 'complete'
      : stratFilled > 0 || validPillars > 0
      ? 'in_progress'
      : 'empty';

  const validActions = data.actionPlan.actions.filter((a) => a.actionDeliverable.trim().length > 0).length;
  const actionPlan: StepStatus = validActions >= 2 ? 'complete' : validActions > 0 ? 'in_progress' : 'empty';

  const attFilled = [
    data.attention.coverageDaysHours,
    data.attention.firstResponseSla,
    data.attention.usefulResponseDefinition,
    data.attention.crisisOwner,
  ].filter((v) => v.trim().length > 0).length;
  const attention: StepStatus = attFilled >= 3 ? 'complete' : attFilled > 0 ? 'in_progress' : 'empty';

  const revFilled = [
    data.review.weeklyDay,
    data.review.weeklyDecider,
    data.review.cycleCloseDecider,
    data.review.decisionRule,
  ].filter((v) => v.trim().length > 0).length;
  const review: StepStatus = revFilled >= 3 ? 'complete' : revFilled > 0 ? 'in_progress' : 'empty';

  return {
    context,
    diagnosis,
    objective,
    strategy,
    actionPlan,
    attention,
    review,
  };
}

export function countCompletedSteps(statuses: Record<StepId, StepStatus>): number {
  return Object.values(statuses).filter((s) => s === 'complete').length;
}
