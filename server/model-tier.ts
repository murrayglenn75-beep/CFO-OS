/**
 * Deterministic task routing for governed finance queries.
 * This module does not invoke models, access data, or grant tool authority.
 */
export type AnswerShape = 'fact' | 'list' | 'comparison' | 'analysis';
export type DataClass = 'public' | 'internal' | 'confidential';
export type ModelTier = 'small' | 'standard' | 'reasoning' | 'manual-review';

export interface ParsedQuestion {
  answerShape: AnswerShape;
  dataClass: DataClass;
  evidenceCount: number;
}

export interface TierDecision {
  tier: ModelTier;
  rationale: string;
  allowedToInvoke: boolean;
}

const SHAPES = new Set<AnswerShape>(['fact', 'list', 'comparison', 'analysis']);
const CLASSES = new Set<DataClass>(['public', 'internal', 'confidential']);

export function selectModelTier(value: ParsedQuestion): TierDecision {
  if (
    !value || typeof value !== 'object' ||
    Object.keys(value).sort().join(',') !== 'answerShape,dataClass,evidenceCount' ||
    !SHAPES.has(value.answerShape) || !CLASSES.has(value.dataClass) ||
    !Number.isSafeInteger(value.evidenceCount) ||
    value.evidenceCount < 0 || value.evidenceCount > 10000
  ) {
    throw new TypeError('invalid_parsed_question');
  }
  if (value.dataClass === 'confidential') {
    return {tier: 'manual-review', rationale: 'confidential_data_requires_approved_processing', allowedToInvoke: false};
  }
  if (value.answerShape === 'analysis' || value.answerShape === 'comparison' || value.evidenceCount > 20) {
    return {tier: 'reasoning', rationale: 'complex_or_large_evidence_set', allowedToInvoke: true};
  }
  if (value.answerShape === 'list' || value.evidenceCount > 1) {
    return {tier: 'standard', rationale: 'multi_item_retrieval', allowedToInvoke: true};
  }
  return {tier: 'small', rationale: 'bounded_single_fact', allowedToInvoke: true};
}
