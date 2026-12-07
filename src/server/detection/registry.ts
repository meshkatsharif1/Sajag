import {
  assertRole,
  type SajagRole,
  type ServerSessionContext,
} from "@/server/security/auth-boundary";
import { MESSAGE_RULES } from "./rules-message";
import { URL_RULES } from "./rules-url";
import type { DetectionInputType, DetectionRule } from "./types";

const ALL_RULES: DetectionRule[] = [...MESSAGE_RULES, ...URL_RULES];

export interface RuleAuditEntry {
  ruleId: string;
  previousActive: boolean;
  newActive: boolean;
  actorUserId: string;
  actorRole: SajagRole;
  timestamp: string;
  reason: string;
}

const ruleAuditTrail: RuleAuditEntry[] = [];

export function getAllRules(inputType?: DetectionInputType): DetectionRule[] {
  if (!inputType) return ALL_RULES;
  return ALL_RULES.filter((r) => r.inputType === inputType);
}

export function getActiveRules(inputType: DetectionInputType): DetectionRule[] {
  return ALL_RULES.filter(
    (r) => r.inputType === inputType && r.active && r.reviewed,
  );
}

export function getRuleById(ruleId: string): DetectionRule | undefined {
  return ALL_RULES.find((r) => r.id === ruleId);
}

/**
 * Governance-controlled rule activation/deactivation.
 * Requires 'admin' or 'system_operator' role and blocks activating unreviewed rules.
 */
export function setRuleActivation(params: {
  ruleId: string;
  active: boolean;
  session: ServerSessionContext | null;
  reason: string;
}): DetectionRule {
  const verifiedSession = assertRole(params.session, [
    "admin",
    "system_operator",
  ]);
  const rule = getRuleById(params.ruleId);
  if (!rule) {
    throw new Error(`Rule not found: ${params.ruleId}`);
  }
  if (params.active && !rule.reviewed) {
    throw new Error(
      `Cannot activate unreviewed rule ${params.ruleId} in production.`,
    );
  }

  const previousActive = rule.active;
  rule.active = params.active;
  if (params.active && !rule.activatedAt) {
    rule.activatedAt = new Date().toISOString().slice(0, 10);
  }

  ruleAuditTrail.push({
    ruleId: rule.id,
    previousActive,
    newActive: params.active,
    actorUserId: verifiedSession.userId,
    actorRole: verifiedSession.role,
    timestamp: new Date().toISOString(),
    reason: params.reason,
  });

  return rule;
}

export function getRuleAuditTrail(): readonly RuleAuditEntry[] {
  return ruleAuditTrail;
}
