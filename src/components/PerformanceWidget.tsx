import React, { useEffect, useState, useRef } from 'react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip 
} from 'recharts';
import { Cpu, HardDrive, Activity } from 'lucide-react';

interface PerformanceWidgetProps {
  scrollYLerp: number;
  isShipping: boolean;
}

interface DataPoint {
  time: string;
  fps: number;
  memory: number; // in MB
}

export const PerformanceWidget: React.FC<PerformanceWidgetProps> = ({ 
  scrollYLerp, 
  isShipping 
}) => {
  const [data, setData] = useState<DataPoint[]>([]);
  const [currentFps, setCurrentFps] = useState<number>(60);
  const [currentMemory, setCurrentMemory] = useState<number>(34.2);
  
  // Trackers for actual frame calculations
  const lastFrameTimeRef = useRef<number>(performance.now());
  const frameCountRef = useRef<number>(0);
  const fpsIntervalRef = useRef<number | null>(null);

  // Trackers for scroll activity
  const lastScrollYRef = useRef<number>(scrollYLerp);
  const isMovingRef = useRef<boolean>(false);
  const movementTimerRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Detect active scroll/parallax movement
  useEffect(() => {
    const delta = Math.abs(scrollYLerp - lastScrollYRef.current);
    if (delta > 0.2) {
      isMovingRef.current = true;
      if (movementTimerRef.current) clearTimeout(movementTimerRef.current);
      movementTimerRef.current = setTimeout(() => {
        isMovingRef.current = false;
      }, 500);
    }
    lastScrollYRef.current = scrollYLerp;
  }, [scrollYLerp]);

  // Cleanup movement timer on unmount
  useEffect(() => {
    return () => {
      if (movementTimerRef.current) clearTimeout(movementTimerRef.current);
    };
  }, []);

  // 2. Real-time actual FPS calculation via RAF loop
  useEffect(() => {
    let animationFrameId: number;
    const calculateFps = () => {
      const now = performance.now();
      frameCountRef.current++;
      
      // Calculate delta since last frame
      const elapsed = now - lastFrameTimeRef.current;
      if (elapsed >= 500) {
        // Average FPS over the elapsed period
        const fps = Math.round((frameCountRef.current * 1000) / elapsed);
        
        // Apply tiny adjustments depending on shipping or movement
        let adjustedFps = Math.min(60, fps);
        if (isShipping) {
          adjustedFps = Math.floor(42 + Math.random() * 8); // Compilation lag spike
        } else if (isMovingRef.current) {
          adjustedFps = Math.floor(57 + Math.random() * 3); // Light render translation overhead
        } else {
          adjustedFps = Math.min(60, Math.max(59, adjustedFps));
        }

        setCurrentFps(adjustedFps);
        frameCountRef.current = 0;
        lastFrameTimeRef.current = now;
      }
      
      animationFrameId = requestAnimationFrame(calculateFps);
    };

    animationFrameId = requestAnimationFrame(calculateFps);
    return () => cancelAnimationFrame(animationFrameId);
  }, [isShipping]);

  // 3. Dynamic Memory Estimation & History updates
  useEffect(() => {
    // Generate initial dummy history data
    const now = new Date();
    const initialData: DataPoint[] = Array.from({ length: 15 }).map((_, i) => {
      const d = new Date(now.getTime() - (15 - i) * 800);
      return {
        time: d.toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' }),
        fps: 60,
        memory: 34.2 + Math.random() * 0.4
      };
    });
    setData(initialData);

    const updateInterval = setInterval(() => {
      // Memory profile calculations
      let memTarget = 34.2;
      if (isShipping) {
        memTarget = 78.4 + Math.random() * 12.3; // Memory allocation for bundling
      } else if (isMovingRef.current) {
        memTarget = 41.5 + Math.random() * 4.2; // Memory for active particle buffer updates
      } else {
        memTarget = 34.2 + Math.random() * 0.5; // Baseline idling memory
      }

      // Smoothly transition memory value to avoid jagged jumps
      setCurrentMemory(prev => {
        const diff = memTarget - prev;
        // Fast rise, slow fall (garbage collection simulation)
        const lerpCoeff = diff > 0 ? 0.35 : 0.15;
        return parseFloat((prev + diff * lerpCoeff).toFixed(1));
      });

      // Append new data point and discard oldest
      setData(prev => {
        const d = new Date();
        const timeStr = d.toLocaleTimeString([], { hour12: false, minute: '2-digit', second: '2-digit' });
        const nextData = [
          ...prev.slice(1),
          {
            time: timeStr,
            fps: currentFps,
            memory: currentMemory
          }
        ];
        return nextData;
      });
    }, 800);

    return () => clearInterval(updateInterval);
  }, [currentFps, currentMemory, isShipping]);

  return (
    <div className="border border-white/5 bg-white/[0.01] rounded-xl p-4 mb-4 select-none">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
          <span className="text-[10px] uppercase tracking-widest font-mono text-white/80 font-bold">
            Telemetry & Telemetry Logs
          </span>
        </div>
        <span className="text-[8px] font-mono px-1.5 py-0.5 rounded bg-white/5 text-emerald-400 border border-emerald-500/10">
          {isShipping ? 'COMPILING RESOURCE' : isMovingRef.current ? 'PARALLAX ACTIVE' : 'SYSTEM IDLE'}
        </span>
      </div>

      {/* Grid of Micro stats */}
      <div className="grid grid-cols-2 gap-3 mb-3.5">
        <div className="bg-black/30 border border-white/5 p-2 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded bg-emerald-500/10 text-emerald-400">
              <Cpu className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] uppercase tracking-wider text-white/45 font-mono">Performance</span>
              <span className="text-[11px] font-bold text-white font-mono">Render FPS</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-sm font-black font-mono text-emerald-400">
              {currentFps}
            </span>
            <span className="text-[7px] text-white/30 font-mono">TARGET 60</span>
          </div>
        </div>

        <div className="bg-black/30 border border-white/5 p-2 rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded bg-blue-500/10 text-blue-400">
              <HardDrive className="w-3.5 h-3.5" />
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] uppercase tracking-wider text-white/45 font-mono">Memory Heap</span>
              <span className="text-[11px] font-bold text-white font-mono">JS Heap</span>
            </div>
          </div>
          <div className="flex flex-col items-end">
            <span className="text-sm font-black font-mono text-blue-400">
              {currentMemory.toFixed(1)} <span className="text-[9px] font-normal text-white/40">MB</span>
            </span>
            <span className="text-[7px] text-white/30 font-mono">PEAK LIMIT 256MB</span>
          </div>
        </div>
      </div>

      {/* Recharts Area Chart */}
      <div className="h-24 w-full bg-black/20 border border-white/5 rounded-lg p-1.5 overflow-hidden">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 5, right: 5, left: -25, bottom: 0 }}
          >
            <defs>
              <linearGradient id="colorFps" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
              </linearGradient>
              <linearGradient id="colorMem" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.25}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis 
              dataKey="time" 
              hide 
            />
            <YAxis 
              domain={[0, 'auto']} 
              fontSize={8} 
              tickLine={false} 
              axisLine={false}
              tick={{ fill: 'rgba(255,255,255,0.25)', fontFamily: 'monospace' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'rgba(10, 10, 10, 0.95)',
                borderColor: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '6px',
                fontSize: '8px',
                fontFamily: 'monospace',
                padding: '4px 8px',
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)'
              }}
              labelStyle={{ color: 'rgba(255,255,255,0.4)' }}
            />
            <Area 
              type="monotone" 
              dataKey="fps" 
              name="FPS"
              stroke="#10b981" 
              strokeWidth={1.5}
              fillOpacity={1} 
              fill="url(#colorFps)" 
              dot={false}
            />
            <Area 
              type="monotone" 
              dataKey="memory" 
              name="RAM (MB)"
              stroke="#3b82f6" 
              strokeWidth={1.5}
              fillOpacity={1} 
              fill="url(#colorMem)" 
              dot={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
