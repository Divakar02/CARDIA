// app/heartbeat-analysis/page.tsx - UPDATED
"use client";

import { useState, useEffect, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Heart,
  Radio,
  Bell,
  AlertTriangle,
  Phone,
  MessageSquare,
  Activity,
  Clock,
  Cpu,
  Wifi,
  Database,
  Zap,
  Battery,
  Thermometer,
  Download,
  Share2,
  Copy,
  Printer,
  FileText,
  Signal,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import HeartbeatChart from "@/components/heartbeat/HeartbeatChart";
import VitalSignsGrid from "@/components/heartbeat/VitalSignsGrid";
import StatusHeader from "@/components/heartbeat/StatusHeader";
import AlertPanel from "@/components/heartbeat/AlertPanel";
import DataExport from "@/components/heartbeat/DataExport";

/* ================= CONFIG ================= */
const VITALS_API = "http://192.168.1.123/vitals";

// Enhanced mock data with realistic rhythms
const SAFE_MOCK_VITALS_BASE = {
  spo2: 98,
  respiration: 15,
  pulse_strength: 80,
  stress_index: 25,
  temperature: 36.5,
  battery: 87,
};

/* ================= RHYTHMIC HEARTBEAT SIMULATION ================= */
// Realistic heartbeat pattern (60 seconds of realistic variation)
const HEARTBEAT_PATTERN = [
  68, 69, 70, 71, 72, 73, 74, 73, 72, 71, 70, 69, 68, 69, 70, 71, 72, 73, 74, 75,
  76, 75, 74, 73, 72, 71, 70, 71, 72, 73, 74, 75, 76, 75, 74, 73, 72, 71, 70, 69,
  70, 71, 72, 73, 74, 75, 74, 73, 72, 71, 70, 69, 70, 71, 72, 73, 72, 71, 70, 69
];

/* ================= MAIN COMPONENT ================= */
export default function HeartbeatAnalysis() {
  const { toast } = useToast();
  const [heartbeatData, setHeartbeatData] = useState<any[]>([]);
  const [currentVitals, setCurrentVitals] = useState({
    bpm: 72,
    ...SAFE_MOCK_VITALS_BASE
  });
  const [alertState, setAlertState] = useState<"normal" | "warning" | "critical">("normal");
  const [sensorConnected, setSensorConnected] = useState(false);
  const [simulatedMode, setSimulatedMode] = useState(true);
  const [rawJson, setRawJson] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [timeAboveThreshold, setTimeAboveThreshold] = useState(0);
  const [patternIndex, setPatternIndex] = useState(0);
  const patternIndexRef = useRef(0);

  // Initialize chart data with rhythmic pattern
  useEffect(() => {
    const initData = Array.from({ length: 60 }).map((_, i) => ({
      time: i,
      bpm: HEARTBEAT_PATTERN[i % HEARTBEAT_PATTERN.length],
      spo2: 98 + Math.sin(i * 0.1) * 0.5,
      stress: 25 + Math.sin(i * 0.05) * 5,
    }));
    setHeartbeatData(initData);
    setTimeout(() => setIsLoading(false), 800);
  }, []);

  // Real-time fetch loop with improved fallback
  useEffect(() => {
    let isMounted = true;
    
    const fetchData = async () => {
      const simulatedBpm = HEARTBEAT_PATTERN[patternIndexRef.current % HEARTBEAT_PATTERN.length];
      patternIndexRef.current = (patternIndexRef.current + 1) % HEARTBEAT_PATTERN.length;
      const simulatedVitals = { bpm: simulatedBpm, spo2: 97 + (patternIndexRef.current % 2), respiration: 14 + (patternIndexRef.current % 3), pulse_strength: 78 + (patternIndexRef.current % 7), stress_index: 24 + (patternIndexRef.current % 9), temperature: 36.5, battery: 87 };
      setSensorConnected(false); setSimulatedMode(true); setCurrentVitals(simulatedVitals); setAlertState("normal");
      setHeartbeatData(previous => [...previous.slice(-59), { time: (previous[previous.length-1]?.time ?? 0) + 1, bpm: simulatedBpm, spo2: simulatedVitals.spo2, stress: simulatedVitals.stress_index }]);
      setIsLoading(false);
      return;
      try {
        const res = await fetch(VITALS_API, { 
          cache: "no-store",
          headers: {
            'Cache-Control': 'no-cache',
            'Pragma': 'no-cache'
          }
        });
        
        if (!res.ok) throw new Error(`API Error: ${res.status}`);

        const json = await res.json();
        
        if (!isMounted) return;
        
        setRawJson(json);

        if (json.status === "NO_HAND") {
          // No hand detected - use rhythmic simulation
          setSensorConnected(false);
          setSimulatedMode(true);
          
          const simulatedBpm = HEARTBEAT_PATTERN[patternIndexRef.current % HEARTBEAT_PATTERN.length];
          patternIndexRef.current = (patternIndexRef.current + 1) % HEARTBEAT_PATTERN.length;
                    
          const round2 = (v: number) => Number(v.toFixed(2));

          const newVitals = {
            bpm: simulatedBpm,
            spo2: round2(97 + Math.random() * 1.5),
            respiration: round2(15 + Math.random() * 2),
            pulse_strength: round2(78 + Math.random() * 4),
            stress_index: round2(25 + Math.random() * 10),
            temperature: round2(36.5 + Math.random() * 0.3),
            battery: round2(85 + Math.random() * 3),
          };

          
          const newData = [...heartbeatData.slice(1)];
          newData.push({
            time: heartbeatData[heartbeatData.length - 1]?.time + 1 || 0,
            bpm: simulatedBpm,
            spo2: newVitals.spo2,
            stress: newVitals.stress_index,
          });
          
          if (isMounted) {
            setHeartbeatData(newData);
            setCurrentVitals(newVitals);
            setAlertState("normal");
            setTimeAboveThreshold(0);
          }
          return;
        }

        if (json.status === "LIVE") {
          // Live sensor data
          setSensorConnected(true);
          setSimulatedMode(false);
          
        const round2 = (v: number, fallback: number) =>
          typeof v === "number" ? Number(v.toFixed(2)) : fallback;

        const newVitals = {
          bpm: typeof json.bpm === "number" ? json.bpm : 72,
          spo2: round2(json.spo2, 98),
          respiration: round2(json.respiration, 15),
          pulse_strength: round2(json.pulse_strength, 80),
          stress_index: round2(json.stress_index, 25),
          temperature: round2(json.temperature, 36.5),
          battery: round2(json.battery, 87),
        };

          
          setCurrentVitals(newVitals);
          
          // Update chart data
          const newData = [...heartbeatData.slice(1)];
          newData.push({
            time: heartbeatData[heartbeatData.length - 1]?.time + 1 || 0,
            bpm: newVitals.bpm,
            spo2: newVitals.spo2,
            stress: newVitals.stress_index,
          });
          
          if (isMounted) {
            setHeartbeatData(newData);

            // Alert logic
            if (newVitals.bpm > 110) {
              setAlertState("critical");
              setTimeAboveThreshold(t => t + 1);
            } else if (newVitals.bpm > 90) {
              setAlertState("warning");
              setTimeAboveThreshold(t => t + 1);
            } else {
              setAlertState("normal");
              setTimeAboveThreshold(0);
            }
          }
        }
      } catch (error) {
        // Enhanced fallback with rhythmic data
        if (!isMounted) return;
        
        console.log("Fallback to simulated data:", error);
        setSensorConnected(false);
        setSimulatedMode(true);
        setRawJson({ 
          mode: "SAFE_SIMULATION",
          timestamp: new Date().toISOString(),
          message: "Using rhythmic simulation data"
        });
        
        const simulatedBpm = HEARTBEAT_PATTERN[patternIndexRef.current % HEARTBEAT_PATTERN.length];
        patternIndexRef.current = (patternIndexRef.current + 1) % HEARTBEAT_PATTERN.length;
        
        const newVitals = {
          bpm: simulatedBpm,
          spo2: 97 + Math.random() * 1.5,
          respiration: 15 + Math.random() * 2,
          pulse_strength: 78 + Math.random() * 4,
          stress_index: 25 + Math.random() * 10,
          temperature: 36.5 + Math.random() * 0.3,
          battery: 85 + Math.random() * 3,
        };
        
        const newData = [...heartbeatData.slice(1)];
        newData.push({
          time: heartbeatData[heartbeatData.length - 1]?.time + 1 || 0,
          bpm: simulatedBpm,
          spo2: newVitals.spo2,
          stress: newVitals.stress_index,
        });
        
        setHeartbeatData(newData);
        setCurrentVitals(newVitals);
        setAlertState("normal");
        setTimeAboveThreshold(0);
      }
    };

    const interval = setInterval(fetchData, 1000);
    
    // Initial fetch
    fetchData();

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [heartbeatData]);

  // Export functionality
  const handleExport = (format: 'json' | 'csv' | 'pdf' = 'json') => {
    const data = {
      vitals: currentVitals,
      history: heartbeatData.slice(-60), // Last 60 readings
      metadata: {
        exportedAt: new Date().toISOString(),
        sensorConnected,
        simulatedMode,
        alertState,
      }
    };

    if (format === 'json') {
      const dataStr = JSON.stringify(data, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cardia-vitals-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Data Exported",
        description: "Vital signs data exported as JSON",
      });
    } else if (format === 'csv') {
      const headers = ['Time', 'BPM', 'SpO2', 'Stress', 'Respiration', 'Pulse Strength'];
      const csvRows = [
        headers.join(','),
        ...heartbeatData.map(d => 
          [d.time, d.bpm, d.spo2, d.stress, currentVitals.respiration, currentVitals.pulse_strength].join(',')
        )
      ];
      const csv = csvRows.join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `cardia-vitals-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast({
        title: "Data Exported",
        description: "Vital signs data exported as CSV",
      });
    } else {
      // PDF would require a library like jsPDF
      toast({
        title: "PDF Export",
        description: "PDF export feature coming soon",
        variant: "default",
      });
    }
  };

  // Share functionality
  const handleShare = async () => {
    const shareData = {
      title: "CARDIA Vital Signs",
      text: `Current vitals: ${currentVitals.bpm} BPM, ${currentVitals.spo2}% SpO2, ${currentVitals.respiration} breaths/min`,
      url: window.location.href,
    };

    if (navigator.share && navigator.canShare(shareData)) {
      try {
        await navigator.share(shareData);
        toast({
          title: "Shared Successfully",
          description: "Vital signs data shared",
        });
      } catch (error) {
        console.log('Sharing cancelled', error);
      }
    } else {
      // Fallback: Copy to clipboard
      const textToCopy = `CARDIA Vital Signs Report\n\n` +
        `Current Status: ${alertState.toUpperCase()}\n` +
        `Heart Rate: ${currentVitals.bpm} BPM\n` +
        `Oxygen Saturation: ${currentVitals.spo2}%\n` +
        `Respiration: ${currentVitals.respiration} breaths/min\n` +
        `Stress Index: ${currentVitals.stress_index}%\n` +
        `Pulse Strength: ${currentVitals.pulse_strength}%\n` +
        `Temperature: ${currentVitals.temperature}°C\n` +
        `Time Elevated: ${timeAboveThreshold}s\n` +
        `Sensor: ${sensorConnected ? 'Connected' : 'Simulated'}\n` +
        `Timestamp: ${new Date().toLocaleString()}`;
      
      navigator.clipboard.writeText(textToCopy).then(() => {
        toast({
          title: "Copied to Clipboard",
          description: "Vital signs summary copied",
        });
      });
    }
  };

  return (
    <AppLayout>
      <div className="min-h-screen bg-gradient-to-br from-background via-secondary/5 to-background transition-all duration-500">
        {/* Animated Background Elements */}
        <div className="fixed inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-primary/5 rounded-full blur-3xl animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-destructive/5 rounded-full blur-3xl animate-pulse delay-700" />
        </div>

        <div className="relative z-10 p-4 md:p-6 lg:p-8 space-y-6 animate-fade-in">
          {/* Header - REMOVED ThemeToggle since it's in AppLayout */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <div className={cn(
                  "relative p-3 rounded-2xl backdrop-blur-sm border",
                  alertState === "critical" 
                    ? "bg-gradient-to-br from-destructive/20 to-destructive/5 border-destructive/20 animate-pulse"
                    : alertState === "warning"
                    ? "bg-gradient-to-br from-warning/20 to-warning/5 border-warning/20"
                    : "bg-gradient-to-br from-primary/20 to-primary/5 border-primary/20"
                )}>
                  <Heart className={cn(
                    "w-8 h-8",
                    alertState === "critical" 
                      ? "text-destructive animate-heartbeat"
                      : alertState === "warning"
                      ? "text-warning"
                      : "text-primary"
                  )} />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-current rounded-full animate-ping opacity-75" />
                </div>
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-primary/70">
                    FEEL YOUR BEAT 
                  </h1>
                  <p className="text-muted-foreground flex items-center gap-2">
                    <span className={cn(
                      "inline-flex w-2 h-2 rounded-full animate-pulse",
                      sensorConnected ? "bg-green-500" : "bg-amber-500"
                    )}></span>
                    Real-time MAX30102 Telemetry with AI-Powered Insights
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="flex gap-2">
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2 hover:bg-primary/10"
                  onClick={() => handleExport('json')}
                >
                  <Download className="w-4 h-4" />
                  Export JSON
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2 hover:bg-primary/10"
                  onClick={() => handleExport('csv')}
                >
                  <FileText className="w-4 h-4" />
                  Export CSV
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="gap-2 hover:bg-primary/10"
                  onClick={handleShare}
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </Button>
              </div>
            </div>
          </div>

          {/* Status Header */}
          <StatusHeader 
            sensorConnected={sensorConnected}
            simulatedMode={simulatedMode}
            alertState={alertState}
            timeAboveThreshold={timeAboveThreshold}
            currentBpm={currentVitals.bpm}
          />

          {/* Main Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Main Chart */}
            <div className="lg:col-span-2 space-y-6">
              {/* Chart Container */}
              <Card className="border-0 shadow-2xl backdrop-blur-sm bg-card/95 overflow-hidden group hover:shadow-3xl transition-all duration-300">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2 text-xl">
                        <Activity className="w-5 h-5 text-primary animate-pulse" />
                        Live Cardiac Rhythm
                      </CardTitle>
                      <CardDescription>
                        Real-time BPM waveform with anomaly detection
                      </CardDescription>
                    </div>
                    <Badge variant="outline" className="gap-1 animate-fade-in">
                      {sensorConnected ? (
                        <>
                          <Signal className="w-3 h-3" />
                          Live Stream
                        </>
                      ) : (
                        <>
                          <TrendingUp className="w-3 h-3" />
                          Rhythmic Simulation
                        </>
                      )}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <HeartbeatChart 
                    data={heartbeatData}
                    alertState={alertState}
                    isLoading={isLoading}
                    sensorConnected={sensorConnected}
                  />
                </CardContent>
              </Card>

              {/* Alert Panel */}
              <AlertPanel 
                alertState={alertState}
                timeAboveThreshold={timeAboveThreshold}
                vitals={currentVitals}
              />
            </div>

            {/* Right Column - Vital Signs */}
            <div className="space-y-6">
              <VitalSignsGrid 
                vitals={currentVitals}
                isLoading={isLoading}
              />

              {/* System Status */}
              <Card className="border-0 shadow-xl backdrop-blur-sm bg-card/95">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Cpu className="w-5 h-5" />
                    System Status
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Sensor Connection</span>
                    <Badge variant={sensorConnected ? "default" : "secondary"} className="gap-1">
                      <Radio className="w-3 h-3" />
                      {sensorConnected ? "Connected" : "Simulated"}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Battery Level</span>
                    <div className="flex items-center gap-2">
                      <Battery className={cn(
                        "w-4 h-4",
                        currentVitals.battery > 50 ? "text-green-500" : 
                        currentVitals.battery > 20 ? "text-amber-500" : 
                        "text-red-500"
                      )} />
                      <div className="w-24 bg-secondary rounded-full h-2">
                        <div 
                          className={cn(
                            "h-2 rounded-full transition-all duration-500",
                            currentVitals.battery > 50 ? "bg-green-500" : 
                            currentVitals.battery > 20 ? "bg-amber-500" : 
                            "bg-red-500"
                          )}
                          style={{ width: `${currentVitals.battery}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{currentVitals.battery}%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Temperature</span>
                    <div className="flex items-center gap-2">
                      <Thermometer className="w-4 h-4" />
                      <span className="font-medium">{currentVitals.temperature}°C</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Medical Disclaimer */}
              <Card className="border-0 shadow-xl backdrop-blur-sm bg-card/95 border-amber-500/20">
                <CardContent className="p-4">
                  <p className="text-xs text-muted-foreground text-center">
                    <strong className="text-amber-600">Medical Disclaimer:</strong> CARDIA is for informational purposes only. 
                    Always consult your healthcare provider for medical advice. 
                    This system is not a substitute for professional medical diagnosis or treatment.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Data Export & Raw JSON */}
          <DataExport rawJson={rawJson} isLoading={isLoading} />
        </div>
      </div>
    </AppLayout>
  );
}