// components/heartbeat/Heartbeat3DScene.tsx - SIMPLIFIED VERSION
"use client";

import { useEffect, useRef, useState, useMemo } from 'react';
import dynamic from 'next/dynamic';
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

// Dynamically import Three.js components to avoid SSR issues
const ThreeScene = dynamic(() => import('./ThreeScene'), {
  ssr: false,
  loading: () => <ThreeLoadingSkeleton />
});

interface Heartbeat3DSceneProps {
  data: any[];
  currentBpm: number;
  alertState: "normal" | "warning" | "critical";
  sensorConnected: boolean;
  isLoading: boolean;
}

function ThreeLoadingSkeleton() {
  return (
    <div className="h-80 w-full rounded-xl overflow-hidden relative bg-gradient-to-br from-secondary/50 to-secondary/20">
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 mx-auto mb-4 relative">
            <div className="absolute inset-0 rounded-full bg-gradient-to-r from-primary to-primary/20 animate-spin"></div>
            <div className="absolute inset-4 rounded-full bg-background flex items-center justify-center">
              <div className="w-6 h-6 rounded-full bg-primary animate-pulse"></div>
            </div>
          </div>
          <p className="text-sm text-muted-foreground">Initializing 3D Visualization...</p>
        </div>
      </div>
    </div>
  );
}

export default function Heartbeat3DScene({
  data,
  currentBpm,
  alertState,
  sensorConnected,
  isLoading
}: Heartbeat3DSceneProps) {
  if (isLoading) {
    return <ThreeLoadingSkeleton />;
  }

  return (
    <div className="relative h-80 w-full rounded-xl overflow-hidden border-2 border-primary/20 bg-gradient-to-br from-background/80 to-secondary/20 backdrop-blur-sm">
      <ThreeScene
        data={data}
        currentBpm={currentBpm}
        alertState={alertState}
        sensorConnected={sensorConnected}
      />
      
      {/* Overlay controls */}
      <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
        <div className="flex gap-2">
          <div className="px-3 py-1 rounded-full bg-background/80 backdrop-blur-sm border text-xs">
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              {sensorConnected ? 'Live Sensor' : 'Rhythmic Simulation'}
            </span>
          </div>
          <div className="px-3 py-1 rounded-full bg-background/80 backdrop-blur-sm border text-xs">
            <span className="flex items-center gap-1">
              <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
              {currentBpm} BPM
            </span>
          </div>
        </div>
        
        <div className="text-xs text-muted-foreground backdrop-blur-sm bg-background/50 px-3 py-1 rounded-full">
          Drag to rotate • Scroll to zoom
        </div>
      </div>
    </div>
  );
}