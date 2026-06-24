import React from 'react';
import { motion } from 'motion/react';
import { StepId, WorkflowStep } from '../types';
import { 
  Eye, 
  Layers, 
  Sparkles, 
  Send, 
  ChevronRight,
  HelpCircle
} from 'lucide-react';

interface WorkflowMapProps {
  steps: WorkflowStep[];
  activeStep: StepId;
  onStepSelect: (stepId: StepId) => void;
}

export const WorkflowMap: React.FC<WorkflowMapProps> = ({
  steps,
  activeStep,
  onStepSelect,
}) => {
  // Map step IDs to precise visual representations
  const stepMeta = {
    reference: {
      number: '01',
      icon: Eye,
      color: 'from-blue-500 to-indigo-500',
      shadowColor: 'rgba(59, 130, 246, 0.4)',
      bgActive: 'bg-blue-500/10 border-blue-500/40 text-blue-400',
      bgHover: 'hover:border-blue-500/25 hover:bg-blue-500/5',
      label: 'Discovery',
      engine: 'MoonViT K2.6'
    },
    scaffolding: {
      number: '02',
      icon: Layers,
      color: 'from-emerald-500 to-teal-500',
      shadowColor: 'rgba(16, 185, 129, 0.4)',
      bgActive: 'bg-emerald-500/10 border-emerald-500/40 text-emerald-400',
      bgHover: 'hover:border-emerald-500/25 hover:bg-emerald-500/5',
      label: 'Scaffold',
      engine: 'Kimi Structural'
    },
    refinement: {
      number: '03',
      icon: Sparkles,
      color: 'from-purple-500 to-pink-500',
      shadowColor: 'rgba(168, 85, 247, 0.4)',
      bgActive: 'bg-purple-500/10 border-purple-500/40 text-purple-400',
      bgHover: 'hover:border-purple-500/25 hover:bg-purple-500/5',
      label: 'Physics',
      engine: 'Claude Motion'
    },
    shipment: {
      number: '04',
      icon: Send,
      color: 'from-amber-500 to-orange-500',
      shadowColor: 'rgba(245, 158, 11, 0.4)',
      bgActive: 'bg-amber-500/10 border-amber-500/40 text-amber-400',
      bgHover: 'hover:border-amber-500/25 hover:bg-amber-500/5',
      label: 'Deployment',
      engine: 'Antigravity Ingress'
    }
  };

  const orderedStepIds: StepId[] = ['reference', 'scaffolding', 'refinement', 'shipment'];

  // Helper to determine active/completed path lines
  const getPathProgress = (index: number) => {
    const activeIndex = orderedStepIds.indexOf(activeStep);
    if (activeIndex >= index) return 100;
    return 0;
  };

  return (
    <div className="border border-white/5 bg-white/[0.01] rounded-xl p-4 mb-4 select-none">
      <div className="flex items-center justify-between mb-3.5">
        <div className="flex items-center gap-1.5">
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] uppercase tracking-widest font-mono text-white/80 font-bold">
            Interactive Stage Map
          </span>
        </div>
        <div className="group relative">
          <HelpCircle className="w-3.5 h-3.5 text-white/30 hover:text-white/60 transition-colors cursor-help" />
          <div className="absolute right-0 bottom-full mb-2 w-48 p-2 bg-neutral-900 border border-white/10 rounded text-[9px] text-white/70 font-sans leading-normal opacity-0 pointer-events-none group-hover:opacity-100 transition-opacity z-50 shadow-xl">
            Click on any stage in the flow to inspect its specific prompt, output parameters, and neural compiler settings.
          </div>
        </div>
      </div>

      {/* Visual Flow Container */}
      <div className="relative flex items-center justify-between py-2 px-1">
        {/* Connection Path Line in the Background */}
        <div className="absolute left-6 right-6 top-1/2 -translate-y-1/2 h-[2px] bg-white/10 rounded pointer-events-none z-0">
          <div className="absolute inset-0 bg-white/[0.03] animate-pulse" />
        </div>

        {orderedStepIds.map((stepId, idx) => {
          const meta = stepMeta[stepId];
          const StepIcon = meta.icon;
          const isActive = activeStep === stepId;
          const isPast = orderedStepIds.indexOf(activeStep) > idx;
          const stepData = steps.find(s => s.id === stepId);

          return (
            <React.Fragment key={stepId}>
              {/* Connector Highlight (Only render between stages) */}
              {idx > 0 && (
                <div 
                  className="absolute h-[2px] pointer-events-none z-0 transition-all duration-500 ease-out"
                  style={{
                    left: `${((idx - 0.5) / 3) * 100}%`,
                    width: `${(1 / 3) * 100}%`,
                    transform: 'translateX(-50%)',
                  }}
                >
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-700 ease-out shadow-[0_0_8px_rgba(52,211,153,0.3)]"
                    style={{ width: `${getPathProgress(idx)}%` }}
                  />
                </div>
              )}

              {/* Node Card Button */}
              <div className="relative z-10 flex flex-col items-center">
                <button
                  onClick={() => onStepSelect(stepId)}
                  className={`relative flex items-center justify-center w-11 h-11 rounded-xl border transition-all duration-300 cursor-pointer ${
                    isActive 
                      ? `${meta.bgActive} shadow-[0_0_15px_rgba(255,255,255,0.02)]`
                      : isPast
                        ? 'border-emerald-500/25 bg-emerald-950/10 text-emerald-400/80 hover:border-emerald-400/50'
                        : `border-white/10 bg-black/40 text-white/40 ${meta.bgHover}`
                  }`}
                  title={`${stepData?.title || meta.label} (${meta.engine})`}
                >
                  {/* Subtle glowing ring for Active */}
                  {isActive && (
                    <motion.div 
                      layoutId="activeGlowRing"
                      className={`absolute -inset-[3px] rounded-xl border border-white/25 pointer-events-none`}
                      style={{
                        boxShadow: `0 0 10px ${meta.shadowColor}`,
                      }}
                      transition={{ type: "spring", stiffness: 300, damping: 25 }}
                    />
                  )}

                  {/* Micro Number tag */}
                  <span className={`absolute -top-1.5 -left-1 text-[8px] font-mono px-1 rounded scale-90 ${
                    isActive ? 'bg-white text-black font-black' : 'text-white/30 bg-black/50'
                  }`}>
                    {meta.number}
                  </span>

                  {/* Node Icon */}
                  <StepIcon className={`w-4 h-4 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`} />

                  {/* Dynamic pulse dot */}
                  {isActive && (
                    <span className="absolute bottom-1 right-1 flex h-1.5 w-1.5">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
                    </span>
                  )}
                </button>

                {/* Vertical Label alignment */}
                <div className="absolute top-12 flex flex-col items-center w-24 text-center mt-0.5">
                  <span className={`text-[9px] font-bold tracking-wider uppercase transition-colors duration-300 ${
                    isActive ? 'text-white font-black' : isPast ? 'text-emerald-400/75' : 'text-white/40'
                  }`}>
                    {meta.label}
                  </span>
                  <span className={`text-[7px] font-mono tracking-normal truncate w-full transition-opacity duration-300 ${
                    isActive ? 'text-white/65' : 'text-white/20'
                  }`}>
                    {meta.engine.split(' ')[0]}
                  </span>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>

      {/* Decorative Padding spacer for the absolute label containers below */}
      <div className="h-6" />
    </div>
  );
};
