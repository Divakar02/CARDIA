export type PDFCarePlan = {
  id: number;
  week: string;
  status: "active" | "completed";
  riskLevel: "LOW" | "MEDIUM" | "HIGH";
  summary: string;
  explanation: string;
  dailyTasks: string[];
};
