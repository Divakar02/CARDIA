import { exportCarePlanToPDF } from "@/lib/pdf-export";

/* =========================
   Helpers
========================= */
const average = (arr: number[]) =>
  arr.length ? Math.round(arr.reduce((a, b) => a + b, 0) / arr.length) : null;

const trendArrow = (cur: number | null, prev: number | null) => {
  if (cur === null || prev === null) return "→";
  if (cur > prev) return "↑";
  if (cur < prev) return "↓";
  return "→";
};

/* =========================
   Adapter → PDF
========================= */
export function exportHistoryPDF(history: Record<string, any>) {
  const dates = Object.keys(history).sort((a, b) => (a < b ? 1 : -1));

  const carePlans = dates.map((date, index) => {
    const plan = history[date];
    const prevPlan = history[dates[index + 1]];

    const logs = plan.logs ?? [];
    const prevLogs = prevPlan?.logs ?? [];

    const hr = logs.map((l: any) => l.heart_rate).filter(Boolean);
    const bp = logs.map((l: any) => l.blood_pressure).filter(Boolean);
    const gl = logs.map((l: any) => l.glucose).filter(Boolean);

    const pHr = prevLogs.map((l: any) => l.heart_rate).filter(Boolean);
    const pBp = prevLogs.map((l: any) => l.blood_pressure).filter(Boolean);
    const pGl = prevLogs.map((l: any) => l.glucose).filter(Boolean);

    const avgHR = average(hr);
    const avgBP = average(bp);
    const avgGL = average(gl);

    /* =========================
       Stat rows (clean + readable)
    ========================= */
    const statRows = [
      avgHR && {
        type: "Stat",
        text: "Average Heart Rate",
        reasoning: `${avgHR} bpm ${trendArrow(avgHR, average(pHr))}`,
      },
      avgBP && {
        type: "Stat",
        text: "Average Blood Pressure",
        reasoning: `${avgBP} mmHg ${trendArrow(avgBP, average(pBp))}`,
      },
      avgGL && {
        type: "Stat",
        text: "Average Glucose Level",
        reasoning: `${avgGL} mg/dL ${trendArrow(avgGL, average(pGl))}`,
      },
    ].filter(Boolean) as any[];

    /* =========================
       Task rows
    ========================= */
    const taskRows = (plan.care_plan?.daily_tasks ?? []).map((task: string) => ({
      type: "Maintained",
      text: task,
      reasoning:
        avgBP && avgBP > 140
          ? "Address elevated blood pressure trend"
          : avgGL && avgGL > 150
          ? "Maintain glucose stability"
          : "Vitals within acceptable range",
    }));

    return {
      id: index + 1,
      week: `Week of ${date}`,
      status: index === 0 ? "active" : "completed",
      riskLevel: plan.risk_level,

      // ✅ Keep summary SHORT
      summary:
        plan.risk_level === "LOW"
          ? "Available vitals are within acceptable ranges."
          : plan.risk_level === "MEDIUM"
          ? "Vitals show moderate elevation and require monitoring."
          : "Persistent abnormal vitals detected requiring close observation.",

      // ✅ Clean table rows
      changes: [...statRows, ...taskRows],

      guidelines: [
        {
          name: "AHA / ADA",
          note: "Guideline-based synthetic recommendation",
        },
      ],
    };
  });

  exportCarePlanToPDF(carePlans);
}
