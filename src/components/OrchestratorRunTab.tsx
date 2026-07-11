import React, { useState, useEffect, useRef } from "react";
import { OrchestrationRun } from "../types";
import { 
  Play, Loader2, CheckCircle2, AlertCircle, FileText, Globe, 
  Terminal, ShieldCheck, ChevronRight, Sparkles, ExternalLink, RefreshCw
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { MetadataWorkspace } from "./MetadataWorkspace";

interface OrchestratorRunTabProps {
  onRunComplete: () => void;
  prefilledTopic?: string;
  prefilledType?: string;
  mcpSessionId?: string;
  mcpTokenOverride?: string;
}

interface RUN_STEPS_TYPE {
  id: string;
  label: string;
  desc: string;
}

const RUN_STEPS = [
  { id: "survey", label: "CMS Health Survey", desc: "Analyzing coverage gaps per language module" },
  { id: "plan", label: "Agent 3: Topic Architecture", desc: "Determining optimized title, SEO slug, and keywords" },
  { id: "draft", label: "Article Writing Desk", desc: "Drafting deep markdown body with question-shaped headers" },
  { id: "linking", label: "Agent 1: Semantic Linking", desc: "Retrieving sibling articles and injecting descriptive links" },
  { id: "seo", label: "Agent 5: SEO Metatag Audit", desc: "Validating meta thresholds and header hierarchy" },
  { id: "ymyl", label: "Agent 11: YMYL Compliance", desc: "Scrubbing advice, verifying facts, and appending disclaimers" },
  { id: "publish", label: "Agent 12: Schema & CMS Publish", desc: "Uploading structure and saving draft to the CMS" },
  { id: "verify", label: "Live Validation Check", desc: "Revalidating cache paths and testing HTTP 200 responses" }
];

export const OrchestratorRunTab: React.FC<OrchestratorRunTabProps> = ({
  onRunComplete,
  prefilledTopic = "",
  prefilledType = "article",
  mcpSessionId = "",
  mcpTokenOverride = "",
}) => {
  const [topic, setTopic] = useState(prefilledTopic);
  const [lang, setLang] = useState("en");
  const [type, setType] = useState(prefilledType);
  const [running, setRunning] = useState(false);
  const [currentStepIndex, setCurrentStepIndex] = useState(-1);
  const [logs, setLogs] = useState<string[]>([]);
  const [runResult, setRunResult] = useState<OrchestrationRun | null>(null);
  const [errorMsg, setErrorMsg] = useState("");
  const [forceSimulation, setForceSimulation] = useState(false);
  const [generateImageImmediately, setGenerateImageImmediately] = useState(false);
  const [publishFormat, setPublishFormat] = useState("html"); // Default to HTML (Option C) for perfect rich text rendering
  const [previewTab, setPreviewTab] = useState<"visual" | "markdown">("visual");

  const consoleEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefilledTopic) setTopic(prefilledTopic);
    if (prefilledType) setType(prefilledType);
  }, [prefilledTopic, prefilledType]);

  useEffect(() => {
    if (consoleEndRef.current) {
      consoleEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  const handleStartRun = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) return;

    setRunning(true);
    setErrorMsg("");
    setRunResult(null);
    setLogs([]);
    setCurrentStepIndex(0);

    const stepIntervals = [1200, 2000, 2800, 1800, 1600, 1800, 1500, 1000];
    let stepIdx = 0;

    // Simulated stepper progression while backend runs
    const stepperTimer = setInterval(() => {
      if (stepIdx < RUN_STEPS.length - 1) {
        stepIdx++;
        setCurrentStepIndex(stepIdx);
      } else {
        clearInterval(stepperTimer);
      }
    }, 2000);

    try {
      const response = await fetch("/api/orchestrator/run", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Mcp-Session-Id": mcpSessionId,
          ...(mcpTokenOverride ? { "Authorization": `Bearer ${mcpTokenOverride}` } : {})
        },
        body: JSON.stringify({ topic, lang, type, forceSimulation, generateImageImmediately, publishFormat }),
      });

      const data = await response.json();
      clearInterval(stepperTimer);

      if (data.success) {
        setCurrentStepIndex(RUN_STEPS.length); // All steps completed
        setLogs(data.logs || []);
        setRunResult(data);
        onRunComplete(); // Trigger catalog updates
      } else {
        throw new Error(data.error || "Failed to complete orchestration run.");
      }
    } catch (err: any) {
      clearInterval(stepperTimer);
      setErrorMsg(err.message || "An error occurred during execution.");
      setRunning(false);
    } finally {
      setRunning(false);
    }
  };

  const handleMetadataUpdate = (newContent: string, newFeaturedImageUrl: string) => {
    if (runResult && runResult.article) {
      setRunResult({
        ...runResult,
        article: {
          ...runResult.article,
          content: newContent,
          featuredImageUrl: newFeaturedImageUrl
        }
      });
    }
  };

  return (
    <div className="space-y-6 text-slate-300">
      {/* Run Setup Panel */}
      <div className="bg-[#16191F] rounded-xl border border-slate-800 p-6 shadow-md">
        <h2 className="text-xl font-display font-bold text-white flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-orange-500" />
          Autonomous Orchestrator Workspace
        </h2>
        <p className="text-xs text-slate-400 mt-1">
          Specify a financial topic, leverage terms, or prop firm review focus to trigger fnpulse's Editorial Board sub-agents.
        </p>

        <form onSubmit={handleStartRun} className="mt-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Topic Input */}
            <div className="md:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                Target Topic / Key Phrase
              </label>
              <input
                type="text"
                placeholder="e.g. NFP release trading guides, FTMO profit split review, etc."
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={running}
                required
                className="w-full rounded-lg border border-slate-800 bg-[#121418] px-4 py-2.5 text-xs text-slate-100 placeholder-slate-600 focus:border-orange-500 focus:ring-1 focus:ring-orange-500 disabled:opacity-50"
              />
            </div>

            {/* Language Selection */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                Target Language
              </label>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                disabled={running}
                className="w-full rounded-lg border border-slate-800 bg-[#121418] px-4 py-2.5 text-xs text-slate-300 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 disabled:opacity-50"
              >
                <option value="en">English (EN)</option>
                <option value="es">Español (ES)</option>
                <option value="de">Deutsch (DE)</option>
                <option value="fr">Français (FR)</option>
                <option value="it">Italiano (IT)</option>
                <option value="pt">Português (PT)</option>
                <option value="id">Bahasa Indonesia (ID)</option>
                <option value="zh">中文 (ZH)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start">
            {/* Content Type */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono">
                Content Format Type
              </label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                disabled={running}
                className="w-full rounded-lg border border-slate-800 bg-[#121418] px-4 py-2.5 text-xs text-slate-300 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 disabled:opacity-50"
              >
                <option value="article">Article (Evergreen blog)</option>
                <option value="news">News Item (Breaking news)</option>
                <option value="help">Help Guide (How-to wiki)</option>
                <option value="press-release">Press Release</option>
                <option value="research">Academic Research</option>
              </select>
            </div>

            {/* Publishing Format Mode (Option C) */}
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono flex items-center gap-1">
                CMS Formatting Mode
                <span className="text-[8px] bg-orange-950 text-orange-400 border border-orange-900/50 px-1 rounded font-bold">New</span>
              </label>
              <select
                value={publishFormat}
                onChange={(e) => setPublishFormat(e.target.value)}
                disabled={running}
                className="w-full rounded-lg border border-slate-800 bg-[#121418] px-4 py-2.5 text-xs text-slate-300 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500 disabled:opacity-50"
              >
                <option value="markdown">Markdown Format (Standard)</option>
                <option value="html">HTML Format (Option C - Recommended)</option>
              </select>
              <p className="text-[10px] text-slate-500 mt-1.5 leading-relaxed">
                Option C automatically compiles content to clean rich HTML before uploading, resolving rich-text-editor whitespace/formatting issues.
              </p>
            </div>

            {/* Options Checkboxes */}
            <div className="flex flex-col gap-2 justify-center border border-slate-800 rounded-lg p-3 bg-[#121418] h-[84px]">
              <label className="flex items-center gap-2 cursor-pointer text-[11px] font-medium text-slate-400">
                <input
                  type="checkbox"
                  checked={forceSimulation}
                  onChange={(e) => setForceSimulation(e.target.checked)}
                  disabled={running}
                  className="rounded border-slate-800 text-orange-600 focus:ring-orange-500 accent-orange-600 w-3.5 h-3.5"
                />
                Force Simulation (Sandbox mode)
              </label>
              <label className="flex items-center gap-2 cursor-pointer text-[11px] font-medium text-slate-400">
                <input
                  type="checkbox"
                  checked={generateImageImmediately}
                  onChange={(e) => setGenerateImageImmediately(e.target.checked)}
                  disabled={running}
                  className="rounded border-slate-800 text-orange-600 focus:ring-orange-500 accent-orange-600 w-3.5 h-3.5"
                />
                Generate Featured Image immediately
              </label>
            </div>
          </div>

          {/* Action Trigger Row */}
          <div className="pt-2">
            <button
              type="submit"
              disabled={running || !topic.trim()}
              className="w-full h-11 bg-orange-600 hover:bg-orange-500 text-white rounded-lg text-xs font-bold font-mono uppercase tracking-wider flex items-center justify-center gap-2 shadow-md shadow-orange-950/40 disabled:opacity-50 transition-colors cursor-pointer"
            >
              {running ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-white" />
                  Orchestrating Editorial Pipeline (Mode: {publishFormat.toUpperCase()})...
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  Trigger Editorial Run ({publishFormat === "html" ? "Option C HTML Mode" : "Markdown Mode"})
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      {/* Progress Timelines and Real-time Console */}
      {(running || logs.length > 0 || errorMsg) && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Agent Pipeline Stepper */}
          <div className="bg-[#16191F] rounded-xl border border-slate-800 p-5 shadow-sm space-y-4">
            <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider font-mono">
              Autonomous Agent Pipeline
            </h3>
            
            <div className="space-y-4">
              {RUN_STEPS.map((step, idx) => {
                const isCompleted = currentStepIndex > idx;
                const isActive = currentStepIndex === idx && running;
                const isPending = currentStepIndex < idx;

                return (
                  <div key={step.id} className="flex items-start gap-3 text-xs leading-relaxed">
                    <div className="mt-0.5">
                      {isCompleted ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : isActive ? (
                        <Loader2 className="w-4 h-4 text-orange-500 shrink-0 animate-spin" />
                      ) : (
                        <div className="w-4 h-4 rounded-full border-2 border-slate-800 bg-[#121418] shrink-0 flex items-center justify-center text-[9px] font-mono font-bold text-slate-500">
                          {idx + 1}
                        </div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`font-semibold ${
                        isActive ? "text-orange-400 font-bold" : isCompleted ? "text-slate-200" : "text-slate-500"
                      }`}>
                        {step.label}
                      </p>
                      <p className={`text-[10px] truncate ${isActive || isCompleted ? "text-slate-400" : "text-slate-600"}`}>
                        {step.desc}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Trace Logging Console */}
          <div className="lg:col-span-2 bg-[#0F1115] rounded-xl p-5 border border-slate-800 flex flex-col h-80 lg:h-auto min-h-[320px]">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
              <span className="text-xs font-mono text-orange-500 flex items-center gap-1.5 font-semibold">
                <Terminal className="w-4 h-4 text-orange-500" />
                Orchestrator Trace Logs
              </span>
              <span className="text-[10px] text-slate-500 font-mono font-bold uppercase tracking-wider">STDOUT (JSON-RPC)</span>
            </div>

            <div className="flex-1 overflow-y-auto space-y-1.5 font-mono text-xs text-emerald-400/90 leading-relaxed pr-2">
              {logs.length === 0 && !errorMsg ? (
                <div className="text-slate-600 italic py-8 text-center">
                  Waiting for connection setup...
                </div>
              ) : (
                logs.map((log, index) => (
                  <div key={index} className="whitespace-pre-wrap hover:bg-slate-900/40 px-1 py-0.5 rounded font-mono">
                    {log}
                  </div>
                ))
              )}
              {errorMsg && (
                <div className="text-red-400 font-bold bg-red-950/20 border border-red-900/30 p-3 rounded-lg flex items-start gap-2 mt-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-red-300">Workflow Interrupted</p>
                    <p className="text-xs text-red-400 mt-1 font-normal">{errorMsg}</p>
                  </div>
                </div>
              )}
              <div ref={consoleEndRef} />
            </div>
          </div>
        </div>
      )}

      {/* Finished Output Preview Drawer */}
      {runResult && runResult.article && (
        <div className="bg-[#16191F] rounded-xl border border-slate-800 shadow-md overflow-hidden mt-6">
          {/* Header */}
          <div className="bg-[#121418] text-slate-300 px-6 py-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80">
            <div className="flex items-center gap-2.5">
              <span className="p-1.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg">
                <ShieldCheck className="w-5 h-5" />
              </span>
              <div>
                <span className="text-[9px] bg-slate-800 border border-slate-700 text-slate-300 uppercase px-2 py-0.5 rounded font-mono font-bold">
                  DRAFT SAVED (YMYL SIGNED)
                </span>
                <h3 className="text-base font-display font-bold mt-1 text-white">
                  {runResult.article.title}
                </h3>
              </div>
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
              {/* Tab Selector */}
              <div className="bg-[#0F1115] p-1 rounded-lg flex text-xs border border-slate-800">
                <button
                  onClick={() => setPreviewTab("visual")}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer text-[11px] ${
                    previewTab === "visual" ? "bg-orange-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Visual Preview
                </button>
                <button
                  onClick={() => setPreviewTab("markdown")}
                  className={`px-3 py-1 rounded-md font-semibold transition-colors cursor-pointer text-[11px] ${
                    previewTab === "markdown" ? "bg-orange-600 text-white shadow-sm" : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  Raw Markdown
                </button>
              </div>

              {runResult.article.url && (
                <a
                  href={`#`}
                  onClick={(e) => e.preventDefault()}
                  className="bg-[#0F1115] hover:bg-slate-900 text-slate-300 hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 border border-slate-800 transition-colors shrink-0 font-mono"
                >
                  Live CMS Path <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          </div>

          <div className="p-6 border-b border-slate-800 bg-[#0F1115]">
            <MetadataWorkspace
              id={runResult.article.id}
              type={runResult.article.type || "article"}
              lang={runResult.article.lang || "en"}
              topic={topic}
              initialContent={runResult.article.content || ""}
              onUpdateSuccess={handleMetadataUpdate}
              mcpSessionId={mcpSessionId}
              mcpTokenOverride={mcpTokenOverride}
            />
          </div>

          {/* Side-by-side Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-4 border-t border-slate-800/80">
            {/* Metadata sidebar */}
            <div className="bg-[#121418] p-6 border-r border-slate-800 space-y-4 text-xs text-slate-400">
              <h4 className="font-bold text-slate-500 uppercase tracking-wider text-[10px] font-mono">
                Draft Metadata
              </h4>
              <div>
                <span className="font-semibold text-slate-400 block mb-1">Relative URL Slug</span>
                <span className="font-mono bg-[#0F1115] p-2 border border-slate-800 rounded block mt-1 break-all select-all text-orange-400">
                  /{runResult.article.lang}/{runResult.article.type === "article" ? "blog" : runResult.article.type}s/{runResult.article.slug}
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-400 block mb-1">Category Focus</span>
                <span className="font-semibold text-slate-200 block mt-1 font-sans">
                  {runResult.article.category || "General / Education"}
                </span>
              </div>
              <div>
                <span className="font-semibold text-slate-400 block mb-1">Meta Description</span>
                <p className="text-slate-300 mt-1 leading-relaxed bg-[#0F1115] border border-slate-800 p-2.5 rounded font-sans">
                  {runResult.article.description}
                </p>
              </div>
              <div className="p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20 text-slate-300 font-sans">
                <span className="font-bold text-emerald-400 block mb-1">YMYL Signoff</span>
                Standard fnpulse disclaimer block successfully appended to ensure retail trader compliance.
              </div>
            </div>

            {/* Document body preview */}
            <div className="lg:col-span-3 p-6 md:p-8 max-h-[500px] overflow-y-auto bg-[#16191F]">
              {previewTab === "markdown" ? (
                <pre className="font-mono text-xs text-slate-300 whitespace-pre-wrap select-all leading-relaxed bg-[#121418] p-4 border border-slate-800 rounded-lg">
                  {runResult.article.content}
                </pre>
              ) : (
                <div className="prose prose-invert max-w-none prose-xs font-sans prose-headings:font-display prose-headings:text-white prose-p:text-slate-300 prose-strong:text-white prose-headings:border-b prose-headings:border-slate-800 prose-headings:pb-1.5 prose-a:text-orange-400">
                  <ReactMarkdown>
                    {runResult.article.content?.startsWith("---")
                      ? (() => {
                          const secondDashIdx = runResult.article.content.indexOf("---", 3);
                          return secondDashIdx !== -1
                            ? runResult.article.content.substring(secondDashIdx + 3).trim()
                            : runResult.article.content;
                        })()
                      : runResult.article.content}
                  </ReactMarkdown>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
