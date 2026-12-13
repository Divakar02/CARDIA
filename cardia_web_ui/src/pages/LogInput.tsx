import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Calendar } from "@/components/ui/calendar";
import {
  AlertTriangle,
  CheckCircle2,
  Activity,
  TrendingUp,
  Loader2,
  Calendar as CalendarIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { API_BASE_URL } from "@/config/api";

/* =========================
   Backend helpers
========================= */

async function resetLogs() {
  await fetch(API_BASE_URL + "/simulate/reset", { method: "POST" });
}

async function simulateRisk(level: "LOW" | "MEDIUM" | "HIGH") {
  await fetch(API_BASE_URL + "/simulate/log", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ scenario: level }),
  });
}

async function runAgenticFlow(simulatedDate: string | null) {
  await fetch(API_BASE_URL + "/run-agentic-flow", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      simulated_date: simulatedDate,
    }),
  });
}

/* =========================
   Risk profile metadata
========================= */

const RISK_META = {
  LOW: {
    label: "LOW Risk",
    description:
      "Vitals are within recommended ranges. No immediate concern, continue healthy routine.",
    metrics: [
      "Heart Rate: 65–90 bpm",
      "Blood Pressure: <130/85 mmHg",
      "Glucose: 90–120 mg/dL",
    ],
  },
  MEDIUM: {
    label: "MEDIUM Risk",
    description:
      "Some vitals exceed ideal range. Lifestyle adjustments recommended.",
    metrics: [
      "Heart Rate: 95–110 bpm",
      "Blood Pressure: 140–155 mmHg",
      "Glucose: 150–180 mg/dL",
    ],
  },
  HIGH: {
    label: "HIGH Risk",
    description:
      "Consistent abnormal vitals detected. Close monitoring advised.",
    metrics: [
      "Heart Rate: 112–130 bpm",
      "Blood Pressure: 160–180 mmHg",
      "Glucose: 185–240 mg/dL",
    ],
  },
};

/* =========================
   Component
========================= */

export default function LogInput() {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [selectedRisk, setSelectedRisk] =
    useState<"LOW" | "MEDIUM" | "HIGH" | null>(null);
  const [trendCount, setTrendCount] = useState(0);

  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);

  /* =========================
     Handlers
  ========================= */

  const handleReset = async () => {
    try {
      setLoading(true);
      setTrendCount(0);
      setSelectedRisk(null);
      setSelectedDate(undefined);

      await resetLogs();

      toast({
        title: "New monitoring session started",
        description: "Historical logs cleared successfully.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSimulation = async (risk: "LOW" | "MEDIUM" | "HIGH") => {
    if (!selectedDate) {
      toast({
        title: "Select a date first",
        description: "Please select a simulation date from the calendar.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);
      setSelectedRisk(risk);

      await simulateRisk(risk);
      setTrendCount((c) => c + 1);

      toast({
        title: "Synthetic data added",
        description: `${risk} risk log added for ${selectedDate.toDateString()}.`,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRunAnalysis = async () => {
    if (!selectedDate) {
      toast({
        title: "Date required",
        description: "Please select a date before running analysis.",
        variant: "destructive",
      });
      return;
    }

    try {
      setLoading(true);

      await runAgenticFlow(selectedDate.toISOString().slice(0, 10));

      toast({
        title: "Analysis complete",
        description: "Redirecting to dashboard...",
      });

      setTimeout(() => navigate("/dashboard"), 1200);
    } finally {
      setLoading(false);
    }
  };

  /* =========================
     JSX
  ========================= */

  return (
    <AppLayout>
      <div className="space-y-6 max-w-3xl mx-auto animate-fade-in">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Simulation Control</h1>
          <p className="text-muted-foreground">
            Simulate patient health trends using a calendar-based timeline
          </p>
        </div>

        {/* Reset */}
        <Button variant="outline" onClick={handleReset} disabled={loading}>
          Start New Monitoring Session (Demo)
        </Button>

        {/* Calendar Selector */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="w-5 h-5 text-primary" />
              Select Simulation Date (2026)
            </CardTitle>
          </CardHeader>
          <CardContent className="flex justify-center">
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              fromYear={2026}
              toYear={2026}
              initialFocus
            />
          </CardContent>
        </Card>

        {/* Trend Meter */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Trend Strength
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Progress value={Math.min(trendCount * 20, 100)} />
            <p className="text-sm text-muted-foreground">
              {trendCount === 0
                ? "No data yet"
                : `${trendCount} simulated day(s) of data collected`}
            </p>
          </CardContent>
        </Card>

        {/* Risk Simulation */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Simulate Health Data
            </CardTitle>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-3">
            {(["LOW", "MEDIUM", "HIGH"] as const).map((risk) => (
              <Button
                key={risk}
                variant={selectedRisk === risk ? "default" : "outline"}
                onClick={() => handleSimulation(risk)}
                disabled={loading}
                className="gap-2"
              >
                {risk === "LOW" && (
                  <CheckCircle2 className="w-4 h-4 text-success" />
                )}
                {risk !== "LOW" && (
                  <AlertTriangle className="w-4 h-4 text-warning" />
                )}
                {risk} Risk
              </Button>
            ))}
          </CardContent>
        </Card>

        {/* Risk Explanation */}
        {selectedRisk && (
          <Card>
            <CardHeader>
              <CardTitle>{RISK_META[selectedRisk].label}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <p className="text-sm">{RISK_META[selectedRisk].description}</p>
              <ul className="list-disc ml-5 text-sm text-muted-foreground">
                {RISK_META[selectedRisk].metrics.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}

        {/* Run Analysis */}
        <Button
          size="lg"
          className="w-full"
          onClick={handleRunAnalysis}
          disabled={loading || trendCount === 0}
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 animate-spin" />
              Processing...
            </>
          ) : (
            "Run Analysis & View Dashboard"
          )}
        </Button>

        {/* Footer */}
        <p className="text-xs text-center text-muted-foreground">
          🔒 All simulations use synthetic data only. Dates are simulated for
          demonstration purposes.
        </p>
      </div>
    </AppLayout>
  );
}
