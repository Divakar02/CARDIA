// components/heartbeat/AlertPanel.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Phone, MessageSquare, Bell } from "lucide-react";
import { cn } from "@/lib/utils";

interface AlertPanelProps {
  alertState: "normal" | "warning" | "critical";
  timeAboveThreshold: number;
  vitals: any;
}

export default function AlertPanel({ alertState, timeAboveThreshold, vitals }: AlertPanelProps) {
  const isCritical = alertState === "critical";
  const isWarning = alertState === "warning";

  if (!isCritical && !isWarning) return null;

  return (
    <Card className={cn(
      "border-0 shadow-2xl backdrop-blur-sm overflow-hidden animate-in slide-in-from-bottom-4",
      isCritical 
        ? "bg-gradient-to-br from-destructive/20 to-destructive/5 border-destructive/20"
        : "bg-gradient-to-br from-warning/20 to-warning/5 border-warning/20"
    )}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className={cn(
            "w-5 h-5 animate-pulse",
            isCritical ? "text-destructive" : "text-warning"
          )} />
          {isCritical ? "Critical Alert" : "Warning Alert"}
          <span className="ml-auto text-sm font-normal text-muted-foreground">
            Elevated for {timeAboveThreshold}s
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Current BPM</p>
              <p className="text-2xl font-bold">{vitals.bpm}</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">SpO₂</p>
              <p className="text-2xl font-bold">{vitals.spo2}%</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Respiration</p>
              <p className="text-2xl font-bold">{vitals.respiration}/min</p>
            </div>
            <div className="space-y-1">
              <p className="text-sm text-muted-foreground">Stress</p>
              <p className="text-2xl font-bold">{vitals.stress_index}%</p>
            </div>
          </div>
          
          {isCritical && (
            <div className="flex flex-wrap gap-3 pt-4 border-t">
              <Button variant="destructive" className="gap-2">
                <Phone className="w-4 h-4" />
                Emergency Call
              </Button>
              <Button variant="outline" className="gap-2">
                <MessageSquare className="w-4 h-4" />
                Notify Contacts
              </Button>
              <Button variant="ghost" className="gap-2">
                <Bell className="w-4 h-4" />
                Snooze Alerts
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}