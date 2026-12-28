import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  BookOpen,
  Search,
  ExternalLink,
  Heart,
  Droplets,
  Activity,
  CheckCircle2,
  Info,
  FileText,
  Stethoscope,
  Pill,
  AlertTriangle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";

const guidelines = {
  aha: [
    {
      id: "aha-1",
      title: "Blood Pressure Categories",
      category: "Classification",
      icon: Activity,
      summary: "Understanding blood pressure stages and thresholds",
      details: [
        { label: "Normal", value: "<120/80 mmHg", status: "normal" },
        { label: "Elevated", value: "120-129/<80 mmHg", status: "warning" },
        { label: "Stage 1 Hypertension", value: "130-139/80-89 mmHg", status: "warning" },
        { label: "Stage 2 Hypertension", value: "≥140/≥90 mmHg", status: "danger" },
        { label: "Hypertensive Crisis", value: ">180/>120 mmHg", status: "critical" },
      ],
      source: "AHA/ACC 2017 Hypertension Guidelines",
      link: "https://www.heart.org/en/health-topics/high-blood-pressure",
    },
    {
      id: "aha-2",
      title: "Lifestyle Modifications",
      category: "Treatment",
      icon: Heart,
      summary: "Non-pharmacological interventions for hypertension",
      details: [
        { label: "DASH Diet", value: "Can reduce BP by 8-14 mmHg", status: "normal" },
        { label: "Sodium Reduction", value: "<2300mg/day (ideally <1500mg)", status: "normal" },
        { label: "Physical Activity", value: "90-150 min/week aerobic", status: "normal" },
        { label: "Weight Management", value: "Every 1kg lost = ~1 mmHg reduction", status: "normal" },
        { label: "Alcohol Moderation", value: "≤2 drinks/day men, ≤1 women", status: "normal" },
      ],
      source: "AHA/ACC 2017 Hypertension Guidelines",
      link: "https://www.heart.org/en/health-topics/high-blood-pressure/changes-you-can-make-to-manage-high-blood-pressure",
    },
    {
      id: "aha-3",
      title: "Target Heart Rate Zones",
      category: "Monitoring",
      icon: Heart,
      summary: "Exercise intensity based on heart rate",
      details: [
        { label: "Resting HR", value: "60-100 BPM (athletes: 40-60)", status: "normal" },
        { label: "Moderate Exercise", value: "50-70% max HR", status: "normal" },
        { label: "Vigorous Exercise", value: "70-85% max HR", status: "warning" },
        { label: "Tachycardia", value: ">100 BPM at rest", status: "danger" },
        { label: "Bradycardia", value: "<60 BPM (if symptomatic)", status: "warning" },
      ],
      source: "AHA Physical Activity Guidelines",
      link: "https://www.heart.org/en/healthy-living/fitness/fitness-basics/target-heart-rates",
    },
  ],
  ada: [
    {
      id: "ada-1",
      title: "Blood Glucose Targets",
      category: "Classification",
      icon: Droplets,
      summary: "Glycemic goals for diabetes management",
      details: [
        { label: "Fasting Glucose", value: "80-130 mg/dL", status: "normal" },
        { label: "Post-meal (2hr)", value: "<180 mg/dL", status: "normal" },
        { label: "HbA1c Target", value: "<7% for most adults", status: "normal" },
        { label: "Hypoglycemia", value: "<70 mg/dL", status: "danger" },
        { label: "Severe Hypo", value: "<54 mg/dL", status: "critical" },
      ],
      source: "ADA Standards of Care 2024",
      link: "https://diabetesjournals.org/care",
    },
    {
      id: "ada-2",
      title: "Pre-Diabetes Criteria",
      category: "Diagnosis",
      icon: Droplets,
      summary: "Thresholds for pre-diabetes identification",
      details: [
        { label: "Fasting Glucose", value: "100-125 mg/dL", status: "warning" },
        { label: "2hr OGTT", value: "140-199 mg/dL", status: "warning" },
        { label: "HbA1c", value: "5.7-6.4%", status: "warning" },
        { label: "Intervention", value: "Lifestyle modification", status: "normal" },
        { label: "Recheck", value: "Every 1-3 years", status: "normal" },
      ],
      source: "ADA Standards of Care 2024",
      link: "https://diabetesjournals.org/care",
    },
    {
      id: "ada-3",
      title: "Nutrition Recommendations",
      category: "Lifestyle",
      icon: Activity,
      summary: "Dietary guidance for diabetes prevention",
      details: [
        { label: "Carbohydrates", value: "Focus on quality, not just quantity", status: "normal" },
        { label: "Fiber Intake", value: "≥14g per 1000 kcal", status: "normal" },
        { label: "Sugar-Sweetened", value: "Minimize or avoid", status: "warning" },
        { label: "Saturated Fat", value: "<10% of calories", status: "normal" },
        { label: "Sodium", value: "<2300mg/day", status: "normal" },
      ],
      source: "ADA Nutrition Therapy Guidelines",
      link: "https://diabetesjournals.org/care",
    },
  ],
  combined: [
    {
      id: "comb-1",
      title: "Cardiometabolic Risk Assessment",
      category: "Screening",
      icon: Stethoscope,
      summary: "Combined cardiovascular and metabolic risk factors",
      details: [
        { label: "Metabolic Syndrome", value: "≥3 of 5 criteria present", status: "warning" },
        { label: "Central Obesity", value: "Waist >40in (M), >35in (F)", status: "warning" },
        { label: "High Triglycerides", value: "≥150 mg/dL", status: "warning" },
        { label: "Low HDL", value: "<40 (M), <50 (F) mg/dL", status: "warning" },
        { label: "Elevated BP", value: "≥130/85 mmHg", status: "warning" },
      ],
      source: "AHA/ADA Joint Statement",
      link: "https://www.heart.org",
    },
    {
      id: "comb-2",
      title: "Medication Adherence",
      category: "Treatment",
      icon: Pill,
      summary: "Best practices for medication compliance",
      details: [
        { label: "Pill Organizers", value: "Weekly organizing recommended", status: "normal" },
        { label: "Timing", value: "Same time daily", status: "normal" },
        { label: "Missed Dose", value: "Never double up", status: "warning" },
        { label: "Side Effects", value: "Report to provider", status: "normal" },
        { label: "Refills", value: "Request 7 days before empty", status: "normal" },
      ],
      source: "CDC Medication Adherence Guidelines",
      link: "https://www.cdc.gov",
    },
  ],
};

const getStatusColor = (status: string) => {
  switch (status) {
    case "normal":
      return "bg-success/10 text-success border-success/20";
    case "warning":
      return "bg-warning/10 text-warning border-warning/20";
    case "danger":
      return "bg-destructive/10 text-destructive border-destructive/20";
    case "critical":
      return "bg-destructive/20 text-destructive border-destructive/40";
    default:
      return "";
  }
};

export default function GuidelinesExplorer() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("aha");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const allGuidelines = [...guidelines.aha, ...guidelines.ada, ...guidelines.combined];
  const filteredGuidelines = searchQuery
    ? allGuidelines.filter(
        (g) =>
          g.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          g.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
          g.category.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : null;

  const displayGuidelines = filteredGuidelines || guidelines[activeTab as keyof typeof guidelines];

  return (
    <AppLayout>
      <div className="mx-auto max-w-6xl space-y-6 animate-fade-in">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
              <BookOpen className="w-8 h-8 text-primary" />
              Clinical Guidelines Explorer
            </h1>
            <p className="text-muted-foreground">
              Explore reference summaries and source links. Always verify current guidance with the issuing organisation and a qualified clinician.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 text-amber-950 dark:border-amber-400/20 dark:bg-amber-400/10 dark:text-amber-100">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
          <div><p className="text-sm font-bold">Reference material — not a clinical decision tool</p><p className="mt-1 text-xs leading-5 text-amber-900/75 dark:text-amber-100/75">Some entries in this prototype are based on older guideline editions or simplified educational summaries. Thresholds and recommendations may change and can vary by patient. Open the original source and check its current edition before relying on any information.</p></div>
        </div>

        {/* Search */}
        <Card className="border-slate-200/70 shadow-sm dark:border-white/10">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search topics, categories, thresholds or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        {!filteredGuidelines && (
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="aha" className="gap-2">
                <Heart className="w-4 h-4" />
                AHA Guidelines
              </TabsTrigger>
              <TabsTrigger value="ada" className="gap-2">
                <Droplets className="w-4 h-4" />
                ADA Guidelines
              </TabsTrigger>
              <TabsTrigger value="combined" className="gap-2">
                <Stethoscope className="w-4 h-4" />
                Combined
              </TabsTrigger>
            </TabsList>
          </Tabs>
        )}

        {filteredGuidelines && (
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <Search className="w-3 h-3" />
              {filteredGuidelines.length} results for "{searchQuery}"
            </Badge>
            <Button variant="ghost" size="sm" onClick={() => setSearchQuery("")}>
              Clear
            </Button>
          </div>
        )}

        {/* Guidelines Cards */}
        <div className="grid gap-4">
          {displayGuidelines.map((guideline) => (
            <Card
              key={guideline.id}
              className={cn(
                "shadow-card transition-all duration-300 cursor-pointer",
                expandedId === guideline.id && "ring-2 ring-primary/20"
              )}
              onClick={() => setExpandedId(expandedId === guideline.id ? null : guideline.id)}
            >
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <guideline.icon className="w-6 h-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{guideline.title}</CardTitle>
                      <CardDescription className="mt-1">{guideline.summary}</CardDescription>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant="secondary" className="text-xs">
                          {guideline.category}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{guideline.source}</span>
                      </div>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="flex-shrink-0">
                    <ExternalLink className="w-4 h-4" />
                  </Button>
                </div>
              </CardHeader>

              {expandedId === guideline.id && (
                <CardContent className="pt-0 animate-fade-in">
                  <div className="mt-4 space-y-3">
                    {guideline.details.map((detail, i) => (
                      <div
                        key={i}
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg border",
                          getStatusColor(detail.status)
                        )}
                      >
                        <span className="font-medium">{detail.label}</span>
                        <span className="text-sm">{detail.value}</span>
                      </div>
                    ))}
                  </div>

                  <div className="mt-4 pt-4 border-t flex items-center justify-between">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <FileText className="w-4 h-4" />
                      <span>{guideline.source}</span>
                    </div>
                    <Button variant="outline" size="sm" className="gap-2" asChild>
                      <a href={guideline.link} target="_blank" rel="noopener noreferrer">
                        View Full Guidelines
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              )}
            </Card>
          ))}
        </div>

        {/* Disclaimer */}
        <Card className="bg-warning/5 border-warning/20">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-warning flex-shrink-0" />
              <div>
                <p className="font-medium">Clinical Guidelines Disclaimer</p>
                <p className="text-sm text-muted-foreground mt-1">
                  These guidelines are provided for educational purposes only. Clinical decisions should be made 
                  in consultation with qualified healthcare providers based on individual patient circumstances. 
                  Guidelines are subject to change as new evidence emerges.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
