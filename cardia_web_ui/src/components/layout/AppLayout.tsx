import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Activity, AlertTriangle, ArrowUpRight, Bell, BookOpen, BrainCircuit,
  CalendarClock, ChartNoAxesCombined, ChevronRight, CircleHelp, Command,
  FileHeart, HeartPulse, LayoutDashboard, Menu, Pill, Radio, Settings2,
  ShieldCheck, Sparkles, UserRound, Vibrate, Video, X, Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ThemeToggle";

const groups = [
  {
    label: "OVERVIEW",
    items: [
      { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
      { label: "Trends & insights", path: "/trends", icon: ChartNoAxesCombined },
      { label: "Care plan history", path: "/history", icon: FileHeart },
      { label: "Compare care plans", path: "/comparison", icon: Activity },
    ],
  },
  {
    label: "MONITORING",
    items: [
      { label: "Feel Your Beat", path: "/feelyourbeat", icon: HeartPulse },
      { label: "Heartbeat analysis", path: "/heartbeat", icon: Radio },
      { label: "Movement monitor", path: "/seizure", icon: Vibrate },
      { label: "VisionGuard", path: "/visionguard", icon: Video },
      { label: "Simulation lab", path: "/log-input", icon: Zap },
    ],
  },
  {
    label: "CARE & SUPPORT",
    items: [
      { label: "MeddyBuddy", path: "/meddybuddy", icon: BrainCircuit },
      { label: "Guidelines library", path: "/guidelines", icon: BookOpen },
      { label: "Medication schedule", path: "/medications", icon: Pill },
      { label: "Patient profile", path: "/profile", icon: UserRound },
    ],
  },
];

const pageMeta: Record<string, { title: string; description: string; eyebrow: string }> = {
  "/dashboard": { title: "Health overview", description: "A clear view of the latest demo readings, activity and care tasks.", eyebrow: "YOUR WORKSPACE" },
  "/trends": { title: "Trends & insights", description: "Explore sample health patterns over time.", eyebrow: "ANALYTICS" },
  "/history": { title: "Care plan history", description: "Review previously generated demonstration care plans.", eyebrow: "CARE RECORDS" },
  "/comparison": { title: "Plan comparison", description: "Compare two sample care-plan snapshots side by side.", eyebrow: "CARE RECORDS" },
  "/feelyourbeat": { title: "Feel Your Beat", description: "An interactive pulse and vital-sign demonstration.", eyebrow: "BIOMETRIC MONITORING" },
  "/heartbeat": { title: "Heartbeat analysis", description: "Explore a simulated cardiac telemetry session.", eyebrow: "BIOMETRIC MONITORING" },
  "/seizure": { title: "Movement monitor", description: "See how vibration-event monitoring is represented in CARDIA.", eyebrow: "MOVEMENT MONITORING" },
  "/visionguard": { title: "VisionGuard", description: "Explore the fall-detection workflow with a simulated camera feed.", eyebrow: "COMPUTER VISION" },
  "/log-input": { title: "Simulation lab", description: "Create sample observations and run the prototype risk workflow.", eyebrow: "DEMO CONTROLS" },
  "/meddybuddy": { title: "MeddyBuddy", description: "Explore CARDIA's signal intelligence experience with sample data.", eyebrow: "INTELLIGENCE" },
  "/guidelines": { title: "Guidelines library", description: "Browse reference information used to explain the prototype workflows.", eyebrow: "KNOWLEDGE" },
  "/medications": { title: "Medication schedule", description: "Manage a local demonstration schedule and reminder states.", eyebrow: "CARE SUPPORT" },
  "/profile": { title: "Patient profile", description: "Configure a sample profile for the demonstration experience.", eyebrow: "CARE SUPPORT" },
  "/settings": { title: "Preferences & safety", description: "Adjust the prototype experience and understand its limitations.", eyebrow: "PREFERENCES" },
};

export function AppLayout({ children }: { children: React.ReactNode }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const meta = pageMeta[location.pathname] ?? { title: "CARDIA workspace", description: "Prototype monitoring and care intelligence.", eyebrow: "WORKSPACE" };

  useEffect(() => setMobileOpen(false), [location.pathname]);

  return (
    <div className="min-h-screen bg-[#f5f8fb] text-slate-900 dark:bg-[#09131f] dark:text-slate-100">
      {mobileOpen && <button aria-label="Close navigation" className="fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 flex w-[278px] flex-col border-r border-slate-200/80 bg-white/95 shadow-[12px_0_40px_rgba(15,23,42,.04)] backdrop-blur-xl transition-transform dark:border-white/10 dark:bg-[#0d1a29]/95 lg:translate-x-0",
        mobileOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="flex h-[78px] items-center gap-3 border-b border-slate-100 px-6 dark:border-white/10">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-500 to-blue-700 text-white shadow-lg shadow-blue-600/20">
            <HeartPulse className="h-5 w-5" strokeWidth={2.4} />
          </div>
          <div className="min-w-0">
            <div className="text-[19px] font-black tracking-[.16em] text-slate-900 dark:text-white">CARDIA</div>
            <div className="text-[10px] font-semibold tracking-[.18em] text-slate-400">HEALTH INTELLIGENCE</div>
          </div>
          <button className="ml-auto rounded-lg p-2 text-slate-400 hover:bg-slate-100 lg:hidden" onClick={() => setMobileOpen(false)} aria-label="Close menu"><X className="h-5 w-5" /></button>
        </div>

        <div className="mx-4 mt-5 rounded-2xl border border-cyan-100 bg-gradient-to-br from-cyan-50 to-blue-50 p-3 dark:border-cyan-400/15 dark:from-cyan-400/10 dark:to-blue-500/10">
          <div className="flex items-center gap-2 text-xs font-bold text-cyan-800 dark:text-cyan-200"><span className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_0_4px_rgba(16,185,129,.12)]" /> PROTOTYPE ENVIRONMENT</div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">Synthetic data is active. No medical device or AI service is connected.</p>
        </div>

        <nav className="mt-6 flex-1 space-y-6 overflow-y-auto px-3 pb-5">
          {groups.map((group) => (
            <section key={group.label}>
              <p className="mb-2 px-3 text-[10px] font-extrabold tracking-[.18em] text-slate-400">{group.label}</p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const active = location.pathname === item.path;
                  const Icon = item.icon;
                  return (
                    <Link key={item.path} to={item.path} className={cn(
                      "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all",
                      active
                        ? "bg-slate-900 text-white shadow-md shadow-slate-900/10 dark:bg-cyan-500 dark:text-slate-950"
                        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/5 dark:hover:text-white"
                    )}>
                      <Icon className={cn("h-[17px] w-[17px]", active ? "text-cyan-300 dark:text-slate-950" : "text-slate-400 group-hover:text-cyan-600")} />
                      <span className="flex-1">{item.label}</span>
                      {active && <ChevronRight className="h-4 w-4 opacity-70" />}
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}
        </nav>

        <div className="border-t border-slate-100 p-4 dark:border-white/10">
          <Link to="/settings" className="flex items-center gap-3 rounded-xl p-2 text-xs text-slate-500 hover:bg-slate-50 dark:text-slate-400 dark:hover:bg-white/5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-100 dark:bg-white/10"><Settings2 className="h-4 w-4" /></div>
            <div className="flex-1"><div className="font-semibold text-slate-700 dark:text-slate-200">Workspace settings</div><div className="mt-0.5 text-[10px]">Prototype preferences</div></div>
            <ArrowUpRight className="h-4 w-4" />
          </Link>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-[278px]">
        <header className="sticky top-0 z-30 flex h-[70px] items-center justify-between border-b border-slate-200/70 bg-white/85 px-4 backdrop-blur-xl dark:border-white/10 dark:bg-[#0b1725]/85 sm:px-7">
          <div className="flex min-w-0 items-center gap-3">
            <button aria-label="Open navigation" onClick={() => setMobileOpen(true)} className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 lg:hidden"><Menu className="h-5 w-5" /></button>
            <div className="hidden sm:block">
              <div className="text-[10px] font-bold tracking-[.18em] text-slate-400">{meta.eyebrow}</div>
              <div className="mt-0.5 text-sm font-bold text-slate-800 dark:text-slate-100">{meta.title}</div>
            </div>
            <div className="sm:hidden text-sm font-bold">CARDIA <span className="font-normal text-slate-400">/ {meta.title}</span></div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-semibold text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300 sm:flex"><span className="h-1.5 w-1.5 rounded-full bg-emerald-500" /> Demo data active</div>
            <ThemeToggle />
            <Link to="/settings" aria-label="Preferences" className="rounded-xl border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5"><CircleHelp className="h-4 w-4" /></Link>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-7 sm:px-7 lg:px-9 lg:py-9">
          <div className="mb-7">
            <div className="mb-2 flex items-center gap-2 text-[10px] font-bold tracking-[.2em] text-cyan-700 dark:text-cyan-300"><Sparkles className="h-3.5 w-3.5" /> {meta.eyebrow}</div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-950 dark:text-white sm:text-[30px]">{meta.title}</h1>
            <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-500 dark:text-slate-400">{meta.description}</p>
          </div>
          {children}
          <footer className="mt-12 flex flex-col gap-3 border-t border-slate-200/80 pt-5 text-[11px] text-slate-400 dark:border-white/10 sm:flex-row sm:items-center sm:justify-between">
            <span>© {new Date().getFullYear()} CARDIA · Clinical Assessment, Reporting and Diagnostic Intelligent Agent</span>
            <span className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5" /> Prototype only · Not for clinical decisions</span>
          </footer>
        </main>
      </div>
    </div>
  );
}
