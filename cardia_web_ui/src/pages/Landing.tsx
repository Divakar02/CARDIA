import { Link } from "react-router-dom";
import {
  Activity, ArrowRight, ArrowUpRight, BrainCircuit, Check, ChevronRight,
  CirclePlay, Eye, FileHeart, HeartPulse, Layers3, LockKeyhole, Radio,
  ShieldCheck, Sparkles, Vibrate, Workflow, Zap,
} from "lucide-react";

const modules = [
  { number: "01", title: "Vital intelligence", detail: "Explore a sample cardiac telemetry experience with heart-rate trends, signal views and device-state indicators.", icon: HeartPulse, href: "/heartbeat", tone: "from-cyan-500/15 to-blue-500/5", accent: "text-cyan-700 dark:text-cyan-300" },
  { number: "02", title: "Movement monitoring", detail: "See how vibration-event patterns can be represented, reviewed and added to a monitoring timeline.", icon: Vibrate, href: "/seizure", tone: "from-violet-500/15 to-indigo-500/5", accent: "text-violet-700 dark:text-violet-300" },
  { number: "03", title: "VisionGuard", detail: "Walk through a fall-detection interface with a simulated camera and event-state controls.", icon: Eye, href: "/visionguard", tone: "from-emerald-500/15 to-teal-500/5", accent: "text-emerald-700 dark:text-emerald-300" },
  { number: "04", title: "MeddyBuddy", detail: "Explore the prototype's signal intelligence and explainable sample insights.", icon: BrainCircuit, href: "/meddybuddy", tone: "from-amber-500/15 to-orange-500/5", accent: "text-amber-700 dark:text-amber-300" },
];

const principles = [
  ["Deterministic first", "Rules and explicit state drive the prototype's risk and event demonstrations."],
  ["AI-ready, not AI-dependent", "LLM-backed steps are represented with transparent local fallback logic."],
  ["Honest data provenance", "Sample values are labelled as simulated rather than presented as live patient readings."],
];

export default function Landing() {
  return (
    <div className="min-h-screen overflow-hidden bg-[#071522] text-white">
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute -left-48 -top-48 h-[620px] w-[620px] rounded-full bg-cyan-500/10 blur-[120px]" />
        <div className="absolute -right-40 top-1/3 h-[540px] w-[540px] rounded-full bg-blue-600/10 blur-[130px]" />
        <div className="absolute inset-0 opacity-[.08]" style={{ backgroundImage: "linear-gradient(rgba(255,255,255,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(255,255,255,.12) 1px,transparent 1px)", backgroundSize: "64px 64px" }} />
      </div>

      <header className="relative z-10 mx-auto flex h-[82px] max-w-[1320px] items-center justify-between px-5 sm:px-8">
        <Link to="/" className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 to-blue-600 shadow-lg shadow-cyan-500/20"><HeartPulse className="h-5 w-5" /></div>
          <div><div className="text-lg font-black tracking-[.2em]">CARDIA</div><div className="text-[9px] font-semibold tracking-[.22em] text-slate-400">HEALTH INTELLIGENCE</div></div>
        </Link>
        <nav className="hidden items-center gap-8 text-xs font-semibold text-slate-400 md:flex">
          <a href="#platform" className="transition hover:text-white">Platform</a>
          <a href="#modules" className="transition hover:text-white">Modules</a>
          <a href="#principles" className="transition hover:text-white">Principles</a>
        </nav>
        <Link to="/dashboard" className="group inline-flex items-center gap-2 rounded-full border border-cyan-300/25 bg-cyan-300/10 px-4 py-2.5 text-xs font-bold text-cyan-100 transition hover:border-cyan-200/60 hover:bg-cyan-300/15">Open prototype <ArrowUpRight className="h-4 w-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" /></Link>
      </header>

      <main className="relative z-10">
        <section className="mx-auto grid max-w-[1320px] items-center gap-14 px-5 pb-24 pt-12 sm:px-8 lg:grid-cols-[1.02fr_.98fr] lg:pb-32 lg:pt-20">
          <div>
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/[.07] px-3.5 py-2 text-[10px] font-bold tracking-[.16em] text-cyan-200"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_12px_#34d399]" /> INTERACTIVE RESEARCH PROTOTYPE</div>
            <h1 className="max-w-3xl text-[clamp(2.8rem,6.4vw,5.8rem)] font-semibold leading-[.98] tracking-[-.055em]">A clearer view of <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-blue-400 bg-clip-text text-transparent">connected care.</span></h1>
            <p className="mt-7 max-w-xl text-base leading-8 text-slate-400 sm:text-lg">CARDIA brings physiological signals, movement events, computer vision and explainable workflows into one unified patient-monitoring concept.</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/dashboard" className="inline-flex items-center gap-3 rounded-xl bg-cyan-300 px-5 py-3.5 text-sm font-extrabold text-slate-950 shadow-xl shadow-cyan-500/15 transition hover:-translate-y-0.5 hover:bg-cyan-200">Explore the workspace <ArrowRight className="h-4 w-4" /></Link>
              <Link to="/log-input" className="inline-flex items-center gap-3 rounded-xl border border-white/15 bg-white/[.04] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-white/[.08]"><CirclePlay className="h-4 w-4 text-cyan-300" /> Run a simulation</Link>
            </div>
            <div className="mt-12 grid max-w-lg grid-cols-3 gap-5 border-t border-white/10 pt-6">
              <div><div className="text-2xl font-semibold tracking-tight">04</div><div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Core domains</div></div>
              <div><div className="text-2xl font-semibold tracking-tight">14</div><div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">App routes</div></div>
              <div><div className="text-2xl font-semibold tracking-tight">0</div><div className="mt-1 text-[10px] font-semibold uppercase tracking-wider text-slate-500">Paid APIs needed</div></div>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-[590px]">
            <div className="absolute -inset-5 rounded-[34px] bg-gradient-to-br from-cyan-500/20 via-blue-500/10 to-violet-500/15 blur-2xl" />
            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-[#0d2030]/95 p-5 shadow-2xl shadow-black/40 sm:p-7">
              <div className="flex items-center justify-between border-b border-white/10 pb-5"><div><div className="text-[10px] font-bold tracking-[.18em] text-slate-500">CARDIA / OVERVIEW</div><div className="mt-1 text-sm font-semibold">Monitoring workspace</div></div><div className="flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1.5 text-[10px] font-bold text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> DEMO ACTIVE</div></div>
              <div className="mt-6 grid grid-cols-2 gap-3">
                <div className="rounded-2xl border border-white/8 bg-white/[.035] p-4"><div className="flex items-center justify-between text-xs text-slate-400"><span>Heart rate</span><HeartPulse className="h-4 w-4 text-rose-300" /></div><div className="mt-4 flex items-baseline gap-1.5"><span className="text-3xl font-semibold">72</span><span className="text-xs text-slate-500">bpm</span></div><div className="mt-3 flex items-center gap-1 text-[10px] text-emerald-300"><Activity className="h-3 w-3" /> Sample signal</div></div>
                <div className="rounded-2xl border border-white/8 bg-white/[.035] p-4"><div className="flex items-center justify-between text-xs text-slate-400"><span>SpO₂</span><Radio className="h-4 w-4 text-cyan-300" /></div><div className="mt-4 flex items-baseline gap-1.5"><span className="text-3xl font-semibold">98</span><span className="text-xs text-slate-500">%</span></div><div className="mt-3 flex items-center gap-1 text-[10px] text-cyan-200"><span className="h-1.5 w-1.5 rounded-full bg-cyan-300" /> Simulated</div></div>
              </div>
              <div className="mt-3 rounded-2xl border border-white/8 bg-white/[.035] p-4">
                <div className="mb-4 flex items-center justify-between"><span className="text-xs font-semibold text-slate-300">Illustrative signal trace</span><span className="text-[10px] text-slate-500">NOT LIVE ECG</span></div>
                <svg viewBox="0 0 520 110" className="h-[110px] w-full" role="img" aria-label="Illustrative simulated pulse waveform"><defs><linearGradient id="wave" x1="0" x2="1"><stop stopColor="#22d3ee"/><stop offset="1" stopColor="#3b82f6"/></linearGradient></defs><path d="M0 58 H42 L54 55 L66 60 L78 58 L92 58 L106 48 L118 68 L132 58 L156 58 L168 54 L180 60 L192 58 L207 58 L220 20 L232 88 L246 58 H286 L300 55 L312 60 L324 58 H346 L360 48 L372 68 L386 58 H420 L432 54 L444 60 L456 58 H478 L492 20 L504 88 L516 58" fill="none" stroke="url(#wave)" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/><path d="M0 58 H520" stroke="#ffffff" strokeOpacity=".08" strokeDasharray="3 7"/></svg>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2 text-center">
                <div className="rounded-xl bg-white/[.035] p-3"><div className="text-sm font-semibold">LOW</div><div className="mt-1 text-[9px] text-slate-500">Demo risk state</div></div>
                <div className="rounded-xl bg-white/[.035] p-3"><div className="text-sm font-semibold">04</div><div className="mt-1 text-[9px] text-slate-500">Event domains</div></div>
                <div className="rounded-xl bg-white/[.035] p-3"><div className="text-sm font-semibold">LOCAL</div><div className="mt-1 text-[9px] text-slate-500">Fallback logic</div></div>
              </div>
              <div className="mt-5 flex items-center gap-2 text-[10px] leading-5 text-slate-500"><ShieldCheck className="h-4 w-4 shrink-0 text-emerald-400" /> All values shown here are synthetic and for demonstration only.</div>
            </div>
          </div>
        </section>

        <section id="platform" className="border-y border-white/8 bg-white/[.025]">
          <div className="mx-auto grid max-w-[1320px] gap-8 px-5 py-12 sm:px-8 md:grid-cols-3">
            {principles.map(([title, detail], i) => <div key={title} className="flex gap-4"><div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cyan-300/10 text-xs font-bold text-cyan-200">0{i + 1}</div><div><h3 className="text-sm font-bold">{title}</h3><p className="mt-2 text-xs leading-6 text-slate-500">{detail}</p></div></div>)}
          </div>
        </section>

        <section id="modules" className="mx-auto max-w-[1320px] px-5 py-24 sm:px-8">
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="text-[10px] font-bold tracking-[.2em] text-cyan-300">EXPLORE THE PLATFORM</div><h2 className="mt-3 text-3xl font-semibold tracking-tight sm:text-4xl">One platform. Multiple perspectives.</h2><p className="mt-3 max-w-xl text-sm leading-7 text-slate-400">Each module demonstrates a different part of the connected-care workflow.</p></div><Link to="/dashboard" className="inline-flex items-center gap-2 text-xs font-bold text-cyan-200 hover:text-white">View all modules <ArrowRight className="h-4 w-4" /></Link></div>
          <div className="grid gap-4 md:grid-cols-2">
            {modules.map((module) => { const Icon = module.icon; return <Link key={module.number} to={module.href} className={`group rounded-[22px] border border-white/10 bg-gradient-to-br ${module.tone} p-6 transition duration-300 hover:-translate-y-1 hover:border-white/20 hover:shadow-2xl hover:shadow-black/20 sm:p-8`}><div className="flex items-start justify-between"><div className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-white/10 bg-[#081725]/50 ${module.accent}`}><Icon className="h-6 w-6" /></div><span className="font-mono text-xs text-slate-500">{module.number}</span></div><h3 className="mt-7 text-xl font-semibold">{module.title}</h3><p className="mt-3 max-w-md text-sm leading-7 text-slate-400">{module.detail}</p><div className="mt-7 inline-flex items-center gap-2 text-xs font-bold text-cyan-200">Explore module <ChevronRight className="h-4 w-4 transition group-hover:translate-x-1" /></div></Link>; })}
          </div>
        </section>

        <section id="principles" className="mx-auto max-w-[1320px] px-5 pb-24 sm:px-8">
          <div className="grid gap-8 rounded-[28px] border border-cyan-300/15 bg-gradient-to-br from-cyan-300/[.08] via-blue-500/[.05] to-transparent p-7 sm:p-10 lg:grid-cols-[1fr_auto] lg:items-center">
            <div><div className="text-[10px] font-bold tracking-[.2em] text-cyan-200">BUILT FOR EXPLORATION</div><h2 className="mt-3 max-w-2xl text-3xl font-semibold tracking-tight">Experience the workflow without external services.</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-slate-400">The public prototype uses deterministic sample data and local browser interactions. Sensor, LLM and emergency integrations are intentionally represented as simulations.</p></div>
            <Link to="/dashboard" className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3.5 text-sm font-extrabold text-slate-900 transition hover:bg-cyan-100">Launch workspace <ArrowUpRight className="h-4 w-4" /></Link>
          </div>
        </section>
      </main>
      <footer className="relative z-10 border-t border-white/10 px-5 py-8 text-center text-[11px] text-slate-500">CARDIA · Clinical Assessment, Reporting and Diagnostic Intelligent Agent · Research prototype only</footer>
    </div>
  );
}
