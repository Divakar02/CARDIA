import { useEffect, useState, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Activity, Wifi, RefreshCcw, AlertTriangle, Clock } from "lucide-react";

/* =========================
   Types
========================= */
type SeizureStatus = {
  device_id: string;
  event: "normal_activity" | "seizure_detected" | "seizure_detected_suppressed";
  vibration_hits: number;
  severity: "low" | "high";
  action_required: boolean;
  timestamp_sec: number;
};

type HistoryEntry = SeizureStatus & {
  client_time: string;
};

/* =========================
   Config
========================= */
const ESP32_API_URL = "http://cardia.local/seizure_api/status";

/* =========================
   Component
========================= */
export default function SeizureDetector() {
  const [current, setCurrent] = useState<SeizureStatus | null>(null);
  const [history, setHistory] = useState<Record<string, HistoryEntry[]>>({});
  const [error, setError] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<number | null>(null);

  // Prevent duplicate inserts
  const lastTimestampRef = useRef<number | null>(null);

  const fetchStatus = async () => {
    const tick = Math.floor(Date.now() / 5000);
    const demo: SeizureStatus = { device_id: "CARDIA-DEMO-01", event: tick % 19 === 0 ? "seizure_detected_suppressed" : "normal_activity", vibration_hits: 2 + (tick % 5), severity: tick % 19 === 0 ? "high" : "low", action_required: false, timestamp_sec: tick };
    setCurrent(demo); setLastUpdated(Date.now()); setError(false);
    if (lastTimestampRef.current !== demo.timestamp_sec) {
      lastTimestampRef.current = demo.timestamp_sec;
      const dateKey = new Date().toISOString().slice(0, 10);
      setHistory(prev => ({ ...prev, [dateKey]: [{ ...demo, client_time: new Date().toLocaleTimeString() }, ...(prev[dateKey] || [])].slice(0, 30) }));
    }
    return;
    try {
      const res = await fetch(ESP32_API_URL);
      const data: SeizureStatus = await res.json();

      setCurrent(data);
      setLastUpdated(Date.now());
      setError(false);

      // ----- History collection -----
      if (lastTimestampRef.current !== data.timestamp_sec) {
        lastTimestampRef.current = data.timestamp_sec;

        const dateKey = new Date().toISOString().slice(0, 10);

        const entry: HistoryEntry = {
          ...data,
          client_time: new Date().toLocaleTimeString(),
        };

        setHistory((prev) => ({
          ...prev,
          [dateKey]: [entry, ...(prev[dateKey] || [])],
        }));
      }
    } catch {
      setError(true);
    }
  };

  useEffect(() => {
    fetchStatus();
    const interval = setInterval(fetchStatus, 2000);
    return () => clearInterval(interval);
  }, []);

  const todayKey = new Date().toISOString().slice(0, 10);
  const todayHistory = history[todayKey] || [];

  const getStatusBadge = () => {
    if (!current) return null;

    if (current.event === "seizure_detected") {
      return <Badge variant="destructive">Seizure Detected</Badge>;
    }

    if (current.event === "seizure_detected_suppressed") {
      return <Badge variant="outline">Demo event pattern</Badge>;
    }

    return <Badge className="bg-green-600 text-white">Normal</Badge>;
  };

  return (
    <AppLayout>
      <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950/30 dark:text-amber-200">
          <strong>Prototype simulation:</strong> all vibration readings and event patterns on this page are generated locally. No ESP32 device is connected, and this page must not be used to detect, diagnose or respond to seizures.
        </div>

        {/* Header */}
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold">Live Seizure Monitor</h1>
            <p className="text-sm text-muted-foreground">
              Interactive synthetic vibration stream · local demo history
            </p>
          </div>

          <Button variant="outline" onClick={fetchStatus}>
            <RefreshCcw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>

        {/* Connection */}
        <Card>
          <CardContent className="flex justify-between py-4">
            <div className="flex items-center gap-2">
              <Wifi className="w-5 h-5 text-primary" />
              Demo Signal Source
            </div>
            <Badge className={error ? "bg-red-600" : "bg-blue-600"}>
              {error ? "Unavailable" : "Simulation active"}
            </Badge>
          </CardContent>
        </Card>

        {/* Live Status */}
        {current && (
          <Card className="border-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-3">
                <Activity className="w-6 h-6 text-primary" />
                Current Status
                {getStatusBadge()}
              </CardTitle>
            </CardHeader>

            <CardContent className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Vibration Hits</p>
                <p className="font-semibold">
                  {current.vibration_hits} / 6s
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Severity</p>
                <p className="font-semibold uppercase">{current.severity}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Action Required</p>
                <p className="font-semibold">
                  {current.action_required ? "YES" : "NO"}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">Last Update</p>
                <p className="font-semibold">
                  {lastUpdated
                    ? `${Math.floor((Date.now() - lastUpdated) / 1000)}s ago`
                    : "--"}
                </p>
              </div>
            </CardContent>

            {current.event === "seizure_detected_suppressed" && (
              <div className="mx-6 mb-6 p-3 bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200 rounded-lg flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                Synthetic event pattern only — no seizure has been detected. This demo cannot assess a person.
              </div>
            )}
          </Card>
        )}

        {/* History Timeline */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-primary" />
              Today’s Activity Timeline
            </CardTitle>
          </CardHeader>

          <CardContent className="space-y-3 max-h-80 overflow-y-auto">
            {todayHistory.length === 0 && (
              <p className="text-sm text-muted-foreground text-center">
                No data collected yet
              </p>
            )}

            {todayHistory.map((h, i) => (
              <div
                key={i}
                className="flex justify-between items-center border rounded-lg px-3 py-2"
              >
                <div>
                  <p className="font-medium">{h.client_time}</p>
                  <p className="text-xs text-muted-foreground">
                    {h.event === "seizure_detected_suppressed" ? "Demo event pattern" : "Synthetic normal activity"}
                  </p>
                </div>

                <Badge
                  className={
                    h.severity === "high"
                      ? "bg-red-600"
                      : "bg-green-600"
                  }
                >
                  {h.vibration_hits} hits
                </Badge>
              </div>
            ))}
          </CardContent>
        </Card>

      </div>
    </AppLayout>
  );
}
