import { INITIAL_MOCK_REPORTS } from "@/lib/mock-data/synthetic-samples";
import type { MockReportItem, ModerationStatus } from "@/types/prototype";

export function getInitialMockReports(): MockReportItem[] {
  return INITIAL_MOCK_REPORTS.map((r) => ({ ...r }));
}

export function applyMockModerationAction(
  reports: MockReportItem[],
  id: string,
  nextStatus: ModerationStatus,
  note: string,
): MockReportItem[] {
  return reports.map((item) =>
    item.id === id
      ? {
          ...item,
          status: nextStatus,
          reviewNote: note,
        }
      : item,
  );
}
