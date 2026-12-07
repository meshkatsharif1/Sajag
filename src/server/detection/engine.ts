import "server-only";

import { randomUUID } from "node:crypto";
import { aggregateSignals, type AggregationInputItem } from "./aggregator";
import { getActiveRules, getAllRules } from "./registry";
import type { AggregatedDetectionOutput, RuleContext } from "./types";

/**
 * Executes SAJAG's modular, deterministic rule-based detection engine.
 * Isolates individual rule failures, preserves traceability, and returns
 * structured evidence without fabricating a user-facing verdict.
 */
export function runRuleEngine(ctx: RuleContext): AggregatedDetectionOutput {
  const start = performance.now();
  const allForType = getAllRules(ctx.inputType);
  const activeRules = getActiveRules(ctx.inputType);

  const matches: AggregationInputItem[] = [];
  const failedRuleIds: string[] = [];

  for (const rule of activeRules) {
    try {
      const match = rule.evaluate(ctx);
      if (!match) continue;

      matches.push({
        dedupKey: match.dedupKey,
        contradictsSignalIds: match.contradictsSignalIds,
        ruleSummary: {
          ruleId: rule.id,
          signalId: match.signalId,
          category: rule.category,
          severity: rule.severity,
          reliability: rule.reliability,
          version: rule.version,
        },
        evidence: {
          evidenceId: randomUUID(),
          ruleId: rule.id,
          signalId: match.signalId,
          evidenceCategory: rule.category,
          explanationBn: match.explanationBn,
          explanationEn: match.explanationEn,
          whyItMattersBn: match.whyItMattersBn,
          whyItMattersEn: match.whyItMattersEn,
          limitationBn: match.limitationBn,
          limitationEn: match.limitationEn,
          matchedPatternCategory: match.matchedPatternCategory,
          nonSensitiveContext: match.nonSensitiveContext,
          severity: rule.severity,
          reliability: rule.reliability,
          sourceComponent: "rule_engine",
          ruleVersion: rule.version,
        },
      });
    } catch {
      failedRuleIds.push(rule.id);
    }
  }

  const processingTimeMs = Number((performance.now() - start).toFixed(2));

  return aggregateSignals({
    inputType: ctx.inputType,
    evaluatedRuleCount: allForType.length,
    activeRuleCount: activeRules.length,
    failedRuleIds,
    matches,
    processingTimeMs,
  });
}
