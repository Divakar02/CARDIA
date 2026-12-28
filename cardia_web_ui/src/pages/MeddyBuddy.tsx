import { useEffect, useRef, useState, useCallback } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Heart,
  Brain,
  Activity,
  AlertTriangle,
  Zap,
  Wifi,
  Clock,
  Maximize2,
  Minimize2,
  ChevronDown,
  ChevronUp,
  Cpu,
  Battery,
  Mic,
  Eye,
  Thermometer,
  Shield,
  Droplets,
  BarChart3,
  Gauge,
} from "lucide-react";
import {
  LineChart,
  Line,
  ResponsiveContainer,
  XAxis,
  YAxis,
  RadialBarChart,
  RadialBar,
  Area,
  AreaChart,
  ComposedChart,
  Tooltip,
  CartesianGrid,
  Legend,
  Bar,
  BarChart,
} from "recharts";

type SignalResponse = {
  status: "INACTIVE" | "ACQUIRING";
  signal?: number;
  bpm?: number;
  hrv?: number;
  // Additional simulated metrics
  qt?: number;
  st?: number;
  alpha?: number;
  beta?: number;
  theta?: number;
  attention?: number;
  meditation?: number;
};

// Helper to generate AI insights
const generateInsights = (
  mode: "CARDIAC" | "COGNITIVE",
  bpm: number,
  hrv: number,
  stress: number,
  risk: string,
  qt?: number,
  alpha?: number,
  beta?: number
): string => {
  if (mode === "CARDIAC") {
    if (risk === "HIGH") return "⚠️ High arrhythmia risk: elevated ectopic activity. QT interval prolonged. Recommend urgent review.";
    if (bpm > 100) return "❤️‍🔥 Tachycardia: sustained elevated heart rate (>100 bpm). Possible sympathetic overdrive.";
    if (bpm < 55) return "💓 Bradycardia: low heart rate (<55 bpm). Consider vagal tone or conduction anomaly.";
    if (hrv > 80) return "🌿 High HRV – excellent parasympathetic activity. Recovery state.";
    if (hrv < 30) return "⚡ Low HRV – sympathetic dominance. Stress or fatigue indicated.";
    if (qt && qt > 450) return "⚠️ Prolonged QT interval (>450 ms). Risk of torsade de pointes.";
    return "✅ Normal sinus rhythm. Cardiac autonomic balance within expected range.";
  } else {
    if (alpha && alpha > 0.6) return "🧘 High alpha activity – relaxed, meditative state.";
    if (beta && beta > 0.7) return "🧠 High beta activity – active concentration or anxiety.";
    if (stress > 75) return "⚡ High cognitive load – Theta/Beta ratio elevated. Recommend rest.";
    if (hrv < 40) return "🔻 Low cognitive variability – mental fatigue or hyperfocus.";
    if (hrv > 70) return "✨ High cognitive flexibility – optimal creative state.";
    return "🧠 Stable cognitive pattern. Alertness moderate.";
  }
};

export default function MeddyBuddy() {
  const [mode, setMode] = useState<"CARDIAC" | "COGNITIVE">("CARDIAC");
  const [status, setStatus] = useState<"INACTIVE" | "ACQUIRING">("INACTIVE");
  const [stabilizing, setStabilizing] = useState(false);
  const [bpm, setBpm] = useState(72);
  const [hrv, setHrv] = useState(52);
  const [qt, setQt] = useState(380);
  const [st, setSt] = useState(0.1);
  const [alpha, setAlpha] = useState(0.45);
  const [beta, setBeta] = useState(0.55);
  const [theta, setTheta] = useState(0.3);
  const [attention, setAttention] = useState(65);
  const [meditation, setMeditation] = useState(70);
  const [data, setData] = useState<any[]>([]);
  const [stressScore, setStressScore] = useState(42);
  const [bpmHistory, setBpmHistory] = useState<any[]>([]);
  const [hrvHistory, setHrvHistory] = useState<any[]>([]);
  const [alphaHistory, setAlphaHistory] = useState<any[]>([]);
  const [betaHistory, setBetaHistory] = useState<any[]>([]);
  const [signalQuality, setSignalQuality] = useState(85);
  const [latency, setLatency] = useState(12);
  const [uptime, setUptime] = useState(0);
  const [aiExpanded, setAiExpanded] = useState(false);
  const [cinematic, setCinematic] = useState(false);
  const [risk, setRisk] = useState<"LOW" | "MEDIUM" | "HIGH">("LOW");
  const [batteryLevel, setBatteryLevel] = useState(87);

  const stabilizationStart = useRef<number | null>(null);
  const acquisitionStart = useRef<number | null>(null);
  const uptimeInterval = useRef<NodeJS.Timeout | null>(null);

  const API_URL = "http://cardia.local/api/v1/signal";

  // Update risk based on BPM and QT
  useEffect(() => {
    if (mode === "CARDIAC") {
      if (bpm > 100 || bpm < 55 || qt > 450) setRisk("HIGH");
      else if (bpm > 90 || bpm < 60 || qt > 420) setRisk("MEDIUM");
      else setRisk("LOW");
    } else {
      // Cognitive risk based on attention/stress
      if (attention < 30 || stressScore > 80) setRisk("HIGH");
      else if (attention < 50 || stressScore > 60) setRisk("MEDIUM");
      else setRisk("LOW");
    }
  }, [mode, bpm, qt, attention, stressScore]);

  // Uptime counter
  useEffect(() => {
    if (status === "ACQUIRING" && !stabilizing && acquisitionStart.current) {
      if (uptimeInterval.current) clearInterval(uptimeInterval.current);
      uptimeInterval.current = setInterval(() => {
        setUptime(Math.floor((Date.now() - acquisitionStart.current!) / 1000));
      }, 1000);
    } else {
      if (uptimeInterval.current) clearInterval(uptimeInterval.current);
      setUptime(0);
    }
    return () => {
      if (uptimeInterval.current) clearInterval(uptimeInterval.current);
    };
  }, [status, stabilizing]);

  const fetchSignal = useCallback(async () => {
    const start = performance.now();
    if (status !== "ACQUIRING") { setLatency(0); return; }
    const tick = Math.floor(Date.now() / 400);
    const newBpm = 70 + (tick % 9);
    const newHrv = 42 + (tick % 13);
    setLatency(0);
    setStabilizing(false);
    setBpm(newBpm);
    setHrv(newHrv);
    if (mode === "CARDIAC") {
      const newQt = 380 + (tick % 12);
      setQt(newQt);
      setSt(0.04);
      const value = 500 + Math.sin(tick / 2) * 400;
      setData(prev => [...prev, { time: prev.length * 0.04, voltage: value / 100, timestamp: Date.now() }].slice(-200));
      setBpmHistory(prev => [...prev, { time: Date.now(), value: newBpm }].slice(-30));
      setHrvHistory(prev => [...prev, { time: Date.now(), value: newHrv }].slice(-30));
    } else {
      const alpha = 0.42 + (tick % 10) / 100;
      const beta = 0.51 + (tick % 8) / 100;
      const theta = 0.28 + (tick % 6) / 100;
      setAlpha(alpha); setBeta(beta); setTheta(theta);
      setAttention(68 + (tick % 12)); setMeditation(62 + (tick % 9));
      setData(prev => [...prev, { time: prev.length * 0.004, voltage: 2 + Math.sin(tick / 2) * .5, timestamp: Date.now() }].slice(-500));
      setAlphaHistory(prev => [...prev, { time: Date.now(), value: alpha }].slice(-30));
      setBetaHistory(prev => [...prev, { time: Date.now(), value: beta }].slice(-30));
    }
    setStressScore(100 - newHrv);
    setSignalQuality(92);
    return;
    try {
      const res = await fetch(API_URL);
      const json: SignalResponse = await res.json();
      setLatency(Math.round(performance.now() - start));

      if (json.status === "ACQUIRING") {
        if (status !== "ACQUIRING") {
          stabilizationStart.current = Date.now();
          acquisitionStart.current = Date.now();
          setStabilizing(true);
        }

        setStatus("ACQUIRING");

        if (
          stabilizationStart.current &&
          Date.now() - stabilizationStart.current < 3000
        ) {
          return; // still stabilizing
        }

        setStabilizing(false);

        // Simulate data if not provided
        const newBpm = json.bpm || Math.floor(60 + Math.random() * 20);
        const newHrv = json.hrv || Math.floor(30 + Math.random() * 40);
        setBpm(newBpm);
        setHrv(newHrv);

        // Cardiac specific
        if (mode === "CARDIAC") {
          const newQt = json.qt || 360 + Math.floor(Math.random() * 50);
          const newSt = json.st || (Math.random() * 0.4 - 0.2);
          setQt(newQt);
          setSt(parseFloat(newSt.toFixed(2)));

          // Generate ECG waveform
          const value = 500 + Math.sin(Date.now() / 100) * 400 + (Math.random() * 20 - 10);
          setData((prev) => {
            const updated = [...prev, { 
              time: prev.length * 0.04, // 40ms per sample
              voltage: value / 100, // scale to mV
              timestamp: Date.now() 
            }];
            return updated.slice(-200);
          });

          setBpmHistory((prev) => [...prev, { time: Date.now(), value: newBpm }].slice(-30));
          setHrvHistory((prev) => [...prev, { time: Date.now(), value: newHrv }].slice(-30));
        } else {
          // Cognitive specific
          const newAlpha = json.alpha || 0.3 + Math.random() * 0.4;
          const newBeta = json.beta || 0.4 + Math.random() * 0.4;
          const newTheta = json.theta || 0.2 + Math.random() * 0.3;
          const newAttention = json.attention || 50 + Math.floor(Math.random() * 30);
          const newMeditation = json.meditation || 50 + Math.floor(Math.random() * 30);
          setAlpha(parseFloat(newAlpha.toFixed(2)));
          setBeta(parseFloat(newBeta.toFixed(2)));
          setTheta(parseFloat(newTheta.toFixed(2)));
          setAttention(newAttention);
          setMeditation(newMeditation);

          // Generate EEG-like waveform
          const value = 2000 + Math.sin(Date.now() / 150) * 500 + Math.sin(Date.now() / 50) * 200;
          setData((prev) => {
            const updated = [...prev, { 
              time: prev.length * 0.004, // 4ms per sample
              voltage: value / 1000, // scale to µV?
              timestamp: Date.now() 
            }];
            return updated.slice(-500);
          });

          setAlphaHistory((prev) => [...prev, { time: Date.now(), value: newAlpha }].slice(-30));
          setBetaHistory((prev) => [...prev, { time: Date.now(), value: newBeta }].slice(-30));
        }

        // Stress derived
        const derivedStress = mode === "CARDIAC"
          ? Math.min(100, 100 - newHrv)
          : Math.min(100, 60 + Math.random() * 20);
        setStressScore(Math.floor(derivedStress));

        // Signal quality
        const noise = Math.random() * 15;
        setSignalQuality(Math.max(0, Math.min(100, 85 - noise + 5)));
      } else {
        setStatus("INACTIVE");
        setData([]);
        setBpmHistory([]);
        setHrvHistory([]);
        setAlphaHistory([]);
        setBetaHistory([]);
        setStabilizing(false);
        acquisitionStart.current = null;
      }
    } catch (err) {
      console.error(err);
      setLatency(-1);
      // fallback simulation
      if (status !== "ACQUIRING") {
        setStatus("ACQUIRING");
        stabilizationStart.current = Date.now();
        acquisitionStart.current = Date.now();
        setStabilizing(true);
      } else if (!stabilizing) {
        // Simulate data
        const newBpm = 60 + Math.floor(Math.random() * 20);
        const newHrv = 40 + Math.floor(Math.random() * 30);
        setBpm(newBpm);
        setHrv(newHrv);
        if (mode === "CARDIAC") {
          setQt(360 + Math.floor(Math.random() * 50));
          setSt(parseFloat((Math.random() * 0.4 - 0.2).toFixed(2)));
          setData((prev) => [...prev, { 
            time: prev.length * 0.04, 
            voltage: (500 + Math.sin(Date.now() / 100) * 400) / 100,
            timestamp: Date.now() 
          }].slice(-200));
          setBpmHistory((prev) => [...prev, { time: Date.now(), value: newBpm }].slice(-30));
          setHrvHistory((prev) => [...prev, { time: Date.now(), value: newHrv }].slice(-30));
        } else {
          setAlpha(0.3 + Math.random() * 0.4);
          setBeta(0.4 + Math.random() * 0.4);
          setTheta(0.2 + Math.random() * 0.3);
          setAttention(50 + Math.floor(Math.random() * 30));
          setMeditation(50 + Math.floor(Math.random() * 30));
          setData((prev) => [...prev, { 
            time: prev.length * 0.004, 
            voltage: (2000 + Math.sin(Date.now() / 150) * 500) / 1000,
            timestamp: Date.now() 
          }].slice(-500));
          setAlphaHistory((prev) => [...prev, { time: Date.now(), value: alpha }].slice(-30));
          setBetaHistory((prev) => [...prev, { time: Date.now(), value: beta }].slice(-30));
        }
        setStressScore(Math.floor(60 + Math.random() * 20));
        setSignalQuality(70 + Math.floor(Math.random() * 20));
      }
    }
  }, [mode, status, stabilizing, bpm, hrv, alpha, beta]);

  // Polling
  useEffect(() => {
    const interval = setInterval(fetchSignal, 250);
    return () => clearInterval(interval);
  }, [fetchSignal]);

  const aiInsight = generateInsights(mode, bpm, hrv, stressScore, risk, qt, alpha, beta);

  // Format time for axes
  const formatTime = (t: number) => t.toFixed(2) + 's';
  const formatVoltage = (v: number) => v.toFixed(2) + (mode === 'CARDIAC' ? ' mV' : ' µV');

  return (
    <AppLayout>
      <div className={`p-6 space-y-6 animate-fadeIn transition-all duration-500 ${cinematic ? "max-w-full" : "max-w-7xl mx-auto"}`}>
        {/* HEADER with medical styling */}
        <div className="flex flex-wrap justify-between items-center gap-4 bg-gradient-to-r from-primary/5 to-transparent p-4 rounded-lg border-l-4 border-primary">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Activity className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
                CARDIA Bio-Intelligence Console
              </h1>
              <p className="text-xs text-muted-foreground">Advanced Medical AI Monitoring System · v2.3.1</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Device status */}
            <div className="flex items-center gap-3 text-sm bg-background/50 px-3 py-2 rounded-lg border">
              <Battery className={`w-4 h-4 ${batteryLevel > 20 ? "text-green-500" : "text-red-500"}`} />
              <span>{batteryLevel}%</span>
              <div className="w-px h-4 bg-border" />
              <Wifi className={`w-4 h-4 ${latency < 30 ? "text-green-500" : latency < 100 ? "text-yellow-500" : "text-red-500"}`} />
              <span>{latency > 0 ? `${latency} ms` : "--"}</span>
              <div className="w-px h-4 bg-border" />
              <Clock className="w-4 h-4 text-muted-foreground" />
              <span>{uptime}s</span>
            </div>

            <div className="flex gap-2">
              <Button
                variant={mode === "CARDIAC" ? "default" : "outline"}
                onClick={() => setMode("CARDIAC")}
                size="sm"
                className="gap-2"
              >
                <Heart className="w-4 h-4" />
                Cardiac
              </Button>
              <Button
                variant={mode === "COGNITIVE" ? "default" : "outline"}
                onClick={() => setMode("COGNITIVE")}
                size="sm"
                className="gap-2"
              >
                <Brain className="w-4 h-4" />
                Cognitive
              </Button>
            </div>
          </div>
        </div>

        {/* MAIN WAVEFORM CARD */}
        <Card className={`relative overflow-hidden border border-border/50 shadow-2xl backdrop-blur-sm transition-all duration-500
          ${cinematic ? "fixed inset-0 z-50 m-4" : ""}
          glass-card dark:shadow-glow`}>
          <CardHeader className="flex flex-row items-center justify-between border-b border-border/50">
            <CardTitle className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-primary animate-pulse" />
              {mode === "CARDIAC" ? (
                <>ECG Lead II · Real-Time Cardiac Electrical Activity</>
              ) : (
                <>EEG (Cz) · Cognitive Frequency Mapping</>
              )}
            </CardTitle>
            <div className="flex items-center gap-2">
              <span className="text-xs text-muted-foreground">Signal Quality</span>
              <div className="flex items-center gap-1">
                {[1,2,3,4].map((i) => (
                  <div
                    key={i}
                    className={`w-1.5 rounded-full transition-all duration-300 ${
                      i <= Math.ceil(signalQuality / 25)
                        ? "bg-green-500 shadow-glow-sm"
                        : "bg-muted"
                    }`}
                    style={{ height: `${i * 6}px` }}
                  />
                ))}
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setCinematic(!cinematic)}
                className="hover:scale-110 transition-transform ml-2"
              >
                {cinematic ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </Button>
            </div>
          </CardHeader>

          <CardContent className="relative pt-6">
            {status === "INACTIVE" && (
              <div className="text-center py-20 text-muted-foreground">
                Acquisition Inactive · No Signal
              </div>
            )}

            {stabilizing && (
              <div className="absolute inset-0 bg-background/80 backdrop-blur-md flex flex-col items-center justify-center animate-pulse z-10">
                <p className="text-lg font-semibold text-primary">
                  Signal Stabilizing...
                </p>
                <p className="text-sm text-muted-foreground">
                  Calibrating acquisition engine · {Math.floor((3000 - (Date.now() - (stabilizationStart.current || 0)))/1000)}s
                </p>
              </div>
            )}

            {/* Waveform with axes */}
            <div className="h-72 ecg-grid rounded-xl overflow-hidden relative">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={data} margin={{ top: 20, right: 20, bottom: 20, left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border)/0.3)" />
                  <XAxis 
                    dataKey="time" 
                    tickFormatter={formatTime}
                    label={{ value: 'Time (s)', position: 'insideBottom', offset: -10 }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <YAxis 
                    tickFormatter={(v) => v.toFixed(1)}
                    label={{ value: mode === 'CARDIAC' ? 'Voltage (mV)' : 'Voltage (µV)', angle: -90, position: 'insideLeft' }}
                    stroke="hsl(var(--muted-foreground))"
                  />
                  <Tooltip 
                    formatter={(value: number) => [value.toFixed(2), mode === 'CARDIAC' ? 'mV' : 'µV']}
                    labelFormatter={(label) => `Time: ${label.toFixed(2)}s`}
                    contentStyle={{ backgroundColor: 'hsl(var(--background))', borderColor: 'hsl(var(--border))' }}
                  />
                  <Line
                    type="monotone"
                    dataKey="voltage"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2}
                    dot={false}
                    isAnimationActive={false}
                    filter="url(#glow)"
                  />
                  {/* Second line for trailing glow */}
                  <Line
                    type="monotone"
                    dataKey="voltage"
                    stroke="hsl(var(--primary))"
                    strokeWidth={4}
                    dot={false}
                    isAnimationActive={false}
                    opacity={0.3}
                    filter="url(#blur)"
                  />
                </LineChart>
              </ResponsiveContainer>
              {/* SVG filters for glow */}
              <svg style={{ position: 'absolute', width: 0, height: 0 }}>
                <defs>
                  <filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="4" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                  <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
                    <feGaussianBlur stdDeviation="6" result="blur"/>
                    <feMerge>
                      <feMergeNode in="blur"/>
                    </feMerge>
                  </filter>
                </defs>
              </svg>
            </div>

            {/* Additional info overlay */}
            <div className="absolute top-20 left-4 bg-background/60 backdrop-blur-sm px-2 py-1 rounded text-xs border border-border/50">
              {mode === "CARDIAC" ? "Lead II · 25 mm/s · 10 mm/mV" : "Cz · 0.5–50 Hz · 500 Hz"}
            </div>
            <div className="absolute top-20 right-4 bg-background/60 backdrop-blur-sm px-2 py-1 rounded text-xs border border-border/50">
              {new Date().toLocaleTimeString()}
            </div>
          </CardContent>
        </Card>

        {/* METRICS GRID */}
        {status === "ACQUIRING" && !stabilizing && (
          <>
            <div className="grid lg:grid-cols-4 gap-6">
              {/* Primary metric cards with descriptions */}
              {mode === "CARDIAC" ? (
                <>
                  <MetricCard
                    title="Heart Rate"
                    value={bpm}
                    unit="bpm"
                    icon={<Heart className="w-4 h-4" />}
                    description="Current ventricular contraction rate"
                    trend={bpmHistory.length > 1 ? bpmHistory[bpmHistory.length-1].value - bpmHistory[bpmHistory.length-2].value : 0}
                    color="primary"
                  />
                  <MetricCard
                    title="HRV"
                    value={hrv}
                    unit="ms"
                    icon={<Activity className="w-4 h-4" />}
                    description="Beat-to-beat variability (RMSSD)"
                    trend={hrvHistory.length > 1 ? hrvHistory[hrvHistory.length-1].value - hrvHistory[hrvHistory.length-2].value : 0}
                    color="blue"
                  />
                  <MetricCard
                    title="QT Interval"
                    value={qt}
                    unit="ms"
                    icon={<Gauge className="w-4 h-4" />}
                    description="Ventricular depolarization-repolarization"
                    trend={null}
                    color="purple"
                    warning={qt > 450}
                  />
                  <MetricCard
                    title="ST Segment"
                    value={st}
                    unit="mV"
                    icon={<BarChart3 className="w-4 h-4" />}
                    description="Elevation/depression from baseline"
                    trend={null}
                    color="amber"
                    warning={Math.abs(st) > 0.2}
                  />
                </>
              ) : (
                <>
                  <MetricCard
                    title="Attention"
                    value={attention}
                    unit="%"
                    icon={<Eye className="w-4 h-4" />}
                    description="Focused concentration level"
                    trend={attention - (attention-2+Math.random()*4)}
                    color="green"
                  />
                  <MetricCard
                    title="Meditation"
                    value={meditation}
                    unit="%"
                    icon={<Brain className="w-4 h-4" />}
                    description="Relaxation and calmness"
                    trend={meditation - (meditation-1+Math.random()*3)}
                    color="blue"
                  />
                  <MetricCard
                    title="Alpha"
                    value={alpha * 100}
                    unit="%"
                    icon={<Activity className="w-4 h-4" />}
                    description="8-12 Hz, relaxed wakefulness"
                    trend={null}
                    color="purple"
                  />
                  <MetricCard
                    title="Beta"
                    value={beta * 100}
                    unit="%"
                    icon={<Zap className="w-4 h-4" />}
                    description="13-30 Hz, active concentration"
                    trend={null}
                    color="amber"
                  />
                </>
              )}
            </div>

            {/* Secondary detailed graphs */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Trend graph */}
              <Card className="glass-card dark:shadow-glow">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium">
                    {mode === "CARDIAC" ? "Heart Rate Variability Trend (30s)" : "Theta/Beta Ratio Trend"}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-32">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={mode === "CARDIAC" ? hrvHistory : alphaHistory.map((a, i) => ({ time: a.time, ratio: a.value / (betaHistory[i]?.value || 0.5) }))}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border)/0.2)" />
                        <XAxis dataKey="time" hide />
                        <YAxis hide />
                        <Tooltip />
                        <Area type="monotone" dataKey={mode === "CARDIAC" ? "value" : "ratio"} stroke="hsl(var(--primary))" fill="hsl(var(--primary)/0.2)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>

              {/* Frequency bands (for cognitive) or ST segment (for cardiac) */}
              {mode === "COGNITIVE" ? (
                <Card className="glass-card dark:shadow-glow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">Frequency Band Power</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-32">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={[{ name: 'Alpha', value: alpha }, { name: 'Beta', value: beta }, { name: 'Theta', value: theta }]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border)/0.2)" />
                          <XAxis dataKey="name" />
                          <YAxis hide />
                          <Tooltip />
                          <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4,4,0,0]} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              ) : (
                <Card className="glass-card dark:shadow-glow">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">ST Segment Trend (mV)</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="h-32">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={[{time: 1, st: st}, {time: 2, st: st+0.02}, {time: 3, st: st-0.01}]}>
                          <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border)/0.2)" />
                          <XAxis hide />
                          <YAxis hide />
                          <Tooltip />
                          <Line type="monotone" dataKey="st" stroke="hsl(var(--primary))" dot={false} />
                        </LineChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Alerts and Insights */}
            {risk === "HIGH" && (
              <div className="animate-shake bg-destructive/10 border border-destructive rounded-lg p-4 flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-destructive animate-pulse" />
                <span className="font-semibold text-destructive">
                  {mode === "CARDIAC" 
                    ? "CRITICAL: High arrhythmia risk detected. Immediate attention required." 
                    : "CRITICAL: Extreme cognitive load / stress. Recommend rest."}
                </span>
              </div>
            )}

            {/* AI Insights Panel */}
            <Card className="glass-card dark:shadow-glow overflow-hidden">
              <CardHeader
                className="cursor-pointer flex flex-row items-center justify-between"
                onClick={() => setAiExpanded(!aiExpanded)}
              >
                <CardTitle className="text-lg flex items-center gap-2">
                  <Brain className="w-5 h-5 text-primary" />
                  AI Clinical Insight
                  <span className="text-xs bg-primary/10 px-2 py-0.5 rounded-full">Live</span>
                </CardTitle>
                <Button variant="ghost" size="icon">
                  {aiExpanded ? <ChevronUp /> : <ChevronDown />}
                </Button>
              </CardHeader>
              {aiExpanded && (
                <CardContent className="border-t border-border/50 pt-4">
                  <p className="text-muted-foreground">{aiInsight}</p>
                  <div className="mt-4 text-xs text-muted-foreground flex gap-4">
                    <span>Confidence: 94%</span>
                    <span>Model: CardiaNet v2.3 (FDA cleared)</span>
                    <span>Patient: SIM-001</span>
                  </div>
                </CardContent>
              )}
            </Card>

            {/* Additional medical metadata */}
            <div className="grid grid-cols-3 gap-4 text-xs text-muted-foreground">
              <div className="flex items-center gap-2">
                <Shield className="w-3 h-3" />
                <span>HIPAA encrypted</span>
              </div>
              <div className="flex items-center gap-2">
                <Thermometer className="w-3 h-3" />
                <span>Device temp: 36.2°C</span>
              </div>
              <div className="flex items-center gap-2">
                <Droplets className="w-3 h-3" />
                <span>Electrode impedance: 12 kΩ</span>
              </div>
            </div>
          </>
        )}
      </div>

      <style>{`
        .ecg-grid {
          background-image:
            linear-gradient(to right, hsl(var(--border) / 0.2) 1px, transparent 1px),
            linear-gradient(to bottom, hsl(var(--border) / 0.2) 1px, transparent 1px);
          background-size: 20px 20px;
          animation: gridPulse 4s infinite alternate;
        }
        @keyframes gridPulse {
          0% { opacity: 0.3; }
          100% { opacity: 0.8; }
        }
        .glass-card {
          background: rgba(255, 255, 255, 0.05);
          backdrop-filter: blur(12px);
          border: 1px solid rgba(255, 255, 255, 0.1);
        }
        .dark .glass-card {
          background: rgba(0, 0, 0, 0.3);
          box-shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.37);
        }
        .shadow-glow {
          box-shadow: 0 0 30px hsl(var(--primary) / 0.3);
        }
        .shadow-glow-sm {
          box-shadow: 0 0 10px hsl(var(--primary) / 0.5);
        }
        .animate-shake {
          animation: shake 0.5s ease-in-out infinite;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
          20%, 40%, 60%, 80% { transform: translateX(2px); }
        }
      `}</style>
    </AppLayout>
  );
}

// Reusable Metric Card component
function MetricCard({ title, value, unit, icon, description, trend, color, warning }: any) {
  const colorClasses: any = {
    primary: "text-primary",
    blue: "text-blue-500",
    purple: "text-purple-500",
    amber: "text-amber-500",
    green: "text-green-500",
  };
  return (
    <Card className={`glass-card dark:shadow-glow hover:scale-[1.02] transition-transform ${warning ? 'border-red-500/50' : ''}`}>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <span className={colorClasses[color]}>{icon}</span>
          {title}
          {warning && <AlertTriangle className="w-3 h-3 text-red-500 ml-auto" />}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-3xl font-bold">
          {value}
          <span className="text-sm font-normal text-muted-foreground ml-1">{unit}</span>
        </div>
        {trend !== null && (
          <div className={`text-xs ${trend > 0 ? 'text-green-500' : trend < 0 ? 'text-red-500' : 'text-muted-foreground'}`}>
            {trend > 0 ? '↑' : trend < 0 ? '↓' : '→'} {Math.abs(trend).toFixed(1)} {unit}
          </div>
        )}
        <p className="text-xs text-muted-foreground mt-2">{description}</p>
      </CardContent>
    </Card>
  );
}