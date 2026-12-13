import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, FileDown } from "lucide-react";
import { exportCarePlanToPDF } from "@/lib/pdf-export";
import { exportHistoryPDF } from "@/lib/adapters/exportHistoryPDF";
import { API_BASE_URL } from "@/config/api";

/* =========================
   Types
========================= */
type CarePlan = {
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  summary: string;
  explanation: string;
  created_at: string;
  care_plan: {
    daily_tasks: string[];
    thresholds: Record<string, string>;
    review_date: string;
  };
};

/* =========================
   API
========================= */
async function fetchHistory(): Promise<Record<string, CarePlan>> {
  const res = await fetch(API_BASE_URL + "/care-history");
  return res.json();
}

/* =========================
   Component
========================= */
export default function History() {
  const [history, setHistory] = useState<Record<string, CarePlan>>({});
  const [selectedDate, setSelectedDate] = useState<Date | undefined>();

  useEffect(() => {
    fetchHistory().then(setHistory);
  }, []);

  const dateKey = selectedDate?.toISOString().slice(0, 10);
  const plan = dateKey ? history[dateKey] : null;

  return (
    <AppLayout>
      <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
        <div className="flex justify-between items-center">
          <h1 className="text-3xl font-bold">Care Plan History</h1>
          <Button
            onClick={() => exportHistoryPDF(history)}
          >
            <FileDown className="w-4 h-4 mr-2" />
            Export PDF
          </Button>
        </div>

        {/* Calendar */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-primary" />
              Select Date (2026)
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              fromYear={2026}
              toYear={2026}
            />
          </CardContent>
        </Card>

        {/* Selected Care Plan */}
        {plan && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                {dateKey}
                <Badge variant="outline">{plan.risk_level}</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="font-medium">{plan.summary}</p>
              <p className="text-sm text-muted-foreground">
                {plan.explanation}
              </p>

              <div>
                <h4 className="font-semibold mt-4">Daily Tasks</h4>
                <ul className="list-disc ml-5 text-sm">
                  {plan.care_plan.daily_tasks.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {!plan && (
          <p className="text-center text-muted-foreground text-sm">
            Select a date to view its care plan.
          </p>
        )}
      </div>
    </AppLayout>
    
  );
}
