// components/heartbeat/VitalSignsGrid.tsx
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Heart, Activity, Thermometer, Battery, Zap } from "lucide-react";
import { cn } from "@/lib/utils";

interface VitalSignsGridProps {
  vitals: any;
  isLoading: boolean;
}

export default function VitalSignsGrid({ vitals, isLoading }: VitalSignsGridProps) {
  const vitalCards = [
    {
      title: "Heart Rate",
      value: vitals.bpm,
      unit: "BPM",
      icon: Heart,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      status: vitals.bpm < 60 ? "low" : vitals.bpm > 100 ? "high" : "normal",
    },
    {
      title: "Oxygen",
      value: vitals.spo2,
      unit: "%",
      icon: Activity,
      color: "text-emerald-600",
      bgColor: "bg-emerald-600/10",
      status: vitals.spo2 < 95 ? "low" : "normal",
    },
    {
      title: "Stress Index",
      value: vitals.stress_index,
      unit: "%",
      icon: Zap,
      color: "text-amber-600",
      bgColor: "bg-amber-600/10",
      status: vitals.stress_index > 50 ? "high" : "normal",
    },
    {
      title: "Respiration",
      value: vitals.respiration,
      unit: "/min",
      icon: Thermometer,
      color: "text-blue-600",
      bgColor: "bg-blue-600/10",
      status: "normal",
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4">
        {[...Array(4)].map((_, i) => (
          <Skeleton key={i} className="h-32 rounded-xl" />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4">
      {vitalCards.map((card, index) => (
        <Card 
          key={index}
          className={cn(
            "border-0 shadow-lg backdrop-blur-sm transition-all duration-300 hover:scale-105 hover:shadow-xl",
            card.bgColor
          )}
        >
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {card.title}
              </CardTitle>
              <div className={cn("p-2 rounded-lg", card.bgColor)}>
                <card.icon className={cn("w-4 h-4", card.color)} />
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-1">
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold">{card.value}</span>
                <span className="text-sm text-muted-foreground">{card.unit}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-full bg-secondary rounded-full h-2">
                  <div 
                    className={cn("h-2 rounded-full transition-all duration-500", {
                      "bg-destructive": card.status === "high",
                      "bg-emerald-600": card.status === "normal",
                      "bg-amber-600": card.status === "low",
                    })}
                    style={{ width: `${Math.min(card.value, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}