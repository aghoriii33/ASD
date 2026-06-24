import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { LogMessage } from '../types';
import { Terminal, Play, CheckCircle2, AlertTriangle, ShieldCheck, Download, ChevronDown, FileText, FileCode } from 'lucide-react';

interface TerminalLogsProps {
  logs: LogMessage[];
  isShipping: boolean;
  onShip: () => void;
}

export const TerminalLogs: React.FC<TerminalLogsProps> = ({ logs, isShipping, onShip }) => {
  const terminalEndRef = useRef<HTMLDivElement>(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (terminalEndRef.current) {
      terminalEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [logs]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const downloadReport = (format: 'md' | 'json') => {
    let content = '';
    let mimeType = 'text/plain';
    let filename = `antigravity_simulation_report_${new Date().toISOString().slice(0, 10)}`;

    if (format === 'md') {
      mimeType = 'text/markdown;charset=utf-8;';
      filename += '.md';
      content = `# Antigravity Ship Simulation Report\n`;
      content += `===================================\n\n`;
      content += `- **Generated At**: ${new Date().toLocaleString()}\n`;
      content += `- **Target Host**: 0.0.0.0\n`;
      content += `- **Target Port**: 3000\n`;
      content += `- **Environment**: Cloud Run Container\n`;
      content += `- **System Status**: Active\n`;
      content += `- **Total Logs**: ${logs.length}\n\n`;
      content += `## Simulation Log History\n\n`;
      content += `| Timestamp | Level | Message |\n`;
      content += `| :--- | :--- | :--- |\n`;
      logs.forEach(log => {
        const levelUpper = log.level.toUpperCase();
        content += `| ${log.timestamp} | **${levelUpper}** | ${log.message} |\n`;
      });
    } else {
      mimeType = 'application/json;charset=utf-8;';
      filename += '.json';
      const reportObj = {
        title: "Antigravity Ship Simulation Report",
        generatedAt: new Date().toISOString(),
        environment: {
          host: "0.0.0.0",
          port: 3000,
          target: "Cloud Run Container",
          status: "active"
        },
        logsCount: logs.length,
        logs: logs.map(l => ({
          timestamp: l.timestamp,
          level: l.level,
          message: l.message
        }))
      };
      content = JSON.stringify(reportObj, null, 2);
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setDropdownOpen(false);
  };

  return (
    <div className="bg-black/80 border border-white/10 rounded-xl overflow-hidden flex flex-col h-[280px] font-mono shadow-2xl">
      {/* Terminal Title Bar */}
      <div className="h-10 border-b border-white/10 bg-black/60 px-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <span className="text-[10px] tracking-[0.2em] font-mono uppercase text-white/70 font-bold">
            ANTIGRAVITY SHIP COMMAND CONSOLE
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-[9px] uppercase tracking-[0.15em] font-mono text-emerald-400 font-bold">
            LIVE LINK: ACTIVE
          </span>
        </div>
      </div>

      {/* Logs Console */}
      <div className="flex-1 p-4 overflow-y-auto text-xs space-y-2 select-text scrollbar-thin">
        <AnimatePresence initial={false}>
          {logs.map((log, index) => {
            let color = 'text-white/60';
            let prefix = '[INFO]';
            
            if (log.level === 'success') {
              color = 'text-emerald-400 font-bold';
              prefix = '[OK]';
            } else if (log.level === 'warn') {
              color = 'text-yellow-400 font-bold';
              prefix = '[WARN]';
            } else if (log.level === 'error') {
              color = 'text-rose-500 font-bold';
              prefix = '[FAIL]';
            }

            return (
              <motion.div 
                key={`${index}-${log.timestamp}`}
                initial={{ opacity: 0, y: 3, filter: 'blur(1px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.18, ease: 'easeOut' }}
                className={`flex items-start gap-2 leading-relaxed ${color}`}
              >
                <span className="opacity-40 select-none text-[10px]">{log.timestamp}</span>
                <span className="font-bold select-none">{prefix}</span>
                <span>{log.message}</span>
              </motion.div>
            );
          })}
          {isShipping && (
            <motion.div 
              key="shipping-loader"
              initial={{ opacity: 0, y: 3 }}
              animate={{ opacity: [0.4, 1, 0.4] }}
              exit={{ opacity: 0 }}
              transition={{ 
                opacity: { repeat: Infinity, duration: 1.5, ease: 'easeInOut' },
                default: { duration: 0.2 }
              }}
              className="flex items-center gap-2 text-blue-400 font-bold"
            >
              <span className="opacity-40 select-none text-[10px]">--:--:--</span>
              <span>[BUSY]</span>
              <span>Bundling server environment & compressing assets...</span>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={terminalEndRef} />
      </div>

      {/* Terminal Action footer */}
      <div className="h-12 border-t border-white/10 bg-black/40 px-4 flex items-center justify-between">
        <span className="text-[9px] text-white/40 font-mono uppercase tracking-[0.15em]">
          PRODUCTION TARGET: CLOUD RUN CONTAINER / PORT 3000
        </span>
        <div className="flex items-center gap-2.5 relative" ref={dropdownRef}>
          {/* Download Dropdown Trigger */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center gap-1 px-2.5 py-1.5 rounded text-[10px] uppercase font-bold tracking-widest border border-white/10 hover:border-white/20 bg-white/[0.02] hover:bg-white/[0.06] text-white/80 cursor-pointer transition-all"
              title="Download report of the current simulation session"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export</span>
              <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Elegant Popover Menu */}
            {dropdownOpen && (
              <div className="absolute right-0 bottom-full mb-2 w-40 bg-neutral-950 border border-white/10 rounded-lg shadow-xl py-1 z-50 overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-150">
                <button
                  onClick={() => downloadReport('md')}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-[10px] font-mono tracking-wider uppercase text-white/70 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <FileText className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Markdown (.md)</span>
                </button>
                <button
                  onClick={() => downloadReport('json')}
                  className="w-full flex items-center gap-2 px-3 py-2 text-left text-[10px] font-mono tracking-wider uppercase text-white/70 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <FileCode className="w-3.5 h-3.5 text-blue-400" />
                  <span>JSON (.json)</span>
                </button>
              </div>
            )}
          </div>

          {/* Action Trigger */}
          <button
            onClick={onShip}
            disabled={isShipping}
            className={`flex items-center gap-2 px-4 py-1.5 rounded text-[10px] uppercase font-bold tracking-widest transition-all border ${
              isShipping
                ? 'bg-blue-600/20 border-blue-600/30 text-blue-400 cursor-not-allowed'
                : 'bg-emerald-500 hover:bg-emerald-400 border-emerald-500 hover:border-emerald-400 text-black cursor-pointer shadow-[0_0_15px_rgba(52,211,153,0.3)]'
            }`}
          >
            <Play className="w-3.5 h-3.5" />
            <span>{isShipping ? 'Compiling...' : 'Execute Shipment'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
