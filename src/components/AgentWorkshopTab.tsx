import React, { useState } from "react";
import { AgentProfile, ContentItem } from "../types";
import { AGENT_PROFILES } from "../agentsData";
import { 
  Brain, HelpCircle, ArrowRight, Play, Loader2, Check, CheckCircle2, 
  Terminal, ShieldCheck, AlertCircle, Sparkles, BookOpen, FileCode 
} from "lucide-react";
import ReactMarkdown from "react-markdown";

interface AgentWorkshopTabProps {
  contents: ContentItem[];
}

export const AgentWorkshopTab: React.FC<AgentWorkshopTabProps> = ({ contents }) => {
  const [selectedAgent, setSelectedAgent] = useState<AgentProfile>(AGENT_PROFILES[0]);
  const [targetContentId, setTargetContentId] = useState("");
  const [runningJob, setRunningJob] = useState(false);
  const [jobResult, setJobResult] = useState<{ feedback: string; refined?: string } | null>(null);
  const [errorMsg, setErrorMsg] = useState("");

  const handleRunAgentSandbox = async () => {
    if (!targetContentId) return;
    setRunningJob(true);
    setJobResult(null);
    setErrorMsg("");

    try {
      const response = await fetch("/api/orchestrator/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic: `Sandbox Audit by ${selectedAgent.name}`,
          lang: "en",
          type: "article",
          // Send specific signals to the orchestrator route or build a mini-pipeline
        }),
      });
      // For workshop, we can call our dedicated workshop endpoint if available, 
      // or implement an inline proxy that queries Gemini with the agent's prompt on the selected content.
      // Let's call /api/workshop/execute (which we will define in server.ts to be perfect)
      const workshopResponse = await fetch("/api/workshop/execute", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          agentId: selectedAgent.id,
          contentId: targetContentId,
        }),
      });

      const data = await workshopResponse.json();
      if (data.success) {
        setJobResult({
          feedback: data.feedback,
          refined: data.refined
        });
      } else {
        throw new Error(data.error || "Failed to execute agent job.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred during agent execution.");
    } finally {
      setRunningJob(false);
    }
  };

  const selectedArticleText = contents.find(c => c.id === targetContentId);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-slate-300">
      {/* Agent Directory Grid */}
      <div className="space-y-4">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
          FN Pulse Sub-Agent Directory
        </h3>
        
        <div className="space-y-2">
          {AGENT_PROFILES.map((agent) => {
            const isSelected = selectedAgent.id === agent.id;
            return (
              <div
                key={agent.id}
                onClick={() => {
                  setSelectedAgent(agent);
                  setJobResult(null);
                  setErrorMsg("");
                }}
                className={`p-4 rounded-xl border text-left cursor-pointer transition-all ${
                  isSelected 
                    ? "bg-[#121418] border-orange-500/60 text-white shadow-md shadow-orange-950/20" 
                    : "bg-[#16191F] hover:bg-[#121418]/60 border-slate-800 text-slate-300"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <div className={`p-1.5 rounded-lg text-xs bg-orange-500/10 text-orange-400 font-bold border border-orange-500/20 font-mono`}>
                    {agent.id.split("-")[1].toUpperCase()}
                  </div>
                  <div>
                    <h4 className="font-display font-bold text-xs leading-tight">
                      {agent.name.split(":")[1].trim()}
                    </h4>
                    <p className={`text-[10px] ${isSelected ? "text-orange-400" : "text-slate-400"} mt-0.5 font-medium`}>
                      {agent.role}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Agent Workspace */}
      <div className="lg:col-span-2 space-y-6">
        {/* Profile Card */}
        <div className="bg-[#16191F] rounded-xl border border-slate-800 p-6 shadow-md">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="text-[9px] bg-[#121418] border border-slate-800 text-orange-400 font-bold font-mono px-2 py-0.5 rounded uppercase">
                ACTIVE EDITORIAL SUB-AGENT
              </span>
              <h2 className="text-lg font-display font-bold text-white mt-2">
                {selectedAgent.name}
              </h2>
              <p className="text-xs text-slate-400 font-medium mt-0.5 font-sans">
                {selectedAgent.role}
              </p>
            </div>
            <div className="p-2.5 bg-[#121418] rounded-lg text-orange-500 border border-slate-800/80">
              <Brain className="w-5 h-5" />
            </div>
          </div>

          <p className="text-xs text-slate-300 mt-4 leading-relaxed bg-[#121418] p-3.5 border border-slate-800/80 rounded-lg font-sans">
            {selectedAgent.description}
          </p>

          <div className="mt-5 space-y-2">
            <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider font-mono">
              Prompt & Behavioral Directives
            </h4>
            <ul className="space-y-2 text-xs text-slate-300 font-sans">
              {selectedAgent.rules.map((rule, i) => (
                <li key={i} className="flex items-start gap-2 leading-relaxed">
                  <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Interactive Sandbox Auditor */}
        <div className="bg-[#16191F] rounded-xl border border-slate-800 p-6 shadow-md space-y-4">
          <h3 className="text-sm font-bold text-white font-display">
            Agent Workshop Sandbox
          </h3>
          <p className="text-xs text-slate-400 font-sans leading-relaxed">
            Select any article currently loaded into the fnpulse CMS catalog. Run this agent isolated to retrieve dedicated audit telemetry, compliance signoff, or automated text refinements.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 items-end">
            <div className="flex-1 min-w-0 w-full">
              <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 font-mono">
                Target CMS Content
              </label>
              <select
                value={targetContentId}
                onChange={(e) => {
                  setTargetContentId(e.target.value);
                  setJobResult(null);
                  setErrorMsg("");
                }}
                disabled={runningJob}
                className="w-full rounded-lg border border-slate-800 bg-[#121418] px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-orange-500 focus:ring-1 focus:ring-orange-500"
              >
                <option value="">-- Select Content Item --</option>
                {contents.map((c) => (
                  <option key={c.id} value={c.id}>
                    [{c.lang.toUpperCase()}] {c.title} ({c.type})
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={handleRunAgentSandbox}
              disabled={runningJob || !targetContentId}
              className="bg-orange-600 hover:bg-orange-500 text-white rounded-lg h-9 text-xs px-4 font-bold font-mono uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-orange-950/40 disabled:opacity-50 transition-colors cursor-pointer shrink-0 w-full sm:w-auto"
            >
              {runningJob ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />
                  Vetting...
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 fill-current" />
                  Execute Sandbox Job
                </>
              )}
            </button>
          </div>

          {/* Job Outputs */}
          {errorMsg && (
            <div className="text-red-400 bg-red-950/20 border border-red-900/30 p-4 rounded-lg text-xs flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <div>
                <p className="font-bold text-red-300">Execution Failure</p>
                <p className="mt-0.5">{errorMsg}</p>
              </div>
            </div>
          )}

          {jobResult && (
            <div className="border border-slate-800 rounded-lg overflow-hidden shadow-xs mt-4">
              <div className="bg-[#121418] border-b border-slate-800/80 px-4 py-2 text-[10px] font-bold font-mono text-orange-500 flex items-center gap-1.5 uppercase">
                <Terminal className="w-3.5 h-3.5 text-orange-500" />
                Agent Response Telemetry
              </div>
              <div className="p-4 space-y-4 bg-[#16191F]">
                {/* Audit Feedback */}
                <div className="space-y-1.5 text-xs">
                  <h5 className="font-bold text-white flex items-center gap-1.5 font-sans">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    Agent Assessment & Review Log
                  </h5>
                  <div className="text-emerald-400/90 bg-[#0F1115] p-3.5 rounded-lg border border-slate-800/60 leading-relaxed font-mono text-[11px] whitespace-pre-wrap select-all">
                    {jobResult.feedback}
                  </div>
                </div>

                {/* Refined content blocks */}
                {jobResult.refined && (
                  <div className="space-y-1.5 text-xs pt-3.5 border-t border-slate-800/80">
                    <h5 className="font-bold text-white flex items-center gap-1.5 font-sans">
                      <Sparkles className="w-4 h-4 text-orange-400 animate-pulse" />
                      Refined Content Output (Compliant Suggestion)
                    </h5>
                    <div className="text-slate-200 bg-[#0F1115] p-4 rounded-lg border border-slate-800 leading-relaxed max-h-60 overflow-y-auto font-sans prose prose-invert prose-xs prose-headings:text-white prose-p:text-slate-300 prose-strong:text-white prose-a:text-orange-400">
                      <ReactMarkdown>{jobResult.refined}</ReactMarkdown>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
