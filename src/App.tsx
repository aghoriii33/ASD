import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { WORKFLOW_STEPS, INITIAL_LAYERS } from './data';
import { SimParameters, LogMessage, StepId, Layer, WorkflowStep } from './types';
import { ParallaxStage } from './components/ParallaxStage';
import { ControlPanel } from './components/ControlPanel';
import { TerminalLogs } from './components/TerminalLogs';
import { ThreeBackground } from './components/ThreeBackground';
import { WorkflowMap } from './components/WorkflowMap';
import { PerformanceWidget } from './components/PerformanceWidget';
import { soundscape } from './utils/soundscape';
import { 
  Sparkles, 
  Terminal, 
  Layers, 
  Cpu, 
  Monitor, 
  Check, 
  Copy, 
  Info,
  ExternalLink,
  ChevronRight,
  Activity,
  Zap,
  HelpCircle,
  Code,
  Play,
  Pause,
  RotateCcw,
  Wand2,
  Loader2,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2
} from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      type: 'spring' as const,
      stiffness: 90,
      damping: 14
    }
  }
};

export default function App() {
  // --- Dynamic Core Data ---
  const [layers, setLayers] = useState<Layer[]>(INITIAL_LAYERS);
  const [workflowSteps, setWorkflowSteps] = useState<WorkflowStep[]>(WORKFLOW_STEPS);

  // --- Automation State ---
  const [autoPilot, setAutoPilot] = useState<boolean>(false);
  const [autoPilotTimer, setAutoPilotTimer] = useState<number>(0);

  // --- AI Workflow Generator State ---
  const [customIdea, setCustomIdea] = useState<string>('');
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>('');

  // --- Simulation State ---
  const [activeStep, setActiveStep] = useState<StepId>('reference');
  const [parameters, setParameters] = useState<SimParameters>({
    lerpFactor: 0.1,
    springTension: 120,
    springDamping: 15,
    staggerDelay: 0.05,
    layerDepthMultiplier: 1.0,
    ambientOpacity: 0.2,
    enableMouseParallax: true,
  });

  const [scrollYTarget, setScrollYTarget] = useState<number>(150);
  const [scrollYLerp, setScrollYLerp] = useState<number>(150);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [audioEnabled, setAudioEnabled] = useState<boolean>(false);
  const [mousePosLerp, setMousePosLerp] = useState({ x: 0, y: 0 });
  const [viewMode, setViewMode] = useState<'flat' | '3d'>('flat');
  const [showGridLines, setShowGridLines] = useState<boolean>(true);

  // --- Shipment (Compilation) State ---
  const [isShipping, setIsShipping] = useState<boolean>(false);
  const [shipLogs, setShipLogs] = useState<LogMessage[]>([
    { timestamp: '23:22:38', level: 'info', message: 'Antigravity Workspace initialized successfully.' },
    { timestamp: '23:22:39', level: 'info', message: 'Current environment target: Cloud Run, Port 3000.' },
    { timestamp: '23:22:40', level: 'success', message: 'System status: Optimal, ready to compile and ship.' }
  ]);

  // --- UI Aux State ---
  const [copyStatus, setCopyStatus] = useState<string>('Copy Prompt');
  const [activePromptTab, setActivePromptTab] = useState<'prompt' | 'output'>('prompt');
  
  // --- Editorial Tooltip System ---
  const [hoveredTooltip, setHoveredTooltip] = useState<{
    title: string;
    sub: string;
    desc: string;
    meta: string;
  } | null>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  const triggerTooltipEnter = (content: { title: string; sub: string; desc: string; meta: string }) => {
    setHoveredTooltip(content);
  };

  const triggerTooltipMove = (e: React.MouseEvent) => {
    setTooltipPos({ x: e.clientX, y: e.clientY });
  };

  const triggerTooltipLeave = () => {
    setHoveredTooltip(null);
  };
  
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const mainContainerRef = useRef<HTMLDivElement>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handleToggleFullscreen = () => {
    if (!document.fullscreenElement) {
      if (mainContainerRef.current) {
        mainContainerRef.current.requestFullscreen().then(() => {
          setIsFullscreen(true);
        }).catch((err) => {
          console.error(`Error entering fullscreen: ${err.message}`);
        });
      }
    } else {
      document.exitFullscreen().then(() => {
        setIsFullscreen(false);
      }).catch((err) => {
        console.error(`Error exiting fullscreen: ${err.message}`);
      });
    }
  };

  // --- Smooth Physics Interpolation Loop ---
  useEffect(() => {
    let animationFrameId: number;

    const tick = () => {
      // Lerp Scroll Y
      setScrollYLerp((prev) => {
        const diff = scrollYTarget - prev;
        if (Math.abs(diff) < 0.05) return scrollYTarget;
        return prev + diff * parameters.lerpFactor;
      });

      // Lerp Mouse Position
      setMousePosLerp((prev) => {
        const diffX = mousePos.x - prev.x;
        const diffY = mousePos.y - prev.y;
        
        // Simple spring or lerp physics simulation for cursor drift
        const lerpAmt = parameters.lerpFactor * 1.5;
        const nextX = Math.abs(diffX) < 0.001 ? mousePos.x : prev.x + diffX * lerpAmt;
        const nextY = Math.abs(diffY) < 0.001 ? mousePos.y : prev.y + diffY * lerpAmt;
        
        return { x: nextX, y: nextY };
      });

      animationFrameId = requestAnimationFrame(tick);
    };

    animationFrameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameId);
  }, [scrollYTarget, mousePos, parameters.lerpFactor]);

  // --- Soundscape Engine Lifecycle Integration ---
  useEffect(() => {
    soundscape.setMuted(!audioEnabled);
  }, [audioEnabled]);

  useEffect(() => {
    if (!audioEnabled) return;
    if (activeStep === 'shipment') {
      soundscape.playShipmentChime();
    } else {
      // Micro-tuned editorial pitches for different workflow perspectives
      const pitches: Record<string, number> = {
        reference: 261.63,   // C4
        scaffolding: 329.63, // E4
        refinement: 392.00,  // G4
      };
      soundscape.playSoftPing(pitches[activeStep] || 349.23, 0.55);
    }
  }, [activeStep, audioEnabled]);

  useEffect(() => {
    if (!audioEnabled) return;
    // Normalize scroll simulation range to modulate low-frequency background drone
    const normScroll = Math.max(0, Math.min(1, (scrollYTarget - 50) / 260));
    soundscape.modulateAmbient(normScroll, parameters.lerpFactor);
  }, [scrollYTarget, parameters.lerpFactor, audioEnabled]);

  // --- Auto-Pilot Simulation Automation ---
  useEffect(() => {
    if (!autoPilot) return;

    let time = 0;
    let stepTimer = 0;
    let animationFrameId: number;

    const autoTick = () => {
      time += 1.0;
      stepTimer += 1.0;

      // 1. Smoothly oscillate simulated scroll value using beautiful sine wave
      const autoScroll = 180 + Math.sin(time * 0.015) * 130;
      setScrollYTarget(autoScroll);

      // 2. Beautiful floating spatial mouse rotation
      const autoMouseX = Math.cos(time * 0.018) * 0.55;
      const autoMouseY = Math.sin(time * 0.022) * 0.45;
      setMousePos({ x: autoMouseX, y: autoMouseY });

      // 3. Staggered Step Cycling (every 400 ticks, ~6.5 seconds)
      if (stepTimer >= 400) {
        stepTimer = 0;
        setActiveStep((current) => {
          if (current === 'reference') {
            setViewMode('flat');
            return 'scaffolding';
          }
          if (current === 'scaffolding') {
            setViewMode('3d');
            return 'refinement';
          }
          if (current === 'refinement') {
            // Trigger shipment compilation!
            handleExecuteShipment();
            return 'shipment';
          }
          // After shipment is complete, reset to reference
          setViewMode('flat');
          return 'reference';
        });
      }

      animationFrameId = requestAnimationFrame(autoTick);
    };

    animationFrameId = requestAnimationFrame(autoTick);
    return () => cancelAnimationFrame(animationFrameId);
  }, [autoPilot]);

  // --- Mouse Movement Handler on Stage Container ---
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!stageContainerRef.current) return;
    const rect = stageContainerRef.current.getBoundingClientRect();
    
    // Normalize coordinates to [-1, 1] relative to center
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  // --- Execute Shipment (Triggered on terminal button click) ---
  const handleExecuteShipment = () => {
    if (isShipping) return;
    setIsShipping(true);
    setActiveStep('shipment');

    const getFormattedTime = () => {
      const now = new Date();
      return now.toTimeString().split(' ')[0];
    };

    const addLog = (message: string, level: 'info' | 'success' | 'warn' | 'error' = 'info', delay: number) => {
      setTimeout(() => {
        setShipLogs((prev) => [
          ...prev,
          { timestamp: getFormattedTime(), level, message }
        ]);
      }, delay);
    };

    // Simulated staggered compilation and deployment timeline
    addLog('Booting compilation cycle. Target environment: Cloud Run production container...', 'info', 500);
    addLog('Resolving node modules. Verifying React 19 and Tailwind v4 dependencies...', 'info', 1200);
    addLog('Invoking Kimi MoonViT encoder to lock down viewport layout constraints...', 'info', 2000);
    addLog(`Injecting Claude 4.7 Motion Script: Spring physics curves loaded (Tension: ${parameters.springTension}, Damping: ${parameters.springDamping})...`, 'info', 2800);
    addLog('Checking typescript type safety and file integrity paths (/src/types.ts, /src/data.ts)...', 'info', 3500);
    addLog('esbuild: Bundling and packaging web application assets under /dist...', 'info', 4200);
    addLog('Server configuration locked on Port 3000 / Host 0.0.0.0.', 'success', 4900);
    addLog('Connecting deployment hook to Google Antigravity reverse proxy...', 'info', 5500);
    addLog('Deployment Success! Application is fully shipped and running optimal in container.', 'success', 6200);
    
    setTimeout(() => {
      setIsShipping(false);
    }, 6200);
  };

  // --- Step change handler ---
  const handleStepSelect = (stepId: StepId) => {
    setActiveStep(stepId);
    // Add logs for selecting steps to look authentic
    const step = workflowSteps.find(s => s.id === stepId);
    if (step) {
      const now = new Date().toTimeString().split(' ')[0];
      setShipLogs(prev => [
        ...prev,
        { 
          timestamp: now, 
          level: 'info', 
          message: `Switched perspective to: ${step.title} (${step.engine})` 
        }
      ]);
    }
  };

  // --- Dynamic AI Generative Workflow Scaffolder ---
  const handleGenerateWorkflow = async () => {
    if (!customIdea.trim()) return;
    setIsGenerating(true);
    setErrorMsg('');
    
    const nowTime = new Date().toTimeString().split(' ')[0];
    setShipLogs((prev) => [
      ...prev,
      { timestamp: nowTime, level: 'info', message: `Initializing generator core. Mapping target idea: "${customIdea}"` }
    ]);

    try {
      const response = await fetch('/api/generate-workflow', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ idea: customIdea })
      });

      if (!response.ok) {
        const errJson = await response.json();
        throw new Error(errJson.error || 'Generative workspace creation timed out.');
      }

      const data = await response.json();
      
      if (data.steps && data.layers) {
        setWorkflowSteps(data.steps);
        setLayers(data.layers);
        setActiveStep('reference');
        
        const okTime = new Date().toTimeString().split(' ')[0];
        setShipLogs((prev) => [
          ...prev,
          { 
            timestamp: okTime, 
            level: data.isFallback ? 'info' : 'success', 
            message: data.isFallback
              ? `Downstream model high-demand fallback active. Procedurally compiled 4 engineering phases and 5 depth layers for "${customIdea}".`
              : `Scaffold complete! Generated 4 customized engineering phases and 5 interactive depth layers.` 
          }
        ]);
      } else {
        throw new Error('Received invalid configuration matrix from generative model.');
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'Workflow compilation interrupted.');
      const failTime = new Date().toTimeString().split(' ')[0];
      setShipLogs((prev) => [
        ...prev,
        { timestamp: failTime, level: 'error', message: `Compilation error: ${err.message || 'connection failed'}` }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleResetWorkflow = () => {
    setWorkflowSteps(WORKFLOW_STEPS);
    setLayers(INITIAL_LAYERS);
    setActiveStep('reference');
    const resetTime = new Date().toTimeString().split(' ')[0];
    setShipLogs((prev) => [
      ...prev,
      { timestamp: resetTime, level: 'success', message: 'Restored original vision-encoder & Claude refinement template matrix.' }
    ]);
  };

  // --- Copy Prompt to Clipboard Utility ---
  const currentStepData = workflowSteps.find(s => s.id === (activeStep === 'shipment' ? 'refinement' : activeStep)) || workflowSteps[0];

  const handleCopyPrompt = () => {
    const textToCopy = activePromptTab === 'prompt' ? currentStepData.prompt : currentStepData.outputSpec;
    navigator.clipboard.writeText(textToCopy);
    setCopyStatus('Copied!');
    setTimeout(() => {
      setCopyStatus('Copy to Clipboard');
    }, 2000);
  };

  return (
    <>
      <ThreeBackground />
      <div 
        ref={mainContainerRef}
        className={`w-full mx-auto text-[#F5F5F5] font-sans flex flex-col min-h-screen relative border-white/5 backdrop-blur-md transition-all duration-300 ${
          isFullscreen 
            ? 'max-w-none border-0 rounded-none h-screen overflow-y-auto bg-neutral-950' 
            : 'max-w-7xl border-x bg-neutral-950/70'
        }`}
      >
        
        {/* Absolute ambient light effects behind the app */}
        <div className="absolute inset-0 opacity-15 pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-5%] left-[-10%] w-[600px] h-[600px] bg-blue-600 rounded-full blur-[150px]" />
        <div className="absolute bottom-[-5%] right-[-10%] w-[700px] h-[700px] bg-emerald-500 rounded-full blur-[180px]" />
      </div>

      {/* 1. Header Navigation Bar (Editorial Grid Style) */}
      <nav className="h-16 flex items-center justify-between px-6 md:px-10 border-b border-white/10 relative z-20 bg-black/40 backdrop-blur-md">
        <div className="flex items-center gap-4 md:gap-8">
          <span className="text-xs font-bold tracking-[0.3em] uppercase opacity-90 text-white flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Antigravity Engine
          </span>
          <span className="h-4 w-px bg-white/20" />
          <span className="text-[9px] md:text-[10px] tracking-widest uppercase opacity-40 font-mono">
            v4.7.2 Production Ready
          </span>
        </div>
        <div className="flex items-center gap-6">
          <div className="flex gap-4 md:gap-6 text-[9px] md:text-[10px] tracking-widest uppercase font-mono">
            {workflowSteps.map((step) => (
              <button
                key={step.id}
                onClick={() => handleStepSelect(step.id)}
                className={`hover:text-emerald-400 transition-colors cursor-pointer ${
                  activeStep === step.id ? 'text-emerald-400 font-bold underline underline-offset-4' : 'text-white/60'
                }`}
              >
                {step.id.toUpperCase()}
              </button>
            ))}
          </div>
          <span className="h-4 w-px bg-white/20 hidden md:block" />
          <button
            onClick={handleToggleFullscreen}
            className="flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-mono tracking-[0.15em] uppercase border border-white/10 hover:border-white/25 rounded bg-black/20 hover:bg-black/50 text-white/60 hover:text-emerald-400 transition-all duration-300 cursor-pointer"
            title={isFullscreen ? "Exit Fullscreen" : "Enter Fullscreen"}
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5 text-emerald-400" /> : <Maximize2 className="w-3.5 h-3.5" />}
            <span>{isFullscreen ? 'Exit Full' : 'Fullscreen'}</span>
          </button>
          <span className="h-4 w-px bg-white/20 hidden md:block" />
          <button
            onClick={() => setAudioEnabled(prev => !prev)}
            className={`flex items-center gap-1.5 px-2.5 py-1 text-[9px] font-mono tracking-[0.15em] uppercase border transition-all duration-300 rounded bg-black/20 hover:bg-black/50 ${
              audioEnabled 
                ? 'text-emerald-400 border-emerald-500/30' 
                : 'text-white/40 border-white/10 hover:border-white/25'
            }`}
          >
            {audioEnabled ? <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> : <VolumeX className="w-3.5 h-3.5" />}
            <span>AUDIO: {audioEnabled ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        {/* Subtle, thin scroll-linked progress indicator */}
        <div className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-white/5 z-30">
          <div 
            className="h-full bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400 transition-all duration-75 ease-out shadow-[0_0_8px_rgba(52,211,153,0.5)]"
            style={{ width: `${Math.max(0, Math.min(100, ((scrollYLerp - 50) / 260) * 100))}%` }}
          />
        </div>
      </nav>

      {/* 2. Main Page Layout (12-Column Asymmetric Grid) */}
      <main className="flex-1 flex flex-col md:flex-row relative z-10">
        {/* Left Vertical Margins Sidebar (Editorial Style) */}
        <div className="w-full md:w-12 border-b md:border-b-0 md:border-r border-white/10 flex md:items-center justify-center py-4 md:py-10 bg-black/20 md:bg-transparent">
          <div className="rotate-0 md:rotate-180 md:[writing-mode:vertical-lr] text-[8px] md:text-[10px] tracking-[0.5em] uppercase opacity-40 font-mono whitespace-nowrap px-4 md:px-0">
            The Two-Brain Workflow Architecture // Kimi v2.6 + Claude v4.7
          </div>
        </div>

        {/* Center content container */}
        <div className="flex-1 grid grid-cols-12 gap-0">
          
          {/* Header Typography Banner Block */}
          <motion.div 
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="col-span-12 p-6 md:p-10 border-b border-white/10 relative overflow-hidden cursor-help"
            onMouseEnter={() => triggerTooltipEnter({
              title: "Two-Brain Header",
              sub: "Double-Agent Editorial Banner",
              desc: "Pairs structural Vision Models (MoonViT) with fluid motion controllers (Claude) to design perfect parallax experiences.",
              meta: "RATIO: 1:1 RESOLVED • INERTIAL_SPEED: 0.12"
            })}
            onMouseMove={triggerTooltipMove}
            onMouseLeave={triggerTooltipLeave}
          >
            <motion.div 
              variants={itemVariants} 
              className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4"
            >
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold tracking-[0.2em] uppercase font-mono">
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Vision Encoder / MoonViT K2.6 & Claude 4.7 Motion System</span>
              </div>
              <div className="flex items-center gap-4 text-[10px] font-mono text-white/50">
                <span className="flex items-center gap-1">
                  <Activity className="w-3.5 h-3.5 text-blue-400" />
                  Lag Smooth: {parameters.lerpFactor.toFixed(2)}
                </span>
                <span className="h-3 w-px bg-white/10" />
                <span>Scroll: {scrollYLerp.toFixed(0)}px</span>
              </div>
            </motion.div>

            <motion.h1 
              variants={itemVariants}
              className="text-5xl sm:text-7xl md:text-[100px] font-extrabold leading-[0.85] tracking-tighter mb-6 font-display uppercase relative"
            >
              SPATIAL<br/>
              <span className="text-transparent text-stroke-white select-none">REASONING</span>
            </motion.h1>

            <motion.div 
              variants={itemVariants}
              className="editorial-cols max-w-4xl text-sm pb-2"
            >
              <p className="editorial-paragraph editorial-dropcap mb-4">
                Demonstrating the synergistic double-agent architecture. We use Kimi K2.6's visual encoder to replicate rigid spatial properties, grid boxes, and z-layer specs. By parsing the underlying spatial relationship from the reference images, the initial structural foundation of the landing page is safely locked.
              </p>
              <p className="editorial-paragraph">
                In the subsequent pass, Claude 4.7 functions as the senior logic engineer to inject complex, physics-based scroll triggers, lerp-controlled inertia, and staggered entry animations in a single high-priority pass. The combined workflow merges spatial replication with advanced fluid motion.
              </p>
            </motion.div>
          </motion.div>

          {/* LEFT AREA: Interactive Parallax Lab + Step Explorers (Col-span 8) */}
          <div className="col-span-12 lg:col-span-8 p-6 md:p-8 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-white/10 gap-8">
            
            {/* Simulation Stage Section */}
            <div 
              ref={stageContainerRef}
              onMouseMove={(e) => {
                handleMouseMove(e);
                triggerTooltipMove(e);
              }}
              onMouseEnter={() => triggerTooltipEnter({
                title: "SPATIAL LAB VIEWPORT",
                sub: "Interactive 3D Sandbox",
                desc: "Simulates actual layered movement speed. Drag or scroll to see independent movement based on custom depth coordinates.",
                meta: "RENDER_API: THREE.JS CANVASES • LAYERS_LOADED: 5"
              })}
              onMouseLeave={() => {
                handleMouseLeave();
                triggerTooltipLeave();
              }}
              className="relative cursor-help"
            >
              <ParallaxStage 
                layers={layers}
                parameters={parameters}
                scrollY={scrollYLerp}
                mouseX={mousePosLerp.x}
                mouseY={mousePosLerp.y}
                viewMode={viewMode}
                showGridLines={showGridLines}
                activeStep={activeStep}
              />
            </div>

            {/* Dynamic Step Description Cards */}
            <AnimatePresence mode="wait">
              <motion.div 
                key={activeStep}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className="grid grid-cols-1 md:grid-cols-12 gap-6 bg-white/[0.02] border border-white/5 rounded-xl p-6 relative backdrop-blur-sm cursor-help"
                onMouseEnter={() => triggerTooltipEnter({
                  title: "COMPILER WORKFLOW DETAIL",
                  sub: "Selected Stage Manifest",
                  desc: "Shows the exact natural language prompt sent to the LLM, alongside the structured JSON coordinates produced for layout generation.",
                  meta: "DATA_VISUALIZER: READY • TYPE: RAW_COMPILE"
                })}
                onMouseMove={triggerTooltipMove}
                onMouseLeave={triggerTooltipLeave}
              >
                <div className="md:col-span-8 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono px-2 py-0.5 bg-emerald-500/15 text-emerald-400 rounded border border-emerald-500/25 uppercase font-bold">
                      {currentStepData.engine}
                    </span>
                    <span className="text-[10px] font-mono text-white/40">
                      Timeframe: {currentStepData.timeframe}
                    </span>
                  </div>
                  
                  <h3 className="text-xl font-bold font-display text-white">
                    {currentStepData.title}
                  </h3>
                  
                  <p className="editorial-paragraph editorial-dropcap text-xs md:text-sm">
                    {currentStepData.description}
                  </p>

                  {/* Vertical numerical trackers */}
                  <div className="pt-4 flex gap-6 text-[10px] uppercase tracking-wider font-mono text-white/50 border-t border-white/5">
                    <span className={activeStep === 'reference' ? 'text-blue-400 font-bold' : ''}>01. Discovery</span>
                    <span className="opacity-30">→</span>
                    <span className={activeStep === 'scaffolding' ? 'text-emerald-400 font-bold' : ''}>02. Scaffolding</span>
                    <span className="opacity-30">→</span>
                    <span className={activeStep === 'refinement' ? 'text-purple-400 font-bold' : ''}>03. Refinement</span>
                  </div>
                </div>

                {/* Code/Prompt Copy Vault panel */}
                <div className="md:col-span-4 border-t md:border-t-0 md:border-l border-white/10 pt-4 md:pt-0 md:pl-6 flex flex-col justify-between">
                  <div>
                    <div className="flex border-b border-white/5 text-[9px] font-mono mb-2">
                      <button 
                        onClick={() => setActivePromptTab('prompt')}
                        className={`pb-1 pr-3 uppercase font-bold ${activePromptTab === 'prompt' ? 'text-emerald-400 border-b border-emerald-400' : 'text-white/40'}`}
                      >
                        Prompt Code
                      </button>
                      <button 
                        onClick={() => setActivePromptTab('output')}
                        className={`pb-1 px-3 uppercase font-bold ${activePromptTab === 'output' ? 'text-blue-400 border-b border-blue-400' : 'text-white/40'}`}
                      >
                        Output JSON
                      </button>
                    </div>
                    <div className="h-28 overflow-y-auto bg-black/60 p-2.5 rounded border border-white/5 font-mono text-[9px] leading-relaxed text-white/60 text-left select-text scrollbar-thin">
                      <pre className="whitespace-pre-wrap">
                        {activePromptTab === 'prompt' ? currentStepData.prompt : currentStepData.outputSpec}
                      </pre>
                    </div>
                  </div>

                  <button
                    onClick={handleCopyPrompt}
                    className="mt-3 w-full py-2 border border-white/15 bg-black/40 hover:bg-black/80 text-white hover:text-emerald-400 text-[9px] uppercase tracking-[0.2em] font-mono rounded flex items-center justify-center gap-1.5 transition-all"
                  >
                    {copyStatus === 'Copied!' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copyStatus}</span>
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* AI Generator & Auto-Pilot Station */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-2 border-t border-white/10 pt-4">
              
              {/* Box 1: Auto-Pilot Station */}
              <div 
                className="border border-white/5 bg-white/[0.01] rounded-xl p-4 flex flex-col justify-between cursor-help"
                onMouseEnter={() => triggerTooltipEnter({
                  title: "AUTOMATION ENGINE",
                  sub: "Continuous Motion Pilot",
                  desc: "Runs an algorithmic scroll loop that rotates the camera coordinates, generates sine wave inputs, and simulates real user scroll fatigue.",
                  meta: "STATUS: AUTOMATED_LOOPS • RATE: 60HZ"
                })}
                onMouseMove={triggerTooltipMove}
                onMouseLeave={triggerTooltipLeave}
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Activity className={`w-4 h-4 ${autoPilot ? 'text-emerald-400 animate-pulse' : 'text-white/40'}`} />
                    <span className="text-xs uppercase font-mono tracking-wider text-white font-bold">Automation Station</span>
                  </div>
                  <p className="editorial-paragraph text-[11px] mb-4">
                    Instantly automate the 3D visual sandbox. The system will rotate coordinates, simulate physics scroll waves, and cycle through the engineering lifecycle automatically.
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setAutoPilot(!autoPilot)}
                    className={`flex-1 py-2 rounded font-mono text-[10px] uppercase tracking-wider flex items-center justify-center gap-1.5 transition-all border ${
                      autoPilot 
                        ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30 font-bold' 
                        : 'bg-black/40 text-white/70 border-white/10 hover:border-white/20 hover:text-white'
                    }`}
                  >
                    {autoPilot ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 text-emerald-400" />}
                    <span>{autoPilot ? 'Stop Auto-Pilot' : 'Activate Auto-Pilot'}</span>
                  </button>
                </div>
              </div>

              {/* Box 2: Custom Workflow Generator */}
              <div 
                className="border border-white/5 bg-white/[0.01] rounded-xl p-4 flex flex-col justify-between cursor-help"
                onMouseEnter={() => triggerTooltipEnter({
                  title: "AI WORKFLOW SCENE CREATOR",
                  sub: "On-demand Spatial Compilation",
                  desc: "Synthesize full layouts dynamically from natural language. The dual models generate layer coordinates, descriptions, colors, and speeds.",
                  meta: "LLM_PIPELINE: HYBRID_MODEL_RESOLVER"
                })}
                onMouseMove={triggerTooltipMove}
                onMouseLeave={triggerTooltipLeave}
              >
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    <Wand2 className="w-4 h-4 text-purple-400" />
                    <span className="text-xs uppercase font-mono tracking-wider text-white font-bold">AI Workflow Builder</span>
                  </div>
                  <p className="editorial-paragraph text-[11px] mb-3">
                    Scaffold customized 3D parallax prompts and layout configurations for *your own* design idea.
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="relative">
                    <input
                      type="text"
                      value={customIdea}
                      onChange={(e) => setCustomIdea(e.target.value)}
                      placeholder="e.g., Cyberpunk glassmorphic cockpit..."
                      disabled={isGenerating}
                      className="w-full bg-black/60 border border-white/10 rounded px-2.5 py-1.5 text-[10px] text-white placeholder-white/30 focus:outline-none focus:border-purple-500 transition-colors"
                    />
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={handleGenerateWorkflow}
                      disabled={isGenerating || !customIdea.trim()}
                      className="flex-1 py-1.5 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-900/30 disabled:text-white/30 text-white text-[10px] uppercase tracking-wider font-mono rounded flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      {isGenerating ? (
                        <>
                          <Loader2 className="w-3 h-3 animate-spin" />
                          <span>Generating...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3 h-3" />
                          <span>Create Workspace</span>
                        </>
                      )}
                    </button>

                    <button
                      onClick={handleResetWorkflow}
                      disabled={isGenerating}
                      title="Reset to default template"
                      className="px-2 py-1.5 border border-white/10 hover:bg-white/5 text-white/60 hover:text-white rounded transition-colors"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {errorMsg && (
                    <p className="text-[9px] text-red-400 font-mono text-center">{errorMsg}</p>
                  )}
                </div>
              </div>

            </div>
          </div>

          {/* RIGHT AREA: Sliders Controls + Terminal Log Console (Col-span 4) */}
          <div className="col-span-12 lg:col-span-4 flex flex-col border-t lg:border-t-0 border-white/10 bg-black/10">
            {/* Top half: Sliders and parameters */}
            <div 
              className="p-6 md:p-8 border-b border-white/10 flex-1 cursor-help"
              onMouseEnter={() => triggerTooltipEnter({
                title: "NEURAL CORE CONTROLS",
                sub: "Mathematical Tuning Rail",
                desc: "Allows granular adjustment of lerp coefficients, rotation matrices, 3D orthographic toggle, and simulated coordinate bounds.",
                meta: "CALIBRATED: TRUE • DRIFT: MINIMAL"
              })}
              onMouseMove={triggerTooltipMove}
              onMouseLeave={triggerTooltipLeave}
            >
              <ControlPanel 
                parameters={parameters}
                onChange={setParameters}
                scrollYTarget={scrollYTarget}
                onScrollYChange={setScrollYTarget}
                viewMode={viewMode}
                onViewModeChange={setViewMode}
                showGridLines={showGridLines}
                onToggleGridLines={setShowGridLines}
              />
            </div>

            {/* Bottom half: Terminal Logs and trigger shipment button */}
            <div className="p-6 md:p-8 bg-black/30">
              <div className="mb-4">
                <span className="text-[10px] uppercase tracking-widest opacity-40 font-mono block mb-1">
                  Agentic DevOps Module
                </span>
                <p className="editorial-paragraph editorial-dropcap text-xs md:text-sm">
                  Execute the two-brain shipment directly to target and review live console logs below.
                </p>
              </div>

              <div
                className="cursor-help"
                onMouseEnter={() => triggerTooltipEnter({
                  title: "COMPILER LIFE-CYCLE",
                  sub: "Flowchart Architecture",
                  desc: "Renders the linear sequence of compilation steps: Reference (Discovery) -> Scaffolding (Structure) -> Refinement (Motion) -> Shipment.",
                  meta: "INTERFACE: INTERACTIVE_MAP_NODES"
                })}
                onMouseMove={triggerTooltipMove}
                onMouseLeave={triggerTooltipLeave}
              >
                <WorkflowMap 
                  steps={workflowSteps}
                  activeStep={activeStep}
                  onStepSelect={handleStepSelect}
                />
              </div>

              <div
                className="cursor-help"
                onMouseEnter={() => triggerTooltipEnter({
                  title: "TELEMETRY & CPU RADAR",
                  sub: "Hardware Allocation Metrics",
                  desc: "Traces real-time page performance, actual requestAnimationFrame frames-per-second, and JavaScript heap allocation changes.",
                  meta: "CHARTS: RECHARTS_DYNAMIC_LINES"
                })}
                onMouseMove={triggerTooltipMove}
                onMouseLeave={triggerTooltipLeave}
              >
                <PerformanceWidget 
                  scrollYLerp={scrollYLerp}
                  isShipping={isShipping}
                />
              </div>

              <div
                className="cursor-help"
                onMouseEnter={() => triggerTooltipEnter({
                  title: "PRODUCTION LOG TERMINAL",
                  sub: "DevOps Container Proxy",
                  desc: "Streaming terminal that mirrors backend Docker container orchestration. Allows users to export audit-ready Markdown/JSON logs.",
                  meta: "TARGET: CLOUD_RUN • PORT_3000"
                })}
                onMouseMove={triggerTooltipMove}
                onMouseLeave={triggerTooltipLeave}
              >
                <TerminalLogs 
                  logs={shipLogs}
                  isShipping={isShipping}
                  onShip={handleExecuteShipment}
                />
              </div>
            </div>
          </div>

        </div>
      </main>

      {/* 3. Production Status & Editorial Footer */}
      <footer className="h-16 flex items-center justify-between px-6 md:px-10 border-t border-white/10 relative z-20 bg-black/40 backdrop-blur-md select-none text-white/80">
        <div className="flex items-center gap-4 md:gap-8">
          <span className="text-[9px] md:text-[10px] font-mono uppercase tracking-[0.25em] text-white/60 flex items-center gap-2">
            <Zap className="w-3.5 h-3.5 text-emerald-400 fill-emerald-400/20 animate-pulse" />
            <span>SYS_STATUS: OPTIMAL</span>
          </span>
          <span className="h-4 w-px bg-white/20 hidden sm:block" />
          <span className="text-[9px] md:text-[10px] font-mono uppercase tracking-[0.25em] text-white/40 hidden sm:block">
            PUBLICATION_DATE: <span className="text-white/80 font-bold">2026-06-24</span>
          </span>
        </div>
        <div className="flex items-center gap-4 md:gap-6 text-[9px] md:text-[10px] font-mono uppercase tracking-[0.25em] text-white/40">
          <span className="hidden md:inline">BUILD 0x7FF12</span>
          <span className="h-4 w-px bg-white/20 hidden md:block" />
          <span className="text-white/80 font-bold tracking-[0.3em]">
            COPYRIGHT © {new Date().getFullYear()} ANTIGRAVITY LABS
          </span>
        </div>
      </footer>

      {/* Dynamic Floating Editorial Tooltip */}
      <AnimatePresence>
        {hoveredTooltip && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, filter: 'blur(4px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.95, filter: 'blur(2px)' }}
            transition={{ duration: 0.12, ease: 'easeOut' }}
            className="fixed z-50 pointer-events-none bg-neutral-950/95 border border-white/15 p-3.5 rounded-lg shadow-2xl max-w-[280px] font-sans text-xs select-none backdrop-blur-md"
            style={{
              left: tooltipPos.x + (tooltipPos.x + 290 > window.innerWidth ? -300 : 15),
              top: tooltipPos.y + (tooltipPos.y + 160 > window.innerHeight ? -170 : 15),
            }}
          >
            <div className="flex items-center justify-between gap-4 border-b border-white/10 pb-1.5 mb-2">
              <span className="font-mono text-[9px] font-black uppercase tracking-widest text-emerald-400">
                {hoveredTooltip.title}
              </span>
              <span className="font-mono text-[8px] text-white/30 uppercase tracking-widest">
                {hoveredTooltip.sub}
              </span>
            </div>
            <p className="text-[10px] text-white/70 leading-relaxed font-normal">
              {hoveredTooltip.desc}
            </p>
            <div className="mt-2.5 pt-1.5 border-t border-white/5 font-mono text-[7px] text-white/40 uppercase tracking-[0.25em] flex items-center justify-between">
              <span>SYSTEM PARAMETER</span>
              <span className="text-emerald-500/80 font-bold">{hoveredTooltip.meta}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </>
  );
}
