import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import { Layer, SimParameters } from '../types';
import { Layers, Eye, RefreshCw } from 'lucide-react';

interface ParallaxStageProps {
  layers: Layer[];
  parameters: SimParameters;
  scrollY: number;
  mouseX: number;
  mouseY: number;
  viewMode: 'flat' | '3d';
  showGridLines: boolean;
  activeStep: string;
}

interface Particle {
  x: number;
  y: number;
  z: number;
  color: string;
}

export const ParallaxStage: React.FC<ParallaxStageProps> = ({
  layers,
  parameters,
  scrollY,
  mouseX,
  mouseY,
  viewMode,
  showGridLines,
  activeStep,
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 500, height: 400 });

  // Handle ResizeObserver on the stage container to dynamically scale the 3D Starfield Canvas
  useEffect(() => {
    if (!containerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const { width, height } = entry.contentRect;
        setDimensions({ width, height });
      }
    });
    observer.observe(containerRef.current);
    return () => observer.disconnect();
  }, []);

  // 3D Starfield & Connection Nodes animation loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high-DPI scaling
    const dpr = window.devicePixelRatio || 1;
    canvas.width = dimensions.width * dpr;
    canvas.height = dimensions.height * dpr;
    ctx.scale(dpr, dpr);

    const particleCount = 75;
    const particles: Particle[] = [];

    // Initialize 3D particles
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: (Math.random() - 0.5) * dimensions.width * 1.5,
        y: (Math.random() - 0.5) * dimensions.height * 1.5,
        z: Math.random() * 800 + 100,
        color: i % 3 === 0 ? 'rgba(52, 211, 153, 0.45)' : i % 3 === 1 ? 'rgba(59, 130, 246, 0.45)' : 'rgba(168, 85, 247, 0.3)'
      });
    }

    let animationId: number;

    const render = () => {
      ctx.clearRect(0, 0, dimensions.width, dimensions.height);

      const cx = dimensions.width / 2;
      const cy = dimensions.height / 2;

      // Rotate perspective angles smoothly with mouseX/mouseY
      const rotY = mouseX * 0.12;
      const rotX = mouseY * 0.12;

      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      // Loop over particles
      const projected: { x: number; y: number; z: number; color: string }[] = [];

      particles.forEach((p) => {
        // Scroll adjustment on original Y coordinates
        let tempY = p.y - scrollY * 0.15;

        // Apply 3D Y-axis rotation (mouseX horizontal pan)
        let x1 = p.x * cosY - p.z * sinY;
        let z1 = p.x * sinY + p.z * cosY;

        // Apply 3D X-axis rotation (mouseY vertical tilt)
        let y2 = tempY * cosX - z1 * sinX;
        let z2 = tempY * sinX + z1 * cosX;

        // Project to 2D screen coordinate
        const fov = 350; // Perspective zoom distance
        const scale = fov / (fov + z2);

        // Project coordinate with camera offsets
        const sx = cx + x1 * scale;
        const sy = cy + y2 * scale;

        // Slow drift or warp speed if active step is shipment (compiling)
        const speed = activeStep === 'shipment' ? 4 : 0.8;
        p.z -= speed;

        // Reset if too close or out of bounds
        if (p.z < 10) {
          p.z = 800;
          p.x = (Math.random() - 0.5) * dimensions.width * 1.5;
          p.y = (Math.random() - 0.5) * dimensions.height * 1.5;
        }

        if (sx >= 0 && sx <= dimensions.width && sy >= 0 && sy <= dimensions.height) {
          projected.push({ x: sx, y: sy, z: z2, color: p.color });
        }
      });

      // Draw Connection Constellation Nodes
      ctx.lineWidth = 0.5;
      for (let i = 0; i < projected.length; i++) {
        for (let j = i + 1; j < projected.length; j++) {
          const dx = projected[i].x - projected[j].x;
          const dy = projected[i].y - projected[j].y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          // Connect if nodes are close
          if (dist < 70) {
            const opacity = (1 - dist / 70) * 0.15;
            ctx.strokeStyle = `rgba(255, 255, 255, ${opacity})`;
            ctx.beginPath();
            ctx.moveTo(projected[i].x, projected[i].y);
            ctx.lineTo(projected[j].x, projected[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw particle nodes
      projected.forEach((p) => {
        const radius = Math.max(0.5, (1.5 - p.z / 800) * 2.5);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, radius, 0, Math.PI * 2);
        ctx.fill();

        // Extra outer halo glow for foreground particles
        if (p.z < 200 && activeStep === 'shipment') {
          ctx.fillStyle = p.color.replace('0.45', '0.08');
          ctx.beginPath();
          ctx.arc(p.x, p.y, radius * 4, 0, Math.PI * 2);
          ctx.fill();
        }
      });

      animationId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationId);
    };
  }, [dimensions, mouseX, mouseY, scrollY, activeStep]);

  return (
    <div 
      ref={containerRef}
      className="relative w-full h-[480px] bg-black/40 border border-white/10 rounded-xl overflow-hidden flex flex-col"
    >
      {/* Immersive 3D Space & Spatial Constellation Network Canvas */}
      <canvas 
        ref={canvasRef}
        className="absolute inset-0 pointer-events-none z-0 bg-black/85"
        style={{ width: '100%', height: '100%' }}
      />

      {/* Header Info */}
      <div className="h-10 border-b border-white/10 bg-black/50 px-4 flex items-center justify-between z-40 text-[10px] tracking-wider uppercase font-mono text-white/50">
        <div className="flex items-center gap-2">
          <Layers className="w-3.5 h-3.5 text-emerald-400" />
          <span>Active Simulation Stage</span>
        </div>
        <div className="flex items-center gap-4">
          <span>Active Layering: {layers.length} Layers</span>
          <span>Mode: <span className={viewMode === '3d' ? 'text-blue-400 font-bold' : 'text-emerald-400 font-bold'}>{viewMode.toUpperCase()}</span></span>
        </div>
      </div>

      {/* Main 3D Container Stage */}
      <div className="flex-1 relative flex items-center justify-center p-6 bg-radial-dot-grid overflow-hidden persist-perspective">
        {/* Helper Grid Overlay for Design & Layout scaffolding step */}
        {showGridLines && (
          <div className="absolute inset-0 grid grid-cols-12 gap-2 p-4 pointer-events-none z-30 opacity-20">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="h-full border-r border-dashed border-white/40 last:border-0" />
            ))}
          </div>
        )}

        {/* Ambient background glow dots */}
        <div 
          className="absolute inset-0 pointer-events-none transition-opacity duration-500 z-10"
          style={{ opacity: parameters.ambientOpacity }}
        >
          <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-600/30 rounded-full blur-[100px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-500/20 rounded-full blur-[120px] animation-delay-2000 animate-pulse" />
        </div>

        {/* Outer Perspective Wrapper */}
        <div
          className="relative w-full h-full max-w-[500px] max-h-[350px] transition-all duration-700 ease-out flex items-center justify-center"
          style={{
            perspective: '1200px',
            transformStyle: 'preserve-3d',
            transform: viewMode === '3d' 
              ? 'rotateY(-24deg) rotateX(18deg) scale(0.9)' 
              : 'rotateY(0deg) rotateX(0deg) scale(1)'
          }}
        >
          {/* Inner Layer Stack */}
          {layers.map((layer, index) => {
            // Apply depth multipliers
            const depthFactor = layer.depth * parameters.layerDepthMultiplier;
            
            // Calculate offsets
            const offX = parameters.enableMouseParallax ? mouseX * depthFactor * 45 : 0;
            const offY = (parameters.enableMouseParallax ? mouseY * depthFactor * 45 : 0) - (scrollY * depthFactor * 0.4);

            // 3D translateZ value when in 3D exploded view
            const translateZVal = viewMode === '3d' ? index * 45 - 90 : 0;

            // Highlight layers based on step
            let stepHighlight = '';
            if (activeStep === 'reference' && layer.type === 'background') {
              stepHighlight = 'ring-2 ring-blue-500/50 scale-[1.02] shadow-[0_0_20px_rgba(59,130,246,0.2)]';
            } else if (activeStep === 'scaffolding' && layer.type === 'content') {
              stepHighlight = 'ring-2 ring-emerald-500/50 scale-[1.02] shadow-[0_0_20px_rgba(52,211,153,0.2)]';
            } else if (activeStep === 'refinement' && layer.type === 'foreground') {
              stepHighlight = 'ring-2 ring-purple-500/50 scale-[1.02] shadow-[0_0_20px_rgba(168,85,247,0.2)]';
            }

            return (
              <motion.div
                key={layer.id}
                initial={{ opacity: 0, scale: 0.85, z: -150 }}
                animate={{ 
                  opacity: viewMode === '3d' ? 0.9 : 1, 
                  scale: 1, 
                  z: translateZVal,
                  x: offX,
                  y: offY
                }}
                transition={{
                  type: 'spring',
                  stiffness: parameters.springTension,
                  damping: parameters.springDamping,
                  delay: index * parameters.staggerDelay
                }}
                className={`absolute w-[360px] h-[180px] p-4 rounded-lg flex flex-col justify-between border backdrop-blur-sm select-none shadow-2xl ${layer.color} ${stepHighlight}`}
                style={{
                  transformStyle: 'preserve-3d',
                  zIndex: index * 10,
                  borderWidth: '1px',
                }}
              >
                {/* Layer Metadata Badge */}
                <div className="flex items-center justify-between">
                  <span className="text-[9px] font-mono tracking-widest text-white/40 uppercase">
                    {layer.name}
                  </span>
                  <span className="text-[9px] font-mono text-emerald-400 font-bold">
                    Z-INDEX: {index * 10} | DEPTH: {layer.depth.toFixed(2)}
                  </span>
                </div>

                {/* Layer Content View */}
                <div className="my-auto">
                  {layer.type === 'foreground' ? (
                    <div className="text-center font-display font-black leading-none uppercase tracking-tight select-none">
                      {layer.id.includes('outline') ? (
                        <span className="text-stroke-white text-transparent text-4xl block font-bold">
                          {layer.content}
                        </span>
                      ) : (
                        <span className="text-emerald-400 text-4xl block font-extrabold shadow-sm drop-shadow-[0_4px_12px_rgba(52,211,153,0.3)]">
                          {layer.content}
                        </span>
                      )}
                    </div>
                  ) : (
                    <p className="text-[10px] leading-relaxed font-mono text-white/70 select-none bg-black/20 p-2 rounded border border-white/5">
                      {layer.content}
                    </p>
                  )}
                </div>

                {/* Layer Footer indicator */}
                <div className="flex justify-between items-center text-[8px] font-mono opacity-30 uppercase">
                  <span>Type: {layer.type}</span>
                  <span>Offset: {offX.toFixed(0)}px, {offY.toFixed(0)}px</span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      {/* Footnotes */}
      <div className="h-12 border-t border-white/10 bg-black/40 px-4 flex items-center justify-between text-[9px] font-mono text-white/40">
        <div className="flex gap-4">
          <span>Scroll Delta: {scrollY.toFixed(0)}px</span>
          <span>Mouse Delta X: {mouseX.toFixed(2)}</span>
          <span>Mouse Delta Y: {mouseY.toFixed(2)}</span>
        </div>
        <div>
          <span>Drag sliders to simulate physics changes</span>
        </div>
      </div>
    </div>
  );
};
