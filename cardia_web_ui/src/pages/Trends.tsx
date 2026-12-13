import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  TrendingUp,
  TrendingDown,
  Minus,
  AlertCircle,
  CheckCircle2,
  ArrowRight,
  Heart,
  Droplets,
  Activity,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Area,
  AreaChart,
} from "recharts";

// Mock data - weekly
const weeklyData = [
  { day: "Mon", bp: 132, glucose: 105, hr: 72 },
  { day: "Tue", bp: 135, glucose: 112, hr: 75 },
  { day: "Wed", bp: 130, glucose: 108, hr: 71 },
  { day: "Thu", bp: 138, glucose: 115, hr: 78 },
  { day: "Fri", bp: 136, glucose: 110, hr: 74 },
  { day: "Sat", bp: 134, glucose: 107, hr: 76 },
  { day: "Sun", bp: 138, glucose: 110, hr: 78 },
];

// Mock data - monthly
const monthlyData = [
  { week: "Week 1", bp: 130, glucose: 102, hr: 70 },
  { week: "Week 2", bp: 133, glucose: 108, hr: 73 },
  { week: "Week 3", bp: 135, glucose: 112, hr: 75 },
  { week: "Week 4", bp: 138, glucose: 110, hr: 78 },
];

const trendComparisons = [
  {
    metric: "Blood Pressure",
    icon: Heart,
    current: 138,
    previous: 130,
    unit: "mmHg",
    change: "+6%",
    trend: "up",
    status: "warning",
    note: "Upward trend detected over 2 weeks",
  },
  {
    metric: "Fasting Glucose",
    icon: Droplets,
    current: 110,
    previous: 105,
    unit: "mg/dL",
    change: "+5%",
    trend: "up",
    status: "stable",
    note: "Within pre-diabetic range, monitor closely",
  },
  {
    metric: "Resting Heart Rate",
    icon: Activity,
    current: 78,
    previous: 72,
    unit: "bpm",
    change: "+8%",
    trend: "up",
    status: "safe",
    note: "Slightly elevated, within normal range",
  },
];

const insights = [
  {
    type: "change",
    title: "What Changed This Week?",
    items: [
      "Blood pressure increased by 6% compared to last week",
      "Activity levels dropped by 15% (fewer steps logged)",
      "Salt intake reported as 'high' on 3 days",
    ],
  },
  {
    type: "reason",
    title: "Why Was The Plan Updated?",
    items: [
      "AHA guidelines recommend lifestyle intervention when BP exceeds 130/80",
      "Reduced activity correlates with elevated BP readings",
      "Salt reduction added as priority care task",
    ],
  },
];

export default function Trends() {
  const [timeRange, setTimeRange] = useState<"weekly" | "monthly">("weekly");
  const data = timeRange === "weekly" ? weeklyData : monthlyData;
  const xKey = timeRange === "weekly" ? "day" : "week";

  return (
    <AppLayout>
      <div className="space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Trends & Insights</h1>
            <p className="text-muted-foreground">
              Analyze your health patterns and understand care plan changes
            </p>
          </div>
          <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as "weekly" | "monthly")}>
            <TabsList>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Main Charts */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Blood Pressure Chart */}
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Heart className="w-5 h-5 text-chart-1" />
                Blood Pressure (Systolic)
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="bpGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-1))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--chart-1))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey={xKey} className="text-xs" />
                    <YAxis domain={[120, 150]} className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="bp"
                      stroke="hsl(var(--chart-1))"
                      strokeWidth={2}
                      fill="url(#bpGradient)"
                      animationDuration={1000}
                    />
                    {/* Threshold line */}
                    <Line
                      type="monotone"
                      dataKey={() => 140}
                      stroke="hsl(var(--destructive))"
                      strokeDasharray="5 5"
                      strokeWidth={1}
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Dashed line indicates clinical threshold (140 mmHg)
              </p>
            </CardContent>
          </Card>

          {/* Glucose Chart */}
          <Card className="shadow-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <Droplets className="w-5 h-5 text-chart-2" />
                Fasting Glucose
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data}>
                    <defs>
                      <linearGradient id="glucoseGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--chart-2))" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="hsl(var(--chart-2))" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                    <XAxis dataKey={xKey} className="text-xs" />
                    <YAxis domain={[90, 130]} className="text-xs" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "hsl(var(--card))",
                        border: "1px solid hsl(var(--border))",
                        borderRadius: "8px",
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="glucose"
                      stroke="hsl(var(--chart-2))"
                      strokeWidth={2}
                      fill="url(#glucoseGradient)"
                      animationDuration={1000}
                    />
                    <Line
                      type="monotone"
                      dataKey={() => 126}
                      stroke="hsl(var(--destructive))"
                      strokeDasharray="5 5"
                      strokeWidth={1}
                      dot={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Dashed line indicates diabetes threshold (126 mg/dL)
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Trend Comparisons */}
        <Card className="shadow-card">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Trend Comparisons
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              {trendComparisons.map((item) => (
                <div
                  key={item.metric}
                  className={cn(
                    "p-4 rounded-xl border transition-all duration-300 hover:shadow-soft",
                    item.status === "warning" && "border-warning/30 bg-warning/5",
                    item.status === "stable" && "border-border bg-secondary/30",
                    item.status === "safe" && "border-success/30 bg-success/5"
                  )}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <item.icon className="w-5 h-5 text-muted-foreground" />
                      <span className="font-medium text-sm">{item.metric}</span>
                    </div>
                    {item.trend === "up" && <TrendingUp className="w-4 h-4 text-warning" />}
                    {item.trend === "down" && <TrendingDown className="w-4 h-4 text-success" />}
                    {item.trend === "stable" && <Minus className="w-4 h-4 text-muted-foreground" />}
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold">{item.current}</span>
                    <span className="text-sm text-muted-foreground">{item.unit}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-2 text-sm">
                    <span className="text-muted-foreground">vs {item.previous}</span>
                    <ArrowRight className="w-3 h-3" />
                    <span className={cn(
                      item.status === "warning" && "text-warning",
                      item.status === "safe" && "text-success"
                    )}>
                      {item.change}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground mt-3 pt-3 border-t">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Insight Panels */}
        <div className="grid gap-6 lg:grid-cols-2">
          {insights.map((insight) => (
            <Card key={insight.type} className="shadow-card">
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  {insight.type === "change" ? (
                    <AlertCircle className="w-5 h-5 text-warning" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  )}
                  {insight.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {insight.items.map((item, i) => (
                    <li key={i} className="flex items-start gap-3">
                      <div className={cn(
                        "w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium flex-shrink-0",
                        insight.type === "change" 
                          ? "bg-warning/10 text-warning"
                          : "bg-primary/10 text-primary"
                      )}>
                        {i + 1}
                      </div>
                      <span className="text-sm">{item}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
