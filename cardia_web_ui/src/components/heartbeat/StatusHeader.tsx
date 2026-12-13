// components/heartbeat/StatusHeader.tsx
import { Badge } from "@/components/ui/badge";
import { Radio, Bell, Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface StatusHeaderProps {
  sensorConnected: boolean;
  simulatedMode: boolean;
  alertState: "normal" | "warning" | "critical";
  timeAboveThreshold: number;
  currentBpm: number;
}

export default function StatusHeader({
  sensorConnected,
  simulatedMode,
  alertState,
  timeAboveThreshold,
  currentBpm,
}: StatusHeaderProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <div className="bg-gradient-to-br from-primary/10 to-primary/5 backdrop-blur-sm border rounded-xl p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Current BPM</p>
            <p className="text-3xl font-bold">{currentBpm}</p>
          </div>
          <div className={cn(
            "p-3 rounded-lg",
            alertState === "critical" 
              ? "bg-destructive/20"
              : alertState === "warning"
              ? "bg-warning/20"
              : "bg-primary/20"
          )}>
            <Bell className={cn(
              "w-5 h-5",
              alertState === "critical" 
                ? "text-destructive"
                : alertState === "warning"
                ? "text-warning"
                : "text-primary"
            )} />
          </div>
        </div>
      </div>

      <div className={cn(
        "backdrop-blur-sm border rounded-xl p-4",
        sensorConnected 
          ? "bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20"
          : "bg-gradient-to-br from-amber-500/10 to-amber-500/5 border-amber-500/20"
      )}>
        <div className="flex items-center gap-3">
          <div className={cn(
            "p-2 rounded-lg",
            sensorConnected ? "bg-green-500/20" : "bg-amber-500/20"
          )}>
            <Radio className={cn(
              "w-4 h-4",
              sensorConnected ? "text-green-500" : "text-amber-500"
            )} />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Connection</p>
            <p className="font-semibold">
              {sensorConnected ? "Live Sensor" : "Simulated Mode"}
            </p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-br from-secondary/10 to-secondary/5 backdrop-blur-sm border rounded-xl p-4">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-blue-500/20">
            <Clock className="w-4 h-4 text-blue-500" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Time Elevated</p>
            <p className={cn(
              "font-semibold",
              timeAboveThreshold > 60 && "text-destructive animate-pulse"
            )}>
              {timeAboveThreshold}s
            </p>
          </div>
        </div>
      </div>

      <div className={cn(
        "backdrop-blur-sm border rounded-xl p-4",
        alertState === "critical"
          ? "bg-gradient-to-br from-destructive/10 to-destructive/5 border-destructive/20"
          : alertState === "warning"
          ? "bg-gradient-to-br from-warning/10 to-warning/5 border-warning/20"
          : "bg-gradient-to-br from-green-500/10 to-green-500/5 border-green-500/20"
      )}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-muted-foreground">Status</p>
            <p className="font-semibold capitalize">{alertState}</p>
          </div>
          <Badge variant={
            alertState === "critical" ? "destructive" :
            alertState === "warning" ? "warning" : "default"
          }>
            {alertState === "critical" ? "Critical" :
             alertState === "warning" ? "Warning" : "Normal"}
          </Badge>
        </div>
      </div>
    </div>
  );
}