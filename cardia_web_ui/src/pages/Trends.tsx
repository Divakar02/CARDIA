import { useMemo, useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Activity, ArrowDownRight, ArrowUpRight, CalendarDays, Droplets, HeartPulse, Info, ShieldCheck, Sparkles, TrendingUp, Waves } from "lucide-react";
import { Area, AreaChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

type Range = "weekly" | "monthly";
const weekly = [
 {label:"Mon",bp:124,glucose:101,hr:68,steps:6100},{label:"Tue",bp:127,glucose:104,hr:71,steps:7200},
 {label:"Wed",bp:125,glucose:102,hr:69,steps:5400},{label:"Thu",bp:130,glucose:107,hr:74,steps:4800},
 {label:"Fri",bp:128,glucose:105,hr:72,steps:6800},{label:"Sat",bp:126,glucose:103,hr:70,steps:8100},
 {label:"Sun",bp:129,glucose:106,hr:73,steps:7500},
];
const monthly = [
 {label:"Week 1",bp:123,glucose:99,hr:67,steps:5900},{label:"Week 2",bp:125,glucose:102,hr:69,steps:6400},
 {label:"Week 3",bp:127,glucose:104,hr:71,steps:6100},{label:"Week 4",bp:129,glucose:106,hr:73,steps:6800},
];
const metrics = [
 {key:"bp",label:"Systolic pressure",unit:"mmHg",icon:HeartPulse,color:"#0891b2",description:"Illustrative systolic readings",value:"129",change:"+4.9%",direction:"up"},
 {key:"glucose",label:"Fasting glucose",unit:"mg/dL",icon:Droplets,color:"#8b5cf6",description:"Illustrative fasting samples",value:"106",change:"+7.1%",direction:"up"},
 {key:"hr",label:"Resting heart rate",unit:"bpm",icon:Activity,color:"#e11d48",description:"Illustrative resting samples",value:"73",change:"+8.9%",direction:"up"},
];
const tooltipStyle={border:"1px solid hsl(var(--border))",borderRadius:14,background:"hsl(var(--card))",fontSize:12,boxShadow:"0 12px 35px rgba(15,23,42,.12)"};
export default function Trends(){
 const [range,setRange]=useState<Range>("weekly");
 const [metric,setMetric]=useState<"bp"|"glucose"|"hr">("bp");
 const data=range==="weekly"?weekly:monthly;
 const selected=metrics.find(m=>m.key===metric)!;
 const average=useMemo(()=>Math.round(data.reduce((s,p)=>s+p[metric],0)/data.length),[data,metric]);
 const delta=data[data.length-1][metric]-data[0][metric];
 return <AppLayout>
  <div className="space-y-6">
   <section className="relative overflow-hidden rounded-[26px] border border-slate-200/70 bg-gradient-to-br from-white via-cyan-50/70 to-blue-50/60 p-6 shadow-sm dark:border-white/10 dark:from-slate-900 dark:via-cyan-950/30 dark:to-blue-950/20 sm:p-8">
    <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl"/>
    <div className="relative flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
     <div><div className="flex items-center gap-2 text-[10px] font-bold tracking-[.2em] text-cyan-700 dark:text-cyan-300"><TrendingUp className="h-3.5 w-3.5"/> PATTERN EXPLORER</div><h2 className="mt-3 text-2xl font-bold tracking-tight sm:text-3xl">Understand the shape of your data.</h2><p className="mt-2 max-w-xl text-sm leading-6 text-slate-500 dark:text-slate-400">Explore fictional readings across time, compare sample metrics and inspect how a monitoring summary could be presented.</p></div>
     <div className="flex flex-wrap items-center gap-2"><Badge className="border-0 bg-cyan-700 text-white">SIMULATED DATA</Badge><Tabs value={range} onValueChange={v=>setRange(v as Range)}><TabsList className="bg-white/80 dark:bg-slate-900/70"><TabsTrigger value="weekly">7 days</TabsTrigger><TabsTrigger value="monthly">4 weeks</TabsTrigger></TabsList></Tabs></div>
    </div>
   </section>
   <div className="grid gap-4 md:grid-cols-3">
    {metrics.map(m=>{const I=m.icon;return <button key={m.key} onClick={()=>setMetric(m.key as typeof metric)} className={`rounded-2xl border p-5 text-left shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${metric===m.key?"border-cyan-400 bg-cyan-50/60 ring-2 ring-cyan-500/10 dark:bg-cyan-400/10":"border-slate-200/70 bg-white dark:border-white/10 dark:bg-slate-900"}`}><div className="flex items-center justify-between"><span className="text-xs font-semibold text-slate-500">{m.label}</span><I className="h-4 w-4" style={{color:m.color}}/></div><div className="mt-4 flex items-baseline gap-1.5"><span className="text-3xl font-bold tracking-tight">{m.value}</span><span className="text-xs text-slate-400">{m.unit}</span></div><div className="mt-2 flex items-center justify-between text-[11px]"><span className="text-slate-400">{m.description}</span><span className="font-semibold text-amber-600">{m.change}</span></div></button>})}
   </div>
   <div className="grid gap-5 xl:grid-cols-[1.45fr_.75fr]">
    <Card className="overflow-hidden border-slate-200/70 shadow-sm dark:border-white/10"><CardHeader className="flex flex-row flex-wrap items-start justify-between gap-3"><div><CardTitle className="text-base">{selected.label} trend</CardTitle><p className="mt-1 text-xs text-slate-400">Synthetic samples · {range==="weekly"?"daily":"weekly"} aggregation</p></div><Badge variant="outline">DEMO TRACE</Badge></CardHeader><CardContent><div className="mb-4 flex items-end gap-2"><span className="text-4xl font-bold">{average}</span><span className="pb-1 text-xs text-slate-400">{selected.unit} average</span><span className={`ml-auto flex items-center gap-1 pb-1 text-xs font-semibold ${delta>0?"text-amber-600":"text-emerald-600"}`}>{delta>0?<ArrowUpRight className="h-3.5 w-3.5"/>:<ArrowDownRight className="h-3.5 w-3.5"/>}{Math.abs(delta)} across period</span></div><div className="h-[280px] w-full"><ResponsiveContainer width="100%" height="100%"><AreaChart data={data} margin={{top:8,right:8,left:-20,bottom:0}}><defs><linearGradient id="trendFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor={selected.color} stopOpacity={.25}/><stop offset="95%" stopColor={selected.color} stopOpacity={0}/></linearGradient></defs><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="hsl(var(--border))"/><XAxis dataKey="label" tickLine={false} axisLine={false} tick={{fontSize:11,fill:"#94a3b8"}} dy={10}/><YAxis tickLine={false} axisLine={false} tick={{fontSize:11,fill:"#94a3b8"}} domain={["dataMin - 5","dataMax + 5"]}/><Tooltip contentStyle={tooltipStyle}/><Area type="monotone" dataKey={metric} stroke={selected.color} strokeWidth={2.5} fill="url(#trendFill)" activeDot={{r:5,strokeWidth:3,stroke:"white"}}/></AreaChart></ResponsiveContainer></div><div className="mt-3 flex flex-wrap items-center gap-4 text-[10px] text-slate-400"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full" style={{background:selected.color}}/> {selected.label}</span><span>Values are illustrative, not clinical thresholds.</span></div></CardContent></Card>
    <Card className="border-slate-200/70 shadow-sm dark:border-white/10"><CardHeader><CardTitle className="text-base">Activity context</CardTitle><p className="text-xs text-slate-400">Sample movement volume</p></CardHeader><CardContent><div className="mb-5 flex items-center gap-3"><div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-600 dark:bg-violet-400/10"><Waves className="h-5 w-5"/></div><div><div className="text-2xl font-bold">{Math.round(data.reduce((s,p)=>s+p.steps,0)/data.length).toLocaleString()}</div><div className="text-[11px] text-slate-400">average steps / day (sample)</div></div></div><div className="h-[190px]"><ResponsiveContainer width="100%" height="100%"><LineChart data={data}><CartesianGrid strokeDasharray="3 5" vertical={false} stroke="hsl(var(--border))"/><XAxis dataKey="label" tickLine={false} axisLine={false} tick={{fontSize:10,fill:"#94a3b8"}}/><YAxis hide/><Tooltip contentStyle={tooltipStyle}/><Line type="monotone" dataKey="steps" stroke="#8b5cf6" strokeWidth={2.5} dot={{r:3,fill:"#8b5cf6"}}/></LineChart></ResponsiveContainer></div><div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500 dark:bg-white/5">Activity values are sample context only. No phone pedometer or wearable is connected.</div></CardContent></Card>
   </div>
   <div className="grid gap-5 lg:grid-cols-2">
    <Card className="border-slate-200/70 shadow-sm dark:border-white/10"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><Sparkles className="h-4 w-4 text-cyan-600"/>What changed in this sample?</CardTitle><p className="text-xs text-slate-400">Rule-generated observations, not AI conclusions.</p></CardHeader><CardContent className="space-y-3">{["Systolic sample values vary by 5 mmHg across the selected period.","The resting heart-rate sample changes gradually between observations.","Movement samples vary by day; context is not available for each reading."].map((s,i)=><div key={i} className="flex gap-3 rounded-xl border border-slate-100 p-3 text-xs leading-5 dark:border-white/10"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-cyan-50 text-[10px] font-bold text-cyan-700 dark:bg-cyan-400/10 dark:text-cyan-300">0{i+1}</span>{s}</div>)}</CardContent></Card>
    <Card className="border-slate-200/70 shadow-sm dark:border-white/10"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><ShieldCheck className="h-4 w-4 text-emerald-600"/>How to read this page</CardTitle></CardHeader><CardContent className="space-y-3 text-xs leading-6 text-slate-500 dark:text-slate-400"><p>Trend cards and charts are generated from a fixed synthetic dataset so the public demo works without sensors, accounts or external APIs.</p><p>Changes shown here are descriptive differences between sample points. They do not indicate a diagnosis, deterioration or treatment requirement.</p><div className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-amber-900 dark:bg-amber-400/10 dark:text-amber-100"><Info className="mt-0.5 h-4 w-4 shrink-0"/><span>Prototype only. Do not use these values to make healthcare decisions.</span></div></CardContent></Card>
   </div>
   <div className="flex items-center justify-between border-t border-slate-200 pt-4 text-[11px] text-slate-400 dark:border-white/10"><span className="flex items-center gap-2"><CalendarDays className="h-3.5 w-3.5"/> Sample period · {range==="weekly"?"7 daily observations":"4 weekly observations"}</span><span>Local demonstration · No external data sent</span></div>
  </div>
 </AppLayout>;
}
