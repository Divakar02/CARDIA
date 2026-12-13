import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar as CalendarIcon, GitCompare } from "lucide-react";
import { API_BASE_URL } from "@/config/api";

/* =========================
   Types
========================= */
type CarePlan = {
  risk_level: "LOW" | "MEDIUM" | "HIGH";
  summary: string;
  explanation: string;
};

/* =========================
   API
========================= */
async function compareDates(d1: string, d2: string) {
  const res = await fetch(
    `${API_BASE_URL}/care-history/compare?date1=${d1}&date2=${d2}`
  );
  return res.json();
}

/* =========================
   Component
========================= */
export default function CarePlanComparison() {
  const [date1, setDate1] = useState<Date | undefined>();
  const [date2, setDate2] = useState<Date | undefined>();
  const [comparison, setComparison] = useState<Record<string, CarePlan> | null>(
    null
  );

  const handleCompare = async () => {
    if (!date1 || !date2) return;

    const d1 = date1.toISOString().slice(0, 10);
    const d2 = date2.toISOString().slice(0, 10);

    const data = await compareDates(d1, d2);
    setComparison(data);
  };

  return (
    <AppLayout>
      <div className="space-y-6 max-w-5xl mx-auto animate-fade-in">
        <h1 className="text-3xl font-bold flex items-center gap-2">
          <GitCompare className="w-6 h-6 text-primary" />
          Care Plan Comparison
        </h1>

        {/* Calendars */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5" />
              Select Two Dates
            </CardTitle>
          </CardHeader>
          <CardContent className="flex gap-8 justify-center">
            <Calendar
              mode="single"
              selected={date1}
              onSelect={setDate1}
              fromYear={2026}
              toYear={2026}
            />
            <Calendar
              mode="single"
              selected={date2}
              onSelect={setDate2}
              fromYear={2026}
              toYear={2026}
            />
          </CardContent>
        </Card>

        <Button onClick={handleCompare} disabled={!date1 || !date2}>
          Compare Care Plans
        </Button>

        {/* Comparison */}
        {comparison && (
          <div className="grid grid-cols-2 gap-6">
            {Object.entries(comparison).map(([date, plan]) => (
              <Card key={date}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {date}
                    <Badge variant="outline">
                      {plan?.risk_level ?? "N/A"}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="font-medium">
                    {plan?.summary ?? "No data"}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    {plan?.explanation ?? ""}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
