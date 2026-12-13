import { useEffect, useState, useRef } from 'react';
import Lottie from 'lottie-react';
import {
  SiPython,
  SiArduino,
  SiFastapi,
  SiReact,
  SiTypescript,
  SiDocker,
  SiTensorflow,
  SiNumpy
} from 'react-icons/si';
import { FaBrain } from 'react-icons/fa';
import { DiRedis } from 'react-icons/di';
import { TbApi } from 'react-icons/tb';

/* ---------------- CONFIG ---------------- */
const LOADING_DURATION = 1200;
const ORBIT_SPEED = 30; // Slightly slower for better visibility
const PARTICLE_COUNT = 40;
const ORBIT_RADIUS = 320; // Increased for more space

const TECH_STACK = [
  { caption: "Python", icon: SiPython, color: "#3776AB" },
  { caption: "FastAPI", icon: SiFastapi, color: "#009688" },
  { caption: "Arduino", icon: SiArduino, color: "#00979D" },
  { caption: "React", icon: SiReact, color: "#61DAFB" },
  { caption: "TypeScript", icon: SiTypescript, color: "#3178C6" },
  { caption: "Docker", icon: SiDocker, color: "#2496ED" },
  { caption: "TensorFlow", icon: SiTensorflow, color: "#FF6F00" },
  { caption: "NumPy", icon: SiNumpy, color: "#013243" },
  { caption: "LM Studio", icon: FaBrain, color: "#7E69AB" },
  { caption: "Redis", icon: DiRedis, color: "#DC382D" },
  { caption: "REST API", icon: TbApi, color: "#FF6B6B" },
];

interface LoadingScreenProps {
  onLoadingComplete?: () => void;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  size: number;
  speedX: number;
  speedY: number;
  opacity: number;
}

const LoadingScreen: React.FC<LoadingScreenProps> = ({ onLoadingComplete }) => {
  const [progress, setProgress] = useState(0);
  const [animationData, setAnimationData] = useState<any>(null);
  const [particles, setParticles] = useState<Particle[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const onLoadingCompleteRef = useRef(onLoadingComplete);
  
  // Update ref when prop changes
  useEffect(() => {
    onLoadingCompleteRef.current = onLoadingComplete;
  }, [onLoadingComplete]);

  const radius = 180; // Increased for larger center
  const strokeWidth = 10;
  const normalizedRadius = radius - strokeWidth / 2;
  const circumference = 2 * Math.PI * normalizedRadius;
  const strokeDashoffset = circumference - (progress / 100) * circumference;

  /* -------- PARTICLES -------- */
  useEffect(() => {
    const initialParticles = Array.from({ length: PARTICLE_COUNT }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * 3 + 2,
      speedX: (Math.random() - 0.5) * 0.25,
      speedY: (Math.random() - 0.5) * 0.25,
      opacity: Math.random() * 0.4 + 0.3,
    }));
    setParticles(initialParticles);
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setParticles(prevParticles =>
        prevParticles.map(pt => ({
          ...pt,
          x: (pt.x + pt.speedX + 100) % 100,
          y: (pt.y + pt.speedY + 100) % 100,
        }))
      );
    }, 50);
    return () => clearInterval(interval);
  }, []);

  /* -------- LOAD LOGIC -------- */
  useEffect(() => {
    // Fetch animation data
    fetch('/lottie/Chatbot.json')
      .then(res => {
        if (!res.ok) {
          throw new Error('Failed to load animation');
        }
        return res.json();
      })
      .then(setAnimationData)
      .catch(error => {
        console.error('Error loading Lottie animation:', error);
      });

    // Progress animation
    let start: number | null = null;
    let rafId: number;

    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const p = Math.min((elapsed / LOADING_DURATION) * 100, 100);
      setProgress(p);

      if (p < 100) {
        rafId = requestAnimationFrame(animate);
      } else {
        // Small delay before calling completion callback
        setTimeout(() => {
          onLoadingCompleteRef.current?.();
        }, 300);
      }
    };

    rafId = requestAnimationFrame(animate);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <div 
      ref={containerRef}
      className="fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-slate-100 dark:from-gray-950 dark:via-gray-900 dark:to-gray-950 overflow-hidden"
    >
      {/* PARTICLES */}
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute rounded-full bg-blue-500/40 animate-pulse"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            opacity: p.opacity,
          }}
        />
      ))}

      {/* ORBIT SYSTEM */}
      <div className="relative w-[800px] h-[800px] flex items-center justify-center">
        {/* ORBIT RINGS */}
        <div className="absolute inset-0 rounded-full border-2 border-dashed border-gray-300/30 dark:border-gray-700/30" />
        <div className="absolute inset-[48px] rounded-full border border-gray-200/20 dark:border-gray-800/20" />
        <div className="absolute inset-[96px] rounded-full border border-gray-200/10 dark:border-gray-800/10" />

        {/* TECH ORBIT - REVERSE SPIN */}
        <div
          className="absolute inset-0"
          style={{ 
            animation: `spin ${ORBIT_SPEED}s linear infinite`,
            animationDirection: 'reverse' // Makes it spin opposite direction for better effect
          }}
        >
          {TECH_STACK.map((tech, i) => {
            const angle = (360 / TECH_STACK.length) * i;
            const radian = (angle * Math.PI) / 180;
            const x = Math.cos(radian) * ORBIT_RADIUS;
            const y = Math.sin(radian) * ORBIT_RADIUS;
            
            return (
              <div
                key={tech.caption}
                className="absolute"
                style={{
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <TechSatellite {...tech} angle={angle} />
              </div>
            );
          })}
        </div>

        {/* SECONDARY INNER ORBIT - OPPOSITE DIRECTION */}
        <div
          className="absolute inset-[160px]"
          style={{ 
            animation: `spin ${ORBIT_SPEED * 0.7}s linear infinite`,
          }}
        >
          {TECH_STACK.slice(0, 6).map((tech, i) => {
            const angle = (360 / 6) * i;
            const radian = (angle * Math.PI) / 180;
            const x = Math.cos(radian) * (ORBIT_RADIUS * 0.5);
            const y = Math.sin(radian) * (ORBIT_RADIUS * 0.5);
            
            return (
              <div
                key={`inner-${tech.caption}`}
                className="absolute"
                style={{
                  left: `calc(50% + ${x}px)`,
                  top: `calc(50% + ${y}px)`,
                  transform: 'translate(-50%, -50%)',
                }}
              >
                <div className="w-8 h-8 rounded-full flex items-center justify-center bg-white/80 dark:bg-gray-800/80 shadow-md backdrop-blur-sm">
                  <tech.icon size={16} color={tech.color} />
                </div>
              </div>
            );
          })}
        </div>

        {/* CENTER PLANET */}
        <div className="relative z-20 w-[420px] h-[420px] rounded-full bg-gradient-to-br from-white/95 to-slate-100/95 dark:from-gray-900/95 dark:to-gray-800/95 backdrop-blur-xl border border-gray-200/50 dark:border-gray-700/50 shadow-2xl flex items-center justify-center">
          
          {/* GLOW EFFECT */}
          <div className="absolute inset-0 rounded-full bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-red-500/10 blur-3xl animate-pulse" />
          
          {/* PULSING RING */}
          <div className="absolute inset-[-20px] rounded-full border-2 border-blue-500/20 animate-ping" style={{ animationDuration: '2s' }} />

          {/* PROGRESS RING */}
          <svg className="absolute rotate-[-90deg]" width={radius * 2} height={radius * 2}>
            <circle
              stroke="currentColor"
              className="text-gray-200 dark:text-gray-800"
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
            />
            <circle
              stroke="url(#progress-gradient)"
              fill="transparent"
              strokeWidth={strokeWidth}
              strokeDasharray={circumference}
              strokeDashoffset={strokeDashoffset}
              strokeLinecap="round"
              r={normalizedRadius}
              cx={radius}
              cy={radius}
              className="transition-all duration-75 ease-out"
            />
            <defs>
              <linearGradient id="progress-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#3b82f6" />
                <stop offset="50%" stopColor="#8b5cf6" />
                <stop offset="100%" stopColor="#ef4444" />
              </linearGradient>
            </defs>
          </svg>

          {/* CONTENT */}
          <div className="relative z-10 flex flex-col items-center text-center px-8 max-w-xs">
            {/* Robot Animation */}
            <div className="w-28 h-28 mb-4">
              {animationData ? (
                <Lottie 
                  animationData={animationData} 
                  loop 
                  autoplay
                  className="drop-shadow-lg"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 animate-pulse" />
                </div>
              )}
            </div>

            {/* Title */}
            <h1 className="text-5xl font-black bg-gradient-to-r from-blue-600 via-purple-600 to-red-600 bg-clip-text text-transparent tracking-tight">
              C.A.R.D.I.A
            </h1>
            
            {/* Subtitle */}
            <p className="mt-3 text-sm font-medium text-gray-600 dark:text-gray-400 leading-relaxed">
              A Multi-Agent Edge AI RAG + MCP Architecture<br />for Chronic Disease Care Planning
            </p>

            {/* Tagline */}
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.2em] text-gray-500 dark:text-gray-500">
              Every Beat is Valued
            </p>

            {/* Progress Indicator */}
            <div className="mt-6 flex flex-col items-center">
              <div className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                {Math.round(progress)}%
              </div>
              <div className="mt-1 text-xs text-gray-500 font-medium">
                Initializing Systems...
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* STYLES */}
      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
        
        .animate-float {
          animation: float 3s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

/* ---------------- TECH SATELLITE COMPONENT ---------------- */
interface TechSatelliteProps {
  icon: React.ComponentType<any>;
  caption: string;
  color: string;
  angle?: number;
}

const TechSatellite: React.FC<TechSatelliteProps> = ({ 
  icon: Icon, 
  caption, 
  color,
  angle = 0 
}) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <div 
      className="flex flex-col items-center gap-3 transition-all duration-300"
      style={{
        transform: `scale(${isHovered ? 1.15 : 1})`,
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Connection line to center */}
      <div 
        className="absolute top-1/2 left-1/2 w-px h-32 origin-top"
        style={{
          backgroundColor: `${color}40`,
          transform: `translate(-50%, -50%) rotate(${angle}deg)`,
          transformOrigin: '0 0',
        }}
      />
      
      {/* Icon Container */}
      <div 
        className="relative w-16 h-16 rounded-full flex items-center justify-center bg-white/90 dark:bg-gray-900/90 backdrop-blur-md shadow-lg border-2 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/20"
        style={{ 
          borderColor: isHovered ? color : `${color}40`,
          boxShadow: isHovered ? `0 0 20px ${color}40` : '0 4px 12px rgba(0,0,0,0.1)',
        }}
      >
        <Icon 
          size={28} 
          color={isHovered ? color : `${color}`}
          className="transition-all duration-300"
        />
        
        {/* Glow effect on hover */}
        {isHovered && (
          <div 
            className="absolute inset-0 rounded-full animate-ping"
            style={{ backgroundColor: color, animationDuration: '1s' }}
          />
        )}
      </div>
      
      {/* Caption */}
      <span 
        className="text-xs font-bold px-3 py-1 rounded-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm shadow-sm transition-all duration-300"
        style={{
          color: isHovered ? color : 'currentColor',
          transform: `translateY(${isHovered ? '-2px' : '0'})`,
        }}
      >
        {caption}
      </span>
    </div>
  );
};

export default LoadingScreen;