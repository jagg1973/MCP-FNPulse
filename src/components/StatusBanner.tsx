import React from "react";
import { Brain, Server, Key, ShieldAlert, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";

interface StatusBannerProps {
  geminiConfigured: boolean;
  mcpConfigured: boolean;
  mcpTokenOverride: string;
  setMcpTokenOverride: (token: string) => void;
  onRefreshConfig: () => void;
}

export const StatusBanner: React.FC<StatusBannerProps> = ({
  geminiConfigured,
  mcpConfigured,
  mcpTokenOverride,
  setMcpTokenOverride,
  onRefreshConfig,
}) => {
  const isRealMode = geminiConfigured && (mcpConfigured || mcpTokenOverride);

  return (
    <header className="flex flex-col lg:flex-row items-center justify-between px-6 py-3 border-b border-slate-800 bg-[#16191F] text-slate-300 gap-4 shrink-0">
      {/* Left Branding Group */}
      <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
        <div className="h-8 w-8 bg-orange-600 rounded flex items-center justify-center font-bold text-white tracking-tight shrink-0 shadow-sm shadow-orange-950">
          FN
        </div>
        <div className="min-w-0">
          <h1 className="text-base md:text-lg font-display font-bold tracking-tight text-white flex items-center gap-2">
            Pulse <span className="text-slate-400 font-normal">Autonomous Orchestrator</span>
          </h1>
          <p className="text-[10px] text-slate-500 font-mono leading-none mt-0.5 uppercase tracking-wider">
            YMYL Tier-1 Content Node
          </p>
        </div>
        
        {/* Connection status badge */}
        <div className="flex items-center gap-2 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20 text-emerald-400 font-mono text-[9px] uppercase tracking-wider font-bold">
          <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse"></div>
          <span>MCP {mcpConfigured || mcpTokenOverride ? "CONNECTED" : "SIMULATED"}</span>
        </div>
      </div>

      {/* Middle Interactive Status and Key Controls */}
      <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto justify-start lg:justify-center">
        {/* Gemini indicator */}
        <div className={`px-2.5 py-1 rounded border text-[10px] font-mono flex items-center gap-1.5 ${
          geminiConfigured 
            ? "bg-slate-900/60 border-emerald-500/30 text-emerald-400" 
            : "bg-slate-900/60 border-amber-500/30 text-amber-400"
        }`}>
          <Key className="w-3 h-3" />
          GEMINI: {geminiConfigured ? "READY" : "MISSING KEY"}
        </div>

        {/* Engine status indicator */}
        <div className={`px-2.5 py-1 rounded border text-[10px] font-mono flex items-center gap-1.5 ${
          isRealMode 
            ? "bg-indigo-500/10 border-indigo-500/20 text-indigo-400" 
            : "bg-amber-500/10 border-amber-500/20 text-amber-400"
        }`}>
          <div className={`h-1.5 w-1.5 rounded-full ${isRealMode ? "bg-indigo-400" : "bg-amber-400"}`} />
          {isRealMode ? "LIVE RUNNER" : "SANDBOX RUNNER"}
        </div>

        {/* Secret inputs container */}
        <div className="flex items-center gap-2 bg-[#0F1115] px-2 py-1 rounded border border-slate-800">
          <input
            type="password"
            placeholder="Override MCP Token..."
            value={mcpTokenOverride}
            onChange={(e) => setMcpTokenOverride(e.target.value)}
            className="bg-transparent border-0 text-[10px] font-mono focus:ring-0 focus:outline-none text-slate-300 w-28 placeholder-slate-600"
          />
          {mcpTokenOverride && (
            <button
              onClick={() => setMcpTokenOverride("")}
              className="text-[9px] font-mono text-red-400 hover:text-red-300 underline"
            >
              CLEAR
            </button>
          )}
        </div>
      </div>

      {/* Right Telemetry / Actions */}
      <div className="flex items-center gap-4 w-full lg:w-auto justify-between lg:justify-end shrink-0">
        <div className="text-right hidden sm:block">
          <p className="text-[9px] uppercase text-slate-500 font-mono font-bold tracking-wider">Current Run Visibility</p>
          <p className="text-white font-mono text-xs font-semibold">+14.2% <span className="text-emerald-400">▲</span></p>
        </div>
        <div className="h-6 w-[1px] bg-slate-800 hidden sm:block"></div>
        <div className="text-right hidden sm:block">
          <p className="text-[9px] uppercase text-slate-500 font-mono font-bold tracking-wider">EEAT Confidence</p>
          <p className="text-white font-mono text-xs font-semibold">98.4/100</p>
        </div>
        <button 
          onClick={onRefreshConfig}
          className="bg-orange-600 hover:bg-orange-500 text-white px-3 py-1.5 rounded text-[10px] font-bold font-mono uppercase tracking-wider transition-colors shadow-sm shadow-orange-950 flex items-center gap-1 w-full sm:w-auto justify-center"
        >
          <RefreshCw className="w-3 h-3" />
          Sync System
        </button>
      </div>
    </header>
  );
};
