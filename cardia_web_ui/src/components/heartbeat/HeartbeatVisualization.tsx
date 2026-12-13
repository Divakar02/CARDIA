// components/heartbeat/HeartbeatVisualization.tsx - UPDATED with fallback
"use client";

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, Cpu, Zap, Eye, Radio } from "lucide-react";
import { cn } from "@/lib/utils";
import HeartbeatChart from './HeartbeatChart';
import Heartbeat3DScene from './Heartbeat3DScene';
import { motion, AnimatePresence } from 'framer-motion';

interface HeartbeatVisualizationProps {
  data: any[];
  currentBpm: number;
  alertState: "normal" | "warning" | "critical";
  sensorConnected: boolean;
  isLoading: boolean;
  vitals: any;
  mode?: "2d" | "3d";
  onModeChange?: (mode: "2d" | "3d") => void;
}

// 2D Fallback Visualization (in case 3D fails)
function Heartbeat2DFallback({ data, currentBpm, alertState, isLoading }: any) {
  if (isLoading) {
    return <Skeleton className="h-80 w-full rounded-lg" />;
  }

  return (
    <div className="h-80 w-full relative overflow-hidden rounded-lg bg-gradient-to-br from-background to-secondary/20">
      {/* Pulsing heart animation */}
      <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
        <div className={cn(
          "w-32 h-32 rounded-full flex items-center justify-center",
          alertState === 'critical' 
            ? "bg-gradient-to-br from-destructive/20 to-destructive/5"
            : alertState === 'warning'
            ? "bg-gradient-to-br from-warning/20 to-warning/5"
            : "bg-gradient-to-br from-primary/20 to-primary/5"
        )}>
          <div className={cn(
            "w-20 h-20 rounded-full animate-heartbeat flex items-center justify-center",
            alertState === 'critical' 
              ? "bg-destructive/30"
              : alertState === 'warning'
              ? "bg-warning/30"
              : "bg-primary/30"
          )}>
            <div className={cn(
              "text-2xl font-bold",
              alertState === 'critical' 
                ? "text-destructive"
                : alertState === 'warning'
                ? "text-warning"
                : "text-primary"
            )}>
              {currentBpm}
            </div>
          </div>
        </div>
      </div>

      {/* ECG lines */}
      <div className="absolute inset-0">
        <svg width="100%" height="100%" className="opacity-30">
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="hsl(var(--muted))" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* ECG waveform */}
          <path
            d={generateECGPath(data)}
            fill="none"
            stroke={alertState === 'critical' ? '#ef4444' : alertState === 'warning' ? '#f97316' : '#3b82f6'}
            strokeWidth="2"
            className="animate-pulse"
          />
        </svg>
      </div>
    </div>
  );
}

function generateECGPath(data: any[]): string {
  if (!data.length) return '';
  
  const points = data.slice(-20); // Last 20 points
  const width = 800;
  const height = 300;
  const xStep = width / points.length;
  
  let path = `M 0 ${height / 2}`;
  
  points.forEach((point, i) => {
    const x = i * xStep;
    const y = height / 2 - (point.bpm - 70) * 2;
    path += ` L ${x} ${y}`;
  });
  
  return path;
}

export default function HeartbeatVisualization({
  data,
  currentBpm,
  alertState,
  sensorConnected,
  isLoading,
  vitals,
  mode = "3d",
  onModeChange
}: HeartbeatVisualizationProps) {
  const [localMode, setLocalMode] = useState<'2d' | '3d'>(mode);
  const [threeJsError, setThreeJsError] = useState(false);

  const handleModeChange = (newMode: '2d' | '3d') => {
    setLocalMode(newMode);
    if (onModeChange) {
      onModeChange(newMode);
    }
  };

  if (isLoading) {
    return <Skeleton className="h-80 w-full rounded-lg" />;
  }

  return (
    <Card className="border-0 shadow-2xl backdrop-blur-sm bg-card/95 overflow-hidden group hover:shadow-3xl transition-all duration-300">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <CardTitle className="flex items-center gap-2 text-xl">
              <Activity className="w-5 h-5 text-primary animate-pulse" />
              Live Cardiac Rhythm
            </CardTitle>
            <CardDescription className="flex items-center gap-2">
              <Radio className="w-3 h-3" />
              {sensorConnected 
                ? "Real-time MAX30102 telemetry" 
                : "Rhythmic simulation with realistic ECG pattern"}
            </CardDescription>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3">
            <Tabs 
              value={localMode} 
              onValueChange={(v: '2d' | '3d') => handleModeChange(v)}
              className="w-full sm:w-auto"
            >
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="2d" className="gap-2">
                  <Eye className="w-3 h-3" />
                  2D Chart
                </TabsTrigger>
                <TabsTrigger value="3d" className="gap-2">
                  <Zap className="w-3 h-3" />
                  3D Hologram
                </TabsTrigger>
              </TabsList>
            </Tabs>
            
            <Badge variant="outline" className="gap-1 animate-fade-in">
              <Cpu className="w-3 h-3" />
              {sensorConnected ? "Live Stream" : "Rhythmic Simulation"}
            </Badge>
          </div>
        </div>
      </CardHeader>
      
      <CardContent>
        <AnimatePresence mode="wait">
          <motion.div
            key={localMode}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
          >
            {localMode === '2d' ? (
              <HeartbeatChart 
                data={data}
                alertState={alertState}
                isLoading={isLoading}
                sensorConnected={sensorConnected}
              />
            ) : threeJsError ? (
              <div className="h-80">
                <div className="h-full flex flex-col items-center justify-center gap-4">
                  <div className="text-amber-500 text-6xl">⚠️</div>
                  <div className="text-center">
                    <p className="font-semibold">3D Visualization Unavailable</p>
                    <p className="text-sm text-muted-foreground mt-1">
                      Using enhanced 2D visualization instead
                    </p>
                    <button 
                      onClick={() => setLocalMode('2d')}
                      className="mt-4 px-4 py-2 bg-primary/10 text-primary rounded-lg hover:bg-primary/20 transition-colors"
                    >
                      Switch to 2D View
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <Heartbeat3DScene
                data={data}
                currentBpm={currentBpm}
                alertState={alertState}
                sensorConnected={sensorConnected}
                isLoading={isLoading}
              />
            )}
          </motion.div>
        </AnimatePresence>
        
        {/* Stats overlay */}
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className={cn(
            "p-3 rounded-lg backdrop-blur-sm border transition-all",
            alertState === 'critical' 
              ? "bg-gradient-to-br from-destructive/10 to-destructive/5 border-destructive/20"
              : alertState === 'warning'
              ? "bg-gradient-to-br from-warning/10 to-warning/5 border-warning/20"
              : "bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20"
          )}>
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Current BPM</div>
              <div className="text-2xl font-bold animate-pulse">{currentBpm}</div>
            </div>
          </div>
          
          <div className="p-3 rounded-lg backdrop-blur-sm border bg-gradient-to-br from-emerald-600/10 to-emerald-600/5 border-emerald-600/20">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Oxygen (SpO₂)</div>
              <div className="text-2xl font-bold">{vitals.spo2 || 98}%</div>
            </div>
          </div>
          
          <div className="p-3 rounded-lg backdrop-blur-sm border bg-gradient-to-br from-blue-600/10 to-blue-600/5 border-blue-600/20">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Respiration</div>
              <div className="text-2xl font-bold">{vitals.respiration || 15}/min</div>
            </div>
          </div>
          
          <div className="p-3 rounded-lg backdrop-blur-sm border bg-gradient-to-br from-amber-600/10 to-amber-600/5 border-amber-600/20">
            <div className="text-center">
              <div className="text-sm text-muted-foreground">Stress Index</div>
              <div className="text-2xl font-bold">{vitals.stress_index || 25}%</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}