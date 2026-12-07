import { RISK_SIGNAL_LIBRARY } from "./signals";
import {
  AGGREGATOR_VERSION,
  RULE_ENGINE_VERSION,
  type AggregatedDetectionOutput,
  type DetectionInputType,
  type EvidenceItem,
  type RiskSignalDefinition,
  type SignalContradiction,
  type TriggeredRuleSummary,
} from "./types";

export interface AggregationInputItem {
  ruleSummary: TriggeredRuleSummary;
  evidence: EvidenceItem;
  dedupKey: string;
  contradictsSignalIds?: string[];
}

/**
 * Aggregates individual rule outputs without collapsing severity and reliability
 * into an unvalidated probability or fabricating a user-facing verdict.
 */
export function aggregateSignals(params: {
  inputType: DetectionInputType;
  evaluatedRuleCount: number;
  activeRuleCount: number;
  failedRuleIds: string[];
  matches: AggregationInputItem[];
  processingTimeMs: number;
}): AggregatedDetectionOutput {
  const seenDedupKeys = new Set<string>();
  const seenSignalIds = new Set<string>();

  const triggeredRules: TriggeredRuleSummary[] = [];
  const evidence: EvidenceItem[] = [];
  const signals: RiskSignalDefinition[] = [];
  const contradictions: SignalContradiction[] = [];

  for (const item of params.matches) {
    if (seenDedupKeys.has(item.dedupKey)) {
      continue;
    }
    seenDedupKeys.add(item.dedupKey);
    triggeredRules.push(item.ruleSummary);
    evidence.push(item.evidence);

    if (!seenSignalIds.has(item.ruleSummary.signalId)) {
      seenSignalIds.add(item.ruleSummary.signalId);
      const sigDef = RISK_SIGNAL_LIBRARY[item.ruleSummary.signalId];
      if (sigDef) {
        signals.push(sigDef);
      }
    }
  }

  for (const item of params.matches) {
    if (!item.contradictsSignalIds) continue;
    for (const targetSignalId of item.contradictsSignalIds) {
      if (seenSignalIds.has(targetSignalId)) {
        contradictions.push({
          signalA: item.ruleSummary.signalId,
          signalB: targetSignalId,
          reason: "Triggered rules reported mutually offsetting context.",
        });
      }
    }
  }

  return {
    engineVersion: RULE_ENGINE_VERSION,
    aggregatorVersion: AGGREGATOR_VERSION,
    inputType: params.inputType,
    evaluatedRuleCount: params.evaluatedRuleCount,
    activeRuleCount: params.activeRuleCount,
    failedRuleIds: params.failedRuleIds,
    triggeredRules,
    signals,
    evidence,
    contradictions,
    processingTimeMs: params.processingTimeMs,
    limitations: [
      "Rule-based detection identifies interpretable structural and linguistic indicators only; it does not produce a final scam verdict or probability.",
      "External threat-intelligence reputation lookups and ML classification are not yet connected.",
    ],
  };
}
