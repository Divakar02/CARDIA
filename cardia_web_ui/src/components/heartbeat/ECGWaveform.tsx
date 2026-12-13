// components/heartbeat/ECGWaveform.tsx
"use client";

import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface ECGWaveformProps {
  bpm: number;
  isActive: boolean;
  isCritical?: boolean;
  className?: string;
}

export default function ECGWaveform({ 
  bpm, 
  isActive, 
  isCritical = false, 
  className 
}: ECGWaveformProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [phase, setPhase] = useState(0);

  // Generate realistic ECG waveform points
  const generateECGPoints = (count: number, currentPhase: number) => {
    const points = [];
    const pointsPerSecond = bpm / 60 * 5; // 5 points per beat
    const phaseStep = (2 * Math.PI) / pointsPerSecond;
    
    for (let i = 0; i < count; i++) {
      const x = i;
      const globalPhase = currentPhase + i * phaseStep;
      
      // ECG waveform components
      const pWave = 0.2 * Math.sin(globalPhase);
      const qrsComplex = 0.8 * Math.exp(-Math.pow((globalPhase % (2 * Math.PI)) - Math.PI, 2) * 10);
      const tWave = 0.3 * Math.sin((globalPhase % (2 * Math.PI)) + Math.PI/4) * 
                   Math.exp(-Math.pow((globalPhase % (2 * Math.PI)) - 1.5 * Math.PI, 2) * 5);
      
      // Add some noise for realism
      const noise = (Math.random() - 0.5) * 0.05;
      
      const y = pWave + qrsComplex + tWave + noise;
      points.push({ x, y });
    }
    
    return points;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Set canvas size
    const dpr = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * dpr;
    canvas.height = rect.height * dpr;
    ctx.scale(dpr, dpr);

    // Animation loop
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
      
      const points = generateECGPoints(200, phase);
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      
      // Draw grid
      ctx.strokeStyle = "rgba(255, 255, 255, 0.1)";
      ctx.lineWidth = 1;
      
      // Vertical lines
      for (let i = 0; i < width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      
      // Horizontal lines
      for (let i = 0; i < height; i += 20) {
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(width, i);
        ctx.stroke();
      }
      
      // Draw ECG line with gradient
      const gradient = ctx.createLinearGradient(0, 0, width, 0);
      if (isCritical) {
        gradient.addColorStop(0, "#ef4444");
        gradient.addColorStop(0.5, "#f97316");
        gradient.addColorStop(1, "#ef4444");
      } else {
        gradient.addColorStop(0, "#3b82f6");
        gradient.addColorStop(0.5, "#8b5cf6");
        gradient.addColorStop(1, "#3b82f6");
      }
      
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 3;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.shadowBlur = 15;
      ctx.shadowColor = isCritical ? "#ef4444" : "#3b82f6";
      
      ctx.beginPath();
      points.forEach((point, index) => {
        const x = (point.x / 200) * width;
        const y = height / 2 - point.y * 40;
        
        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }
      });
      ctx.stroke();
      
      // Draw moving dot
      const lastPoint = points[points.length - 1];
      const dotX = (lastPoint.x / 200) * width;
      const dotY = height / 2 - lastPoint.y * 40;
      
      ctx.beginPath();
      ctx.arc(dotX, dotY, 6, 0, Math.PI * 2);
      ctx.fillStyle = isCritical ? "#ef4444" : "#ffffff";
      ctx.shadowBlur = 20;
      ctx.shadowColor = isCritical ? "#ef4444" : "#3b82f6";
      ctx.fill();
      
      // Update phase for next frame
      if (isActive) {
        setPhase(prev => prev + 0.05);
      }
    };

    const interval = setInterval(animate, 50);
    return () => clearInterval(interval);
  }, [bpm, isActive, isCritical, phase]);

  return (
    <motion.div 
      className={cn(
        "relative overflow-hidden rounded-xl border bg-gradient-to-br from-black/90 to-slate-900/90 p-4",
        isCritical && "border-destructive/50",
        className
      )}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-pulse" />
      <canvas 
        ref={canvasRef} 
        className="w-full h-[200px]"
      />
      <div className="absolute bottom-4 right-4 flex items-center gap-2">
        <motion.div 
          className={cn(
            "w-3 h-3 rounded-full",
            isCritical ? "bg-destructive" : "bg-green-500"
          )}
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1, repeat: Infinity }}
        />
        <span className="text-sm font-medium text-white/80">
          {Math.round(bpm)} BPM
        </span>
      </div>
    </motion.div>
  );
}