import { PDFCarePlan } from "@/types/pdf";

export function adaptHistoryToPDF(
  history: Record<string, any>
): PDFCarePlan[] {
  return Object.entries(history).map(([date, plan], index) => ({
    id: index + 1,
    week: `Week of ${date}`,
    status: index === 0 ? "active" : "completed",
    riskLevel: plan.risk_level,
    summary: plan.summary,
    explanation: plan.explanation,
    dailyTasks: plan.care_plan?.daily_tasks ?? [],
  }));
}
