// components/heartbeat/HeartbeatChart.tsx - FIXED X-Axis
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Area, ReferenceLine } from "recharts";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface HeartbeatChartProps {
  data: any[];
  alertState: "normal" | "warning" | "critical";
  isLoading: boolean;
  sensorConnected: boolean;
}

export default function HeartbeatChart({ data, alertState, isLoading, sensorConnected }: HeartbeatChartProps) {
  if (isLoading) {
    return <Skeleton className="h-80 w-full rounded-lg" />;
  }

  // Generate custom tick values for X-axis to prevent overlapping
  const generateXTicks = () => {
    const length = data.length;
    if (length <= 10) return data.map((d) => d.time);
    
    // Show fewer ticks for better readability
    const tickCount = 10;
    const step = Math.floor(length / tickCount);
    return Array.from({ length: tickCount }, (_, i) => data[i * step]?.time || 0);
  };

  const xTicks = generateXTicks();

  return (
    <div className="h-80">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart 
          data={data} 
          margin={{ 
            top: 10, 
            right: 30, 
            left: 20, 
            bottom: 40 // Increased bottom margin for X-axis labels
          }}
        >
          <defs>
            <linearGradient id="colorBpm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
            </linearGradient>
            <linearGradient id="colorSpo2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.8}/>
              <stop offset="95%" stopColor="#10b981" stopOpacity={0.1}/>
            </linearGradient>
          </defs>
          
          <CartesianGrid 
            strokeDasharray="3 3" 
            stroke="hsl(var(--muted))" 
            opacity={0.3}
            horizontal={true}
            vertical={false}
          />
          
          {/* X-Axis with better label positioning */}
          <XAxis 
            dataKey="time" 
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            ticks={xTicks}
            tickFormatter={(value) => `${value}s`}
            tickMargin={15}
            label={{ 
              value: 'Time (seconds)', 
              position: 'insideBottom', 
              offset: -25,
              style: { 
                fill: 'hsl(var(--foreground))',
                fontSize: 12,
                fontWeight: 500 
              }
            }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
            tickLine={{ stroke: 'hsl(var(--border))' }}
          />
          
          {/* Y-Axis */}
          <YAxis 
            stroke="hsl(var(--muted-foreground))"
            tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
            domain={[50, 150]}
            label={{ 
              value: 'BPM', 
              angle: -90, 
              position: 'insideLeft', 
              offset: -10,
              style: { 
                fill: 'hsl(var(--foreground))',
                fontSize: 12,
                fontWeight: 500 
              }
            }}
            axisLine={{ stroke: 'hsl(var(--border))' }}
            tickLine={{ stroke: 'hsl(var(--border))' }}
          />
          
          <Tooltip
            contentStyle={{
              backgroundColor: 'hsl(var(--background))',
              border: '1px solid hsl(var(--border))',
              borderRadius: '8px',
              backdropFilter: 'blur(12px)',
              boxShadow: '0 4px 12px rgba(0,0,0,0.1)',
            }}
            labelStyle={{ 
              color: 'hsl(var(--foreground))',
              fontWeight: 600,
              marginBottom: 8 
            }}
            formatter={(value: number, name: string) => {
              if (name === 'bpm') return [`${value} BPM`, 'Heart Rate'];
              if (name === 'spo2') return [`${value}%`, 'Oxygen'];
              if (name === 'stress') return [`${value}%`, 'Stress'];
              return [value, name];
            }}
            labelFormatter={(label) => `Time: ${label}s`}
          />
          
          {/* Reference lines for thresholds */}
          <ReferenceLine 
            y={90} 
            stroke="hsl(var(--warning))" 
            strokeDasharray="3 3" 
            strokeWidth={1.5}
            label={{ 
              value: 'Warning', 
              position: 'right',
              fill: 'hsl(var(--warning))',
              fontSize: 10
            }}
          />
          <ReferenceLine 
            y={110} 
            stroke="hsl(var(--destructive))" 
            strokeDasharray="3 3" 
            strokeWidth={1.5}
            label={{ 
              value: 'Critical', 
              position: 'right',
              fill: 'hsl(var(--destructive))',
              fontSize: 10
            }}
          />
          
          {/* Normal range area */}
          <ReferenceLine 
            y={60} 
            stroke="hsl(var(--success))" 
            strokeWidth={2}
            strokeOpacity={0.3}
            label={{ 
              value: 'Normal', 
              position: 'right',
              fill: 'hsl(var(--success))',
              fontSize: 10
            }}
          />
          
          {/* BPM Line */}
          <Line
            type="monotone"
            dataKey="bpm"
            stroke={sensorConnected ? "#ef4444" : "#8b5cf6"}
            strokeWidth={3}
            dot={false}
            activeDot={{ 
              r: 6, 
              fill: sensorConnected ? "#ef4444" : "#8b5cf6",
              strokeWidth: 2,
              stroke: 'hsl(var(--background))'
            }}
            animationDuration={300}
            animationEasing="ease-out"
          />
          
          {/* SpO2 Area - only show if sensor is connected */}
          {sensorConnected && (
            <Area
              type="monotone"
              dataKey="spo2"
              stroke="#10b981"
              fill="url(#colorSpo2)"
              strokeWidth={2}
              fillOpacity={0.3}
              animationDuration={400}
            />
          )}
        </LineChart>
      </ResponsiveContainer>
      
      {/* Legend */}
      <div className="flex justify-center gap-6 mt-4 text-xs">
        <div className="flex items-center gap-2">
          <div className="w-3 h-0.5 bg-[#ef4444]"></div>
          <span className="text-muted-foreground">Heart Rate (BPM)</span>
        </div>
        {sensorConnected && (
          <div className="flex items-center gap-2">
            <div className="w-3 h-0.5 bg-[#10b981]"></div>
            <span className="text-muted-foreground">Oxygen (SpO₂)</span>
          </div>
        )}
      </div>
    </div>
  );
}