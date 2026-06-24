import React from 'react';
import { SimParameters } from '../types';
import { Sliders, Settings2, HelpCircle } from 'lucide-react';

interface ControlPanelProps {
  parameters: SimParameters;
  onChange: (newParams: SimParameters) => void;
  scrollYTarget: number;
  onScrollYChange: (val: number) => void;
  viewMode: 'flat' | '3d';
  onViewModeChange: (mode: 'flat' | '3d') => void;
  showGridLines: boolean;
  onToggleGridLines: (val: boolean) => void;
}

export const ControlPanel: React.FC<ControlPanelProps> = ({
  parameters,
  onChange,
  scrollYTarget,
  onScrollYChange,
  viewMode,
  onViewModeChange,
  showGridLines,
  onToggleGridLines,
}) => {
  const updateParam = (key: keyof SimParameters, value: any) => {
    onChange({
      ...parameters,
      [key]: value,
    });
  };

  const resetParams = () => {
    onChange({
      lerpFactor: 0.1,
      springTension: 120,
      springDamping: 15,
      staggerDelay: 0.05,
      layerDepthMultiplier: 1.0,
      ambientOpacity: 0.2,
      enableMouseParallax: true,
    });
    onScrollYChange(150);
  };

  return (
    <div className="bg-white/5 border border-white/10 rounded-xl p-5 flex flex-col justify-between h-full backdrop-blur-md">
      <div>
        {/* Title */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <h3 className="text-[11px] font-mono tracking-[0.2em] uppercase text-white font-bold">
              PHYSICS PARAMETER LAB
            </h3>
          </div>
          <button 
            onClick={resetParams}
            className="text-[9px] font-mono uppercase tracking-[0.15em] border border-white/10 hover:border-emerald-500/40 bg-black/30 hover:bg-black/60 px-2 py-1 text-white/60 hover:text-emerald-400 rounded transition-all"
          >
            Reset
          </button>
        </div>

        {/* Sliders and Toggles */}
        <div className="space-y-4">
          {/* Scroll Simulation */}
          <div className="flex flex-col">
            <div className="flex justify-between items-center text-[9px] font-mono uppercase tracking-[0.15em] text-white/50 mb-1.5">
              <span>Scroll Simulator Y</span>
              <span className="text-emerald-400 font-bold tracking-normal normal-case">{scrollYTarget.toFixed(0)}px</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="500" 
              value={scrollYTarget}
              onChange={(e) => onScrollYChange(Number(e.target.value))}
              className="w-full accent-emerald-400 h-1 bg-black/40 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[8px] font-mono text-white/30 mt-1">
              <span>0px (Hero Top)</span>
              <span>500px (Page Bottom)</span>
            </div>
          </div>

          {/* Lerp Factor (Scroll Smoothness) */}
          <div className="flex flex-col">
            <div className="flex justify-between items-center text-[9px] font-mono uppercase tracking-[0.15em] text-white/50 mb-1.5">
              <span>Scroll Interpolation (Lerp)</span>
              <span className="text-emerald-400 font-bold tracking-normal">{parameters.lerpFactor.toFixed(2)}</span>
            </div>
            <input 
              type="range" 
              min="0.01" 
              max="0.5" 
              step="0.01"
              value={parameters.lerpFactor}
              onChange={(e) => updateParam('lerpFactor', Number(e.target.value))}
              className="w-full accent-emerald-400 h-1 bg-black/40 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[8px] font-mono text-white/30 mt-1">
              <span>0.01 (Extremely Smooth/Lag)</span>
              <span>0.5 (Instant Snap)</span>
            </div>
          </div>

          {/* Layer Depth Spacing */}
          <div className="flex flex-col">
            <div className="flex justify-between items-center text-[9px] font-mono uppercase tracking-[0.15em] text-white/50 mb-1.5">
              <span>Layer Depth Multiplier</span>
              <span className="text-blue-400 font-bold tracking-normal">x{parameters.layerDepthMultiplier.toFixed(1)}</span>
            </div>
            <input 
              type="range" 
              min="0.5" 
              max="2.5" 
              step="0.1"
              value={parameters.layerDepthMultiplier}
              onChange={(e) => updateParam('layerDepthMultiplier', Number(e.target.value))}
              className="w-full accent-blue-400 h-1 bg-black/40 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[8px] font-mono text-white/30 mt-1">
              <span>0.5 (Compressed/Flat)</span>
              <span>2.5 (Extreme 3D Depth)</span>
            </div>
          </div>

          {/* Spring Physics (Damping and Tension) */}
          <div className="pt-2 border-t border-white/5 space-y-3">
            <div className="text-[9px] font-bold font-mono tracking-[0.15em] uppercase text-white/40">
              Spring Physics (Claude 4.7)
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col">
                <div className="flex justify-between items-center text-[8px] font-mono uppercase tracking-[0.1em] text-white/50 mb-1">
                  <span>Tension</span>
                  <span className="text-blue-400 font-bold tracking-normal">{parameters.springTension}</span>
                </div>
                <input 
                  type="range" 
                  min="20" 
                  max="300" 
                  step="10"
                  value={parameters.springTension}
                  onChange={(e) => updateParam('springTension', Number(e.target.value))}
                  className="w-full accent-blue-400 h-1 bg-black/40 rounded-lg appearance-none cursor-pointer"
                />
              </div>

              <div className="flex flex-col">
                <div className="flex justify-between items-center text-[8px] font-mono uppercase tracking-[0.1em] text-white/50 mb-1">
                  <span>Damping</span>
                  <span className="text-blue-400 font-bold tracking-normal">{parameters.springDamping}</span>
                </div>
                <input 
                  type="range" 
                  min="2" 
                  max="40" 
                  step="1"
                  value={parameters.springDamping}
                  onChange={(e) => updateParam('springDamping', Number(e.target.value))}
                  className="w-full accent-blue-400 h-1 bg-black/40 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            </div>
          </div>

          {/* Ambient Lighting */}
          <div className="flex flex-col">
            <div className="flex justify-between items-center text-[9px] font-mono uppercase tracking-[0.15em] text-white/50 mb-1.5">
              <span>Ambient Orbs Glow</span>
              <span className="text-emerald-400 font-bold tracking-normal">{(parameters.ambientOpacity * 100).toFixed(0)}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="0.8" 
              step="0.05"
              value={parameters.ambientOpacity}
              onChange={(e) => updateParam('ambientOpacity', Number(e.target.value))}
              className="w-full accent-emerald-400 h-1 bg-black/40 rounded-lg appearance-none cursor-pointer"
            />
          </div>

          {/* Toggles */}
          <div className="pt-2 border-t border-white/5 space-y-2.5">
            <label className="flex items-center gap-2 cursor-pointer select-none text-[10px] font-mono text-white/70">
              <input 
                type="checkbox"
                checked={parameters.enableMouseParallax}
                onChange={(e) => updateParam('enableMouseParallax', e.target.checked)}
                className="rounded border-white/10 bg-black/40 text-emerald-500 accent-emerald-500 focus:ring-0 cursor-pointer w-3.5 h-3.5"
              />
              <span>Enable Mouse Parallax rotation</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer select-none text-[10px] font-mono text-white/70">
              <input 
                type="checkbox"
                checked={showGridLines}
                onChange={(e) => onToggleGridLines(e.target.checked)}
                className="rounded border-white/10 bg-black/40 text-emerald-500 accent-emerald-500 focus:ring-0 cursor-pointer w-3.5 h-3.5"
              />
              <span>Display 12-Column Grid Lines</span>
            </label>
          </div>
        </div>
      </div>

      {/* Mode selectors */}
      <div className="mt-5 pt-3 border-t border-white/10 flex flex-col gap-2">
        <span className="text-[9px] font-bold font-mono tracking-[0.15em] text-white/40 uppercase">
          Composition View Angle
        </span>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => onViewModeChange('flat')}
            className={`py-2 px-3 text-[9px] font-mono uppercase tracking-wider rounded transition-all border ${
              viewMode === 'flat'
                ? 'bg-emerald-500 border-emerald-500 text-black font-bold'
                : 'bg-black/30 border-white/10 text-white/70 hover:border-white/20'
            }`}
          >
            Flat Overlay
          </button>
          <button
            onClick={() => onViewModeChange('3d')}
            className={`py-2 px-3 text-[9px] font-mono uppercase tracking-wider rounded transition-all border ${
              viewMode === '3d'
                ? 'bg-blue-600 border-blue-600 text-white font-bold'
                : 'bg-black/30 border-white/10 text-white/70 hover:border-white/20'
            }`}
          >
            3D Explosion
          </button>
        </div>
      </div>
    </div>
  );
};
