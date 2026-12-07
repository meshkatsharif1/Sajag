import "server-only";

import { randomUUID } from "node:crypto";
import { runRuleEngine } from "@/server/detection/engine";
import {
  AGGREGATOR_VERSION,
  RULE_ENGINE_VERSION,
  type AggregatedDetectionOutput,
  type EvidenceItem,
  type RuleContext,
} from "@/server/detection/types";
import { ThreatIntelligenceService } from "@/server/intelligence/service";
import { INTELLIGENCE_POLICY_VERSION } from "@/server/intelligence/types";
import { classifyWithMlService } from "@/server/ml/service";
import {
  FUSION_POLICY_VERSION,
  type ComponentExecutionStatus,
  type UnifiedDetectionResult,
  type UnifiedEvidenceItem,
} from "./types";

/**
 * Modular Evidence Fusion Engine.
 * Combines rule-based detection, verified threat-intelligence matching, and
 * fail-safe ML classification without double-counting or bypassing verdict policy.
 */
export async function runUnifiedDetectionFusion(
  ctx: RuleContext,
): Promise<UnifiedDetectionResult> {
  const nowIso = new Date().toISOString();
  const unifiedEvidence: UnifiedEvidenceItem[] = [];

  // 1. Rule-Based Detection
  let rulesStatus: ComponentExecutionStatus = "completed";
  let ruleOut: AggregatedDetectionOutput;
  try {
    ruleOut = runRuleEngine(ctx);
    if (
      ruleOut.failedRuleIds.length > 0 &&
      ruleOut.triggeredRules.length === 0
    ) {
      rulesStatus = "failed";
    }
  } catch {
    rulesStatus = "failed";
    ruleOut = {
      engineVersion: RULE_ENGINE_VERSION,
      aggregatorVersion: AGGREGATOR_VERSION,
      inputType: ctx.inputType,
      evaluatedRuleCount: 0,
      activeRuleCount: 0,
      failedRuleIds: ["ENGINE_CRASH"],
      triggeredRules: [],
      signals: [],
      evidence: [],
      contradictions: [],
      processingTimeMs: 0,
      limitations: ["Rule engine encountered an unexpected execution failure."],
    };
  }

  for (const ev of ruleOut.evidence) {
    unifiedEvidence.push({
      evidenceId: ev.evidenceId,
      evidenceType: "rule",
      sourceComponent: "rule_engine",
      category: ev.evidenceCategory,
      descriptionBn: ev.explanationBn,
      descriptionEn: ev.explanationEn,
      severity: ev.severity,
      reliability: ev.reliability,
      relevance: ev.severity === "informational" ? "contextual" : "direct",
      freshness: "n/a",
      provenance: `${ev.ruleId} (${ev.ruleVersion})`,
      version: ev.ruleVersion,
      timestamp: nowIso,
      limitationsBn: ev.limitationBn,
      limitationsEn: ev.limitationEn,
    });
  }

  // 2. Verified Threat Intelligence Matching (active, non-expired, non-revoked only; zero fetch)
  let intelStatus: ComponentExecutionStatus = "completed";
  const fusedEvidence: EvidenceItem[] = [...ruleOut.evidence];
  const fusedTriggered = [...ruleOut.triggeredRules];
  const fusedContradictions = [...ruleOut.contradictions];

  try {
    const matchedIntel =
      ctx.inputType === "url"
        ? ThreatIntelligenceService.lookupUrl(ctx.preprocessed.canonicalUrl)
        : null;

    if (matchedIntel) {
      const intelEvidenceId = randomUUID();
      unifiedEvidence.push({
        evidenceId: intelEvidenceId,
        evidenceType: "intelligence",
        sourceComponent: "threat_intelligence",
        category: matchedIntel.category,
        descriptionBn: matchedIntel.summaryBn,
        descriptionEn: matchedIntel.summaryEn,
        severity: "high",
        reliability:
          matchedIntel.sourceReliability === "high" ? "high" : "moderate",
        relevance: "direct",
        freshness: "current",
        provenance: `${matchedIntel.id} (${matchedIntel.policyVersion})`,
        version: matchedIntel.policyVersion,
        timestamp: nowIso,
        limitationsBn:
          "যাচাইকৃত থ্রেট ইন্টেলিজেন্স তালিকার সাথে মিলেছে; তবে ডোমেইন মালিকানা পরিবর্তিত হতে পারে।",
        limitationsEn:
          "Matches an active verified threat indicator; domain ownership can change over time.",
      });

      fusedTriggered.push({
        ruleId: `INTEL-${matchedIntel.id}`,
        signalId: "SIG-INTEL-VERIFIED-MATCH",
        category: "phishing_url",
        severity: "high",
        reliability:
          matchedIntel.sourceReliability === "high" ? "high" : "moderate",
        version: matchedIntel.policyVersion,
      });

      fusedEvidence.push({
        evidenceId: intelEvidenceId,
        ruleId: `INTEL-${matchedIntel.id}`,
        signalId: "SIG-INTEL-VERIFIED-MATCH",
        evidenceCategory: "phishing_url",
        explanationBn: matchedIntel.summaryBn,
        explanationEn: matchedIntel.summaryEn,
        whyItMattersBn:
          "এই ডোমেইন বা লিংকটি সজাগের যাচাইকৃত প্রতারণা-সম্পর্কিত তালিকায় নথিভুক্ত রয়েছে।",
        whyItMattersEn:
          "This domain or URL matches an active verified entry in SAJAG's threat intelligence directory.",
        limitationBn:
          "ইন্ডিকেটরের মেয়াদ বা মালিকানা পরিবর্তন হতে পারে; সন্দেহ হলে সংশোধন অনুরোধ করা যায়।",
        limitationEn:
          "Indicator status reflects last verification; submit a correction if ownership changed.",
        matchedPatternCategory: "verified_threat_indicator",
        nonSensitiveContext: `Verified indicator match (${matchedIntel.indicatorType})`,
        severity: "high",
        reliability:
          matchedIntel.sourceReliability === "high" ? "high" : "moderate",
        sourceComponent: "rule_engine",
        ruleVersion: matchedIntel.policyVersion,
      });
    }
  } catch {
    intelStatus = "unavailable";
  }

  // 3. Fail-Safe ML Classification (messages only; never overrides verdict policy)
  let mlStatus: ComponentExecutionStatus = "skipped";
  let mlModelVersion = "none";
  if (ctx.inputType === "message") {
    const mlRes = await classifyWithMlService({
      text: ctx.preprocessed.redactedText,
      language: ctx.preprocessed.language,
    });
    mlStatus = mlRes.status;
    mlModelVersion = `${mlRes.model_id}@${mlRes.model_version}`;

    // If an active ML model predicts scam while rules found zero actionable signals,
    // record explicit contradiction so conservative policy yields cant_tell/suspicious instead of overclaiming.
    if (
      mlRes.status === "completed" &&
      mlRes.predicted_class === "scam" &&
      ruleOut.triggeredRules.length === 0
    ) {
      fusedContradictions.push({
        signalA: "ML-PREDICTION-SCAM",
        signalB: "RULES-ZERO-SIGNALS",
        reason:
          "ML classifier flagged text without corroborating rule evidence.",
      });
    }
  }

  const analysisStatus: UnifiedDetectionResult["analysisStatus"] =
    rulesStatus === "failed"
      ? "failed"
      : intelStatus === "unavailable" && fusedTriggered.length === 0
        ? "incomplete"
        : "completed";

  return {
    fusionPolicyVersion: FUSION_POLICY_VERSION,
    analysisStatus,
    componentStatus: {
      rules: rulesStatus,
      ml: mlStatus,
      intelligence: intelStatus,
    },
    unifiedEvidence,
    fusedDetection: {
      ...ruleOut,
      triggeredRules: fusedTriggered,
      evidence: fusedEvidence,
      contradictions: fusedContradictions,
    },
    versions: {
      preprocessing: ctx.preprocessed.version,
      rules: ruleOut.engineVersion,
      aggregator: ruleOut.aggregatorVersion,
      model: mlModelVersion,
      intelligence: INTELLIGENCE_POLICY_VERSION,
      fusionPolicy: FUSION_POLICY_VERSION,
    },
  };
}
