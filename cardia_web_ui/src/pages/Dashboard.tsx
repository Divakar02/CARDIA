import { useEffect, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  ChevronDown,
  ChevronUp,
  Heart,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  FileText,
  Brain,
  BookOpen,
  Sparkles,
  Zap,
  Target,
  Award,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  ResponsiveContainer,
  Tooltip,
} from "recharts";
import { API_BASE_URL } from "@/config/api";

/* =========================
   Backend API Types
========================= */
type AgenticResponse = {
  risk: {
    risk_level: "LOW" | "MEDIUM" | "HIGH";
    reason: string;
  };
  care_plan: {
    daily_tasks: string[];
    thresholds: {
      heart_rate: string;
    };
    review_date: string;
  };
  explanation: string;
};

/* =========================
   FAST dashboard fetch (cached)
========================= */
async function fetchDashboard(): Promise<AgenticResponse> {
  const res = await fetch(API_BASE_URL + "/dashboard");

  if (!res.ok) {
    throw new Error("Failed to load dashboard");
  }

  return res.json();
}

/* =========================
   Static UI Data (UNCHANGED)
========================= */
const lastUpdated = "Recently";

const thresholds = [
  { name: "Blood Pressure", value: 138, max: 140, unit: "mmHg", status: "warning" },
  { name: "Fasting Glucose", value: 110, max: 126, unit: "mg/dL", status: "safe" },
  { name: "Heart Rate", value: 78, max: 100, unit: "bpm", status: "safe" },
];

const trendData = {
  heartRate: [
    { day: "Mon", value: 72 },
    { day: "Tue", value: 75 },
    { day: "Wed", value: 71 },
    { day: "Thu", value: 78 },
    { day: "Fri", value: 74 },
    { day: "Sat", value: 76 },
    { day: "Sun", value: 78 },
  ],
  glucose: [
    { day: "Mon", value: 105 },
    { day: "Tue", value: 112 },
    { day: "Wed", value: 108 },
    { day: "Thu", value: 115 },
    { day: "Fri", value: 110 },
    { day: "Sat", value: 107 },
    { day: "Sun", value: 110 },
  ],
  bp: [
    { day: "Mon", value: 132 },
    { day: "Tue", value: 135 },
    { day: "Wed", value: 130 },
    { day: "Thu", value: 138 },
    { day: "Fri", value: 136 },
    { day: "Sat", value: 134 },
    { day: "Sun", value: 138 },
  ],
};

const reasoningSteps = [
  {
    icon: FileText,
    title: "Logs Received",
    short: "Device data processed",
    detail:
      "Received BP readings (avg 135/85), glucose logs (fasting 110mg/dL), and activity data (4,500 steps/day average).",
  },
  {
    icon: Brain,
    title: "Trend Detected",
    short: "Upward BP trend identified",
    detail:
      "Blood pressure shows a 5% increase over the past week. Fasting glucose remains stable within pre-diabetic range.",
  },
  {
    icon: BookOpen,
    title: "Guideline Referenced",
    short: "AHA Stage 1 Hypertension",
    detail:
      "According to AHA 2017 guidelines, BP ≥130/80 indicates Stage 1 Hypertension. Lifestyle modifications recommended.",
  },
  {
    icon: Sparkles,
    title: "Plan Updated",
    short: "Care tasks adjusted",
    detail:
      "Added salt reduction recommendation, increased activity goal to 6,000 steps, and scheduled BP monitoring 2x daily.",
  },
];

/* =========================
   Component
========================= */
export default function Dashboard() {
  const [agenticData, setAgenticData] = useState<AgenticResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<any[]>([]);
  const [reasoningExpanded, setReasoningExpanded] = useState(false);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  /* FAST dashboard load */
  useEffect(() => {
    fetchDashboard()
      .then(setAgenticData)
      .finally(() => setLoading(false));
  }, []);

  /* Map backend tasks */
  useEffect(() => {
    if (agenticData) {
      setTasks(
        agenticData.care_plan.daily_tasks.map((t, i) => ({
          id: i,
          text: t,
          completed: false,
          icon: CheckCircle2,
        }))
      );
    }
  }, [agenticData]);

  if (loading) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center space-y-4">
            <div className="relative w-20 h-20 mx-auto">
              <div className="absolute inset-0 rounded-full border-4 border-primary/20" />
              <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-spin" />
              <Heart className="absolute inset-0 m-auto w-8 h-8 text-primary animate-pulse" />
            </div>
            <p className="text-lg font-medium text-muted-foreground">Loading your health dashboard...</p>
          </div>
        </div>
      </AppLayout>
    );
  }

  const completedTasks = tasks.filter((t) => t.completed).length;
  const adherenceScore = tasks.length
    ? Math.round((completedTasks / tasks.length) * 100)
    : 0;

  const toggleTask = (id: number) => {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const getRiskStyles = (risk: string) => {
    switch (risk) {
      case "LOW":
        return "bg-gradient-to-r from-emerald-500/10 to-green-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30";
      case "MEDIUM":
        return "bg-gradient-to-r from-orange-500/10 to-yellow-500/10 text-orange-600 dark:text-orange-400 border-orange-500/30";
      case "HIGH":
        return "bg-gradient-to-r from-red-500/10 to-rose-500/10 text-red-600 dark:text-red-400 border-red-500/30";
      default:
        return "";
    }
  };

  const handleNewSession = async () => {
    try {
      setLoading(true);

      await fetch(API_BASE_URL + "/simulate/reset", {
        method: "POST",
      });

      await fetch(API_BASE_URL + "/simulate/log", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ scenario: "LOW" }),
      });
//API_BASE_URL+/
      await fetch(API_BASE_URL + "/run-agentic-flow", {
        method: "POST",
      });

      const refreshed = await fetch(API_BASE_URL + "/dashboard");
      setAgenticData(await refreshed.json());
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppLayout>
      <div className="space-y-6 animate-fadeIn">
        {/* Enhanced Header with Gradient */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10 border border-primary/20 p-6 backdrop-blur-sm">
          <div className="absolute inset-0 bg-grid-pattern opacity-5" />
          <div className="relative flex items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-purple-600 shadow-lg shadow-primary/25">
                  <Activity className="h-6 w-6 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-foreground to-foreground/70 bg-clip-text text-transparent">
                    Health Dashboard
                  </h1>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                    <Zap className="w-3.5 h-3.5 text-primary" />
                    AI-powered personalized chronic disease care
                  </p>
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              className="gap-2 border-primary/30 hover:bg-primary/10 hover:border-primary/50 transition-all duration-300 hover:scale-105 hover:shadow-md group"
              onClick={handleNewSession}
            >
              <Clock className="w-4 h-4 group-hover:rotate-12 transition-transform duration-300" />
              New Session (Demo)
            </Button>
          </div>
        </div>

        {/* Top Row - Enhanced Cards */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {/* Risk Status Card with Animation */}
          <Card className="relative overflow-hidden shadow-lg hover:shadow-xl transition-all duration-500 border-border/50 hover:border-primary/30 group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="pb-3 relative">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-orange-500/10 to-red-500/10">
                  <AlertTriangle className="w-4 h-4 text-orange-600" />
                </div>
                Risk Status
              </CardTitle>
            </CardHeader>
            <CardContent className="relative">
              <div
                className={cn(
                  "inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-lg font-bold border-2 shadow-md transition-all duration-300 hover:scale-105",
                  getRiskStyles(agenticData?.risk.risk_level ?? "LOW")
                )}
              >
                <div className="w-2 h-2 rounded-full bg-current animate-pulse" />
                {agenticData?.risk.risk_level ?? "—"}
              </div>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                {agenticData?.risk.reason}
              </p>
              <div className="mt-4 pt-3 border-t border-border/50">
                <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" />
                  Updated {lastUpdated}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Care Adherence Score - Enhanced */}
          <Card className="relative overflow-hidden shadow-lg hover:shadow-xl transition-all duration-500 border-border/50 hover:border-primary/30 group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
            <CardHeader className="pb-3 relative">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-green-500/10 to-emerald-500/10">
                  <Target className="w-4 h-4 text-green-600" />
                </div>
                Care Adherence
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center gap-6 relative">
              <div className="relative w-28 h-28">
                {/* Background circle */}
                <svg className="w-28 h-28 -rotate-90">
                  <circle
                    cx="56"
                    cy="56"
                    r="48"
                    className="fill-none stroke-secondary"
                    strokeWidth="8"
                  />
                  <circle
                    cx="56"
                    cy="56"
                    r="48"
                    className="fill-none stroke-primary transition-all duration-1000"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={`${adherenceScore * 3.01} 301`}
                    style={{
                      filter: 'drop-shadow(0 0 6px hsl(var(--primary) / 0.5))'
                    }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-bold bg-gradient-to-br from-primary to-purple-600 bg-clip-text text-transparent">
                    {adherenceScore}%
                  </span>
                </div>
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-5 h-5 text-primary" />
                  <p className="text-sm font-semibold">{completedTasks} of {tasks.length} tasks</p>
                </div>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  Keep it up! Consistency improves outcomes.
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Motivational Message - Enhanced */}
          <Card className="relative overflow-hidden shadow-lg hover:shadow-xl transition-all duration-500 border-border/50 group">
            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10" />
            <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-primary/20 to-transparent rounded-full blur-3xl" />
            <CardContent className="pt-6 relative">
              <div className="flex items-start gap-4">
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 via-pink-500 to-purple-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/25 group-hover:scale-110 transition-transform duration-500">
                    <Heart className="w-7 h-7 text-white animate-pulse-soft" />
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-emerald-500 rounded-full border-2 border-card flex items-center justify-center">
                    <Sparkles className="w-3 h-3 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <p className="font-bold text-lg mb-1 flex items-center gap-2">
                    You're doing great! 
                    <span className="text-xl">💪</span>
                  </p>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Your glucose levels have been stable this week. Keep maintaining your healthy eating habits!
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Middle Row - Enhanced */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Today's Care Tasks - Enhanced */}
          <Card className="shadow-lg hover:shadow-xl transition-all duration-500 border-border/50">
            <CardHeader className="border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-primary/10 to-purple-500/10">
                  <CheckCircle2 className="w-5 h-5 text-primary" />
                </div>
                Today's Care Tasks
                <span className="ml-auto text-xs font-normal text-muted-foreground bg-secondary px-2 py-1 rounded-full">
                  {completedTasks}/{tasks.length} done
                </span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5 pt-4">
              {tasks.map((task, index) => (
                <div
                  key={task.id}
                  className={cn(
                    "flex items-center gap-3 p-3.5 rounded-xl transition-all duration-300 border",
                    task.completed 
                      ? "bg-gradient-to-r from-emerald-500/10 to-green-500/5 border-emerald-500/20 shadow-sm" 
                      : "bg-secondary/30 hover:bg-secondary/50 border-transparent hover:border-primary/20 hover:shadow-md"
                  )}
                  style={{
                    animationDelay: `${index * 50}ms`,
                  }}
                >
                  <Checkbox
                    checked={task.completed}
                    onCheckedChange={() => toggleTask(task.id)}
                    className="data-[state=checked]:bg-emerald-500 data-[state=checked]:border-emerald-500 transition-all duration-300"
                  />
                  <div className={cn(
                    "p-2 rounded-lg transition-all duration-300",
                    task.completed ? "bg-emerald-500/10" : "bg-secondary"
                  )}>
                    <task.icon className={cn(
                      "w-4 h-4 transition-colors duration-300", 
                      task.completed ? "text-emerald-600" : "text-muted-foreground"
                    )} />
                  </div>
                  <span className={cn(
                    "flex-1 text-sm transition-all duration-300", 
                    task.completed && "line-through text-muted-foreground"
                  )}>
                    {task.text}
                  </span>
                  {task.completed && (
                    <span className="text-xs font-medium text-emerald-600 bg-emerald-500/10 px-2 py-1 rounded-full">
                      ✓ Done
                    </span>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Threshold Summary - Enhanced */}
          <Card className="shadow-lg hover:shadow-xl transition-all duration-500 border-border/50">
            <CardHeader className="border-b border-border/50 bg-gradient-to-r from-primary/5 to-transparent">
              <CardTitle className="text-lg flex items-center gap-2">
                <div className="p-2 rounded-lg bg-gradient-to-br from-primary/10 to-purple-500/10">
                  <Activity className="w-5 h-5 text-primary" />
                </div>
                Threshold Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5 pt-4">
              {thresholds.map((threshold, index) => (
                <div 
                  key={threshold.name} 
                  className="space-y-2.5 p-3 rounded-xl bg-secondary/30 hover:bg-secondary/50 transition-all duration-300"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <div className="flex justify-between text-sm items-center">
                    <span className="font-semibold flex items-center gap-2">
                      <div className={cn(
                        "w-2 h-2 rounded-full",
                        threshold.status === "warning" ? "bg-orange-500 animate-pulse" : "bg-emerald-500"
                      )} />
                      {threshold.name}
                    </span>
                    <span className={cn(
                      "font-bold px-3 py-1 rounded-full text-xs",
                      threshold.status === "warning" 
                        ? "text-orange-600 bg-orange-500/10" 
                        : "text-emerald-600 bg-emerald-500/10"
                    )}>
                      {threshold.value} / {threshold.max} {threshold.unit}
                    </span>
                  </div>
                  <div className="relative h-3 rounded-full bg-secondary overflow-hidden shadow-inner">
                    <div
                      className={cn(
                        "absolute inset-y-0 left-0 rounded-full transition-all duration-1000 shadow-lg",
                        threshold.status === "warning" 
                          ? "bg-gradient-to-r from-orange-500 to-orange-400" 
                          : "bg-gradient-to-r from-emerald-500 to-green-400"
                      )}
                      style={{ 
                        width: `${(threshold.value / threshold.max) * 100}%`,
                      }}
                    />
                    {/* Danger zone indicator */}
                    <div className="absolute right-0 top-0 bottom-0 w-1/4 bg-red-500/10 rounded-r-full border-l-2 border-red-500/30" />
                  </div>
                </div>
              ))}
              <div className="pt-3 border-t border-border/50">
                <p className="text-xs text-muted-foreground flex items-center gap-2 bg-orange-500/5 p-3 rounded-lg border border-orange-500/20">
                  <AlertTriangle className="w-4 h-4 text-orange-600 flex-shrink-0" />
                  Contact your clinician if any value exceeds the threshold for 3+ consecutive days.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Trends - Enhanced */}
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { title: "Heart Rate", data: trendData.heartRate, color: "hsl(var(--chart-1))", trend: "stable", unit: "bpm", gradient: "from-blue-500/10 to-cyan-500/10", icon: Heart },
            { title: "Glucose", data: trendData.glucose, color: "hsl(var(--chart-2))", trend: "stable", unit: "mg/dL", gradient: "from-purple-500/10 to-pink-500/10", icon: Activity },
            { title: "Blood Pressure", data: trendData.bp, color: "hsl(var(--chart-4))", trend: "up", unit: "mmHg", gradient: "from-orange-500/10 to-red-500/10", icon: TrendingUp },
          ].map((chart) => (
            <Card key={chart.title} className="group relative overflow-hidden shadow-lg hover:shadow-xl transition-all duration-500 border-border/50 hover:border-primary/30">
              <div className={cn("absolute inset-0 bg-gradient-to-br opacity-50 group-hover:opacity-100 transition-opacity duration-500", chart.gradient)} />
              <CardHeader className="pb-2 relative">
                <CardTitle className="text-sm font-medium flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <chart.icon className="w-4 h-4 text-primary" />
                    {chart.title}
                  </span>
                  <span className="flex items-center gap-1.5 text-xs bg-secondary/80 px-2.5 py-1 rounded-full">
                    {chart.trend === "up" && <TrendingUp className="w-3.5 h-3.5 text-orange-600" />}
                    {chart.trend === "down" && <TrendingDown className="w-3.5 h-3.5 text-emerald-600" />}
                    {chart.trend === "stable" && <Minus className="w-3.5 h-3.5 text-muted-foreground" />}
                    <span className="font-bold">{chart.data[chart.data.length - 1].value}</span>
                    <span className="text-muted-foreground">{chart.unit}</span>
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="relative">
                <div className="h-28 rounded-lg overflow-hidden">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chart.data}>
                      <defs>
                        <linearGradient id={`gradient-${chart.title}`} x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor={chart.color} stopOpacity={0.3}/>
                          <stop offset="95%" stopColor={chart.color} stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <XAxis dataKey="day" hide />
                      <YAxis hide domain={['auto', 'auto']} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'hsl(var(--card))',
                          border: '1px solid hsl(var(--border))',
                          borderRadius: '12px',
                          boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke={chart.color}
                        strokeWidth={3}
                        dot={{ fill: chart.color, r: 4 }}
                        activeDot={{ r: 6, strokeWidth: 2, stroke: 'hsl(var(--background))' }}
                        animationDuration={1500}
                        fill={`url(#gradient-${chart.title})`}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Agentic Reasoning Panel - Enhanced */}
        <Card className="shadow-xl border-2 border-primary/30 bg-gradient-to-br from-card to-card/50 backdrop-blur-sm overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 via-purple-500/5 to-pink-500/5 pointer-events-none" />
          <CardHeader
            className="cursor-pointer relative group hover:bg-secondary/30 transition-all duration-300"
            onClick={() => setReasoningExpanded(!reasoningExpanded)}
          >
            <CardTitle className="text-lg flex items-center justify-between">
              <span className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-gradient-to-br from-primary to-purple-600 shadow-lg shadow-primary/25 group-hover:scale-110 transition-transform duration-300">
                  <Brain className="w-5 h-5 text-white" />
                </div>
                <div>
                  <span className="font-bold">Why This Plan?</span>
                  <span className="flex items-center gap-2 text-xs font-normal text-muted-foreground mt-0.5">
                    <Zap className="w-3 h-3 text-primary" />
                    Agentic AI Reasoning
                  </span>
                </div>
              </span>
              <Button 
                variant="ghost" 
                size="icon"
                className="hover:bg-primary/10 transition-all duration-300"
              >
                {reasoningExpanded ? (
                  <ChevronUp className="w-5 h-5 transition-transform duration-300" />
                ) : (
                  <ChevronDown className="w-5 h-5 transition-transform duration-300" />
                )}
              </Button>
            </CardTitle>
          </CardHeader>
          {reasoningExpanded && (
            <CardContent className="pt-0 relative animate-fadeIn">
              <div className="relative pb-4">
                {/* Enhanced Visual Flow */}
                <div className="absolute left-7 top-8 bottom-8 w-1 bg-gradient-to-b from-primary via-purple-500 to-emerald-500 rounded-full shadow-lg" />

                <div className="space-y-5">
                  {reasoningSteps.map((step, index) => (
                    <div key={index} className="relative pl-16 animate-slideIn" style={{ animationDelay: `${index * 100}ms` }}>
                      {/* Enhanced Step Icon */}
                      <div className={cn(
                        "absolute left-0 top-0 w-14 h-14 rounded-2xl flex items-center justify-center transition-all duration-500 shadow-lg",
                        expandedStep === index 
                          ? "bg-gradient-to-br from-primary via-purple-600 to-pink-600 text-white scale-110 shadow-primary/50" 
                          : "bg-gradient-to-br from-secondary to-secondary/50 text-foreground hover:scale-105"
                      )}>
                        <step.icon className="w-6 h-6" />
                        {/* Step number badge */}
                        <div className="absolute -top-1 -right-1 w-5 h-5 bg-background border-2 border-primary rounded-full flex items-center justify-center text-[10px] font-bold">
                          {index + 1}
                        </div>
                      </div>

                      <div
                        className={cn(
                          "p-5 rounded-xl transition-all duration-300 cursor-pointer border",
                          expandedStep === index
                            ? "bg-gradient-to-r from-primary/10 to-purple-500/10 border-primary/30 shadow-lg"
                            : "bg-secondary/30 hover:bg-secondary/50 border-transparent hover:border-primary/20 hover:shadow-md"
                        )}
                        onClick={() => setExpandedStep(expandedStep === index ? null : index)}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <p className="font-bold text-base mb-1">{step.title}</p>
                            <p className="text-sm text-muted-foreground">{step.short}</p>
                          </div>
                          <div className={cn(
                            "ml-4 p-2 rounded-lg transition-all duration-300",
                            expandedStep === index ? "bg-primary/10 rotate-180" : "bg-secondary"
                          )}>
                            <ChevronDown className="w-4 h-4" />
                          </div>
                        </div>
                        {expandedStep === index && (
                          <div className="mt-4 pt-4 border-t border-border/50 animate-fadeIn">
                            <p className="text-sm text-foreground leading-relaxed bg-background/50 p-4 rounded-lg">
                              {step.detail}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="mt-6 p-4 rounded-xl bg-gradient-to-r from-primary/5 via-purple-500/5 to-pink-500/5 border border-primary/20">
                <p className="text-xs text-muted-foreground text-center leading-relaxed flex items-center justify-center gap-2">
                  <Sparkles className="w-4 h-4 text-primary" />
                  {agenticData?.explanation}
                </p>
              </div>
            </CardContent>
          )}
        </Card>
      </div>

      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateX(-20px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out forwards;
        }

        .animate-slideIn {
          animation: slideIn 0.5s ease-out forwards;
        }

        .animate-pulse-soft {
          animation: pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        .bg-grid-pattern {
          background-image: 
            linear-gradient(to right, hsl(var(--border)) 1px, transparent 1px),
            linear-gradient(to bottom, hsl(var(--border)) 1px, transparent 1px);
          background-size: 20px 20px;
        }
      `}</style>
    </AppLayout>
  );
}