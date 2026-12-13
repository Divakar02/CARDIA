// components/heartbeat/RadialECGProgress.tsx
"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { Heart, Zap, Activity } from "lucide-react";

interface RadialECGProgressProps {
  value: number;
  max: number;
  label: string;
  color: string;
  unit: string;
  showECG?: boolean;
  size?: "sm" | "md" | "lg";
}

export default function RadialECGProgress({
  value,
  max,
  label,
  color,
  unit,
  showECG = true,
  size = "md"
}: RadialECGProgressProps) {
  const radius = size === "lg" ? 60 : size === "md" ? 50 : 40;
  const circumference = 2 * Math.PI * radius;
  const progress = (value / max) * 100;
  const offset = circumference - (progress / 100) * circumference;

  const sizeClasses = {
    sm: "w-32 h-32",
    md: "w-40 h-40",
    lg: "w-48 h-48"
  };

  const iconSize = {
    sm: 20,
    md: 24,
    lg: 28
  };

  return (
    <motion.div 
      className={cn(
        "relative flex flex-col items-center",
        sizeClasses[size]
      )}
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      {/* ECG Background Animation */}
      {showECG && (
        <div className="absolute inset-0 overflow-hidden rounded-full">
          <motion.div
            className="absolute inset-0"
            style={{
              backgroundImage: `repeating-linear-gradient(
                0deg,
                transparent,
                transparent 2px,
                ${color}20 2px,
                ${color}20 4px
              )`,
            }}
            animate={{
              backgroundPosition: ["0% 0%", "0% 100%"],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "linear"
            }}
          />
        </div>
      )}

      {/* SVG Progress Circle */}
      <svg className="absolute inset-0" viewBox="0 0 120 120">
        {/* Background Circle */}
        <circle
          cx="60"
          cy="60"
          r={radius}
          stroke="currentColor"
          strokeWidth="8"
          fill="none"
          className="text-slate-800/50"
        />
        
        {/* Progress Circle */}
        <motion.circle
          cx="60"
          cy="60"
          r={radius}
          stroke={color}
          strokeWidth="8"
          fill="none"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="drop-shadow-lg"
        />
        
        {/* Animated Pulsing Dot */}
        <motion.circle
          cx="60"
          cy="60 - 50"
          r="4"
          fill={color}
          animate={{
            cy: ["10", "10", "10"],
            scale: [1, 1.5, 1],
            opacity: [1, 0.5, 1]
          }}
          transition={{
            duration: 1,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        
        {/* Center Text */}
        <text
          x="60"
          y="60"
          textAnchor="middle"
          dy="5"
          className="fill-current font-bold"
          style={{ fontSize: size === "lg" ? "24px" : size === "md" ? "20px" : "16px" }}
        >
          {value}{unit}
        </text>
      </svg>

      {/* Floating Icons */}
      <motion.div
        className="absolute -top-2 -right-2"
        animate={{
          y: [0, -5, 0],
          rotate: [0, 10, -10, 0]
        }}
        transition={{
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
      >
        {label.includes("Heart") && <Heart size={iconSize[size]} className={color} />}
        {label.includes("Stress") && <Zap size={iconSize[size]} className={color} />}
        {label.includes("Oxygen") && <Activity size={iconSize[size]} className={color} />}
      </motion.div>

      {/* Label */}
      <div className="absolute -bottom-8 text-center">
        <p className="text-sm font-medium">{label}</p>
        <motion.div
          className="h-1 w-16 mx-auto mt-1 rounded-full"
          style={{ backgroundColor: color }}
          animate={{ width: ["0%", "100%", "0%"] }}
          transition={{ duration: 2, repeat: Infinity }}
        />
      </div>
    </motion.div>
  );
}