import "server-only";

export type OperationalVerdict =
  "likely_scam" | "suspicious" | "no_red_flags_found" | "cant_tell";

interface OpsCounters {
  totalRequests: number;
  failedRequests: number;
  analysisCompleted: number;
  analysisFailed: number;
  mlFallbacks: number;
  verdicts: Record<OperationalVerdict, number>;
  latenciesMs: number[];
}

const MAX_LATENCY_SAMPLES = 500;

const counters: OpsCounters = {
  totalRequests: 0,
  failedRequests: 0,
  analysisCompleted: 0,
  analysisFailed: 0,
  mlFallbacks: 0,
  verdicts: {
    likely_scam: 0,
    suspicious: 0,
    no_red_flags_found: 0,
    cant_tell: 0,
  },
  latenciesMs: [],
};

export function recordOperationalEvent(params: {
  ok: boolean;
  latencyMs: number;
  verdict?: OperationalVerdict;
  mlFallback?: boolean;
}) {
  counters.totalRequests++;
  if (!params.ok) {
    counters.failedRequests++;
    counters.analysisFailed++;
  } else if (params.verdict) {
    counters.analysisCompleted++;
    counters.verdicts[params.verdict]++;
  }
  if (params.mlFallback) {
    counters.mlFallbacks++;
  }
  counters.latenciesMs.push(Math.max(0, Math.round(params.latencyMs)));
  if (counters.latenciesMs.length > MAX_LATENCY_SAMPLES) {
    counters.latenciesMs.shift();
  }
}

export function getOperationalSloSnapshot() {
  const sorted = [...counters.latenciesMs].sort((a, b) => a - b);
  const p95Index =
    sorted.length > 0
      ? Math.min(sorted.length - 1, Math.floor(sorted.length * 0.95))
      : 0;
  const p95LatencyMs = sorted[p95Index] ?? 0;

  const availabilityRatio =
    counters.totalRequests > 0
      ? (counters.totalRequests - counters.failedRequests) /
        counters.totalRequests
      : 1;

  const cantTellRatio =
    counters.analysisCompleted > 0
      ? counters.verdicts.cant_tell / counters.analysisCompleted
      : 0;

  return {
    totalRequests: counters.totalRequests,
    failedRequests: counters.failedRequests,
    analysisCompleted: counters.analysisCompleted,
    analysisFailed: counters.analysisFailed,
    mlFallbacks: counters.mlFallbacks,
    availabilityRatio,
    errorBudgetBreached:
      availabilityRatio < 0.995 && counters.totalRequests >= 20,
    cantTellSurgeAlert:
      cantTellRatio > 0.25 && counters.analysisCompleted >= 10,
    p95LatencyMs,
    verdicts: { ...counters.verdicts },
  };
}

export function resetOperationalTelemetryForTests() {
  counters.totalRequests = 0;
  counters.failedRequests = 0;
  counters.analysisCompleted = 0;
  counters.analysisFailed = 0;
  counters.mlFallbacks = 0;
  counters.verdicts = {
    likely_scam: 0,
    suspicious: 0,
    no_red_flags_found: 0,
    cant_tell: 0,
  };
  counters.latenciesMs = [];
}
