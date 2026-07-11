import React, { useState, useEffect } from "react";
import { StatusBanner } from "./components/StatusBanner";
import { DashboardTab } from "./components/DashboardTab";
import { OrchestratorRunTab } from "./components/OrchestratorRunTab";
import { CMSExplorerTab } from "./components/CMSExplorerTab";
import { AgentWorkshopTab } from "./components/AgentWorkshopTab";
import { ContentItem, ContentStats } from "./types";
import { 
  Globe, LayoutDashboard, Sparkles, FolderHeart, ShieldCheck, 
  Settings, Award, Link, ShieldAlert, Cpu
} from "lucide-react";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "run" | "explorer" | "workshop" | "settings">("dashboard");
  
  // Configuration statuses
  const [geminiConfigured, setGeminiConfigured] = useState(false);
  const [mcpConfigured, setMcpConfigured] = useState(false);
  const [mcpTokenOverride, setMcpTokenOverride] = useState("");
  const [isSimulated, setIsSimulated] = useState(true);

  // Persistent MCP session ID
  const [mcpSessionId] = useState(() => {
    let sid = localStorage.getItem("mcp-session-id");
    if (!sid) {
      sid = `session-${Math.random().toString(36).substring(2, 15)}`;
      localStorage.setItem("mcp-session-id", sid);
    }
    return sid;
  });

  // Content Data States
  const [stats, setStats] = useState<ContentStats>({});
  const [contents, setContents] = useState<ContentItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Prefilled fields for the Orchestrator Run workspace
  const [runPrefillTopic, setRunPrefillTopic] = useState("");
  const [runPrefillType, setRunPrefillType] = useState("article");

  // Load and sync CMS catalog data from Backend proxy
  const fetchCMSData = async () => {
    setLoading(true);
    try {
      // 1. Sync config
      const configRes = await fetch("/api/config", {
        headers: mcpTokenOverride ? { "Authorization": `Bearer ${mcpTokenOverride}` } : {}
      });
      const configData = await configRes.json();
      setGeminiConfigured(configData.geminiConfigured);
      setMcpConfigured(configData.mcpConfigured);

      // 2. Load Stats
      const statsRes = await fetch("/api/mcp", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Mcp-Session-Id": mcpSessionId,
          ...(mcpTokenOverride ? { "Authorization": `Bearer ${mcpTokenOverride}` } : {})
        },
        body: JSON.stringify({ tool: "get_content_stats", arguments: {} })
      });
      const statsData = await statsRes.json();
      if (statsData.success) {
        setStats(statsData.result);
        setIsSimulated(statsData.mode === "simulated");
      }

      // 3. Load Catalog Contents list
      const listRes = await fetch("/api/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Mcp-Session-Id": mcpSessionId,
          ...(mcpTokenOverride ? { "Authorization": `Bearer ${mcpTokenOverride}` } : {})
        },
        body: JSON.stringify({ tool: "list_content", arguments: { limit: 100 } })
      });
      const listData = await listRes.json();
      if (listData.success) {
        setContents(listData.result);
      }
    } catch (err) {
      console.error("Critical error syncing CMS fnpulse metadata:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCMSData();
  }, [mcpTokenOverride]);

  // Handle direct CMS item updates (Promoting draft to published, etc.)
  const handleUpdateStatus = async (id: string, type: string, status: "draft" | "published" | "approved" | "archived") => {
    try {
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Mcp-Session-Id": mcpSessionId,
          ...(mcpTokenOverride ? { "Authorization": `Bearer ${mcpTokenOverride}` } : {})
        },
        body: JSON.stringify({
          tool: "set_content_status",
          arguments: { id, type, status }
        })
      });
      const data = await res.json();
      if (data.success) {
        // Sync catalog after status change
        await fetchCMSData();
      } else {
        throw new Error(data.error || "Failed to update content status.");
      }
    } catch (err) {
      alert(`Status promotion error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  // Handle direct CMS text editing patch
  const handleUpdateContent = async (id: string, type: string, patch: Partial<ContentItem>) => {
    try {
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Mcp-Session-Id": mcpSessionId,
          ...(mcpTokenOverride ? { "Authorization": `Bearer ${mcpTokenOverride}` } : {})
        },
        body: JSON.stringify({
          tool: "update_content",
          arguments: { id, type, patch }
        })
      });
      const data = await res.json();
      if (data.success) {
        await fetchCMSData();
      } else {
        throw new Error(data.error || "Failed to update content.");
      }
    } catch (err) {
      alert(`Content edit save error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  // Handle deletion of local elements
  const handleDeleteContent = async (id: string, type: string) => {
    try {
      const res = await fetch("/api/mcp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Mcp-Session-Id": mcpSessionId,
          ...(mcpTokenOverride ? { "Authorization": `Bearer ${mcpTokenOverride}` } : {})
        },
        body: JSON.stringify({
          tool: "delete_content",
          arguments: { id, type }
        })
      });
      const data = await res.json();
      if (data.success) {
        await fetchCMSData();
      } else {
        throw new Error(data.error || "Failed to delete item.");
      }
    } catch (err) {
      alert(`Content deletion error: ${err instanceof Error ? err.message : String(err)}`);
    }
  };

  // Automatically prefill and navigate from Dashboard recommendations
  const handleNavigateToRun = (prefillTopic?: string, prefillType?: string) => {
    if (prefillTopic) setRunPrefillTopic(prefillTopic);
    if (prefillType) setRunPrefillType(prefillType);
    setActiveTab("run");
  };

  const handleRunComplete = () => {
    // Sync catalog state
    fetchCMSData();
  };

  return (
    <div className="min-h-screen bg-[#0F1115] text-slate-300 flex flex-col font-sans select-none antialiased">
      {/* Top Banner Status Bar */}
      <StatusBanner
        geminiConfigured={geminiConfigured}
        mcpConfigured={mcpConfigured}
        mcpTokenOverride={mcpTokenOverride}
        setMcpTokenOverride={setMcpTokenOverride}
        onRefreshConfig={fetchCMSData}
      />

      {/* Main Container Layout */}
      <div className="flex-1 max-w-7xl w-full mx-auto p-4 md:p-6 grid grid-cols-1 lg:grid-cols-5 gap-6">
        
        {/* Navigation Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <nav className="bg-[#121418] rounded-xl border border-slate-800 p-3 shadow-md space-y-1">
            <button
              onClick={() => setActiveTab("dashboard")}
              className={`w-full text-left rounded-lg px-3 py-2.5 text-xs font-semibold flex items-center gap-2.5 transition-all ${
                activeTab === "dashboard"
                  ? "bg-orange-600 text-white shadow-sm shadow-orange-950"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <LayoutDashboard className="w-4 h-4" />
              Overview Dashboard
            </button>

            <button
              onClick={() => {
                setRunPrefillTopic("");
                setRunPrefillType("article");
                setActiveTab("run");
              }}
              className={`w-full text-left rounded-lg px-3 py-2.5 text-xs font-semibold flex items-center gap-2.5 transition-all ${
                activeTab === "run"
                  ? "bg-orange-600 text-white shadow-sm shadow-orange-950"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <Sparkles className="w-4 h-4" />
              Orchestrator Run
            </button>

            <button
              onClick={() => setActiveTab("explorer")}
              className={`w-full text-left rounded-lg px-3 py-2.5 text-xs font-semibold flex items-center gap-2.5 transition-all ${
                activeTab === "explorer"
                  ? "bg-orange-600 text-white shadow-sm shadow-orange-950"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <FolderHeart className="w-4 h-4" />
              CMS Catalog Explorer
            </button>

            <button
              onClick={() => setActiveTab("workshop")}
              className={`w-full text-left rounded-lg px-3 py-2.5 text-xs font-semibold flex items-center gap-2.5 transition-all ${
                activeTab === "workshop"
                  ? "bg-orange-600 text-white shadow-sm shadow-orange-950"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <Cpu className="w-4 h-4" />
              Agent Workshop
            </button>

            <button
              onClick={() => setActiveTab("settings")}
              className={`w-full text-left rounded-lg px-3 py-2.5 text-xs font-semibold flex items-center gap-2.5 transition-all ${
                activeTab === "settings"
                  ? "bg-orange-600 text-white shadow-sm shadow-orange-950"
                  : "text-slate-400 hover:bg-slate-800/50 hover:text-white"
              }`}
            >
              <Settings className="w-4 h-4" />
              Manual & SDK Settings
            </button>
          </nav>

          {/* Quick-Stats widget */}
          <div className="bg-[#16191F] text-slate-300 rounded-xl p-4 border border-slate-800 text-[11px] font-mono leading-relaxed space-y-2 hidden lg:block">
            <div className="text-slate-400 font-bold border-b border-slate-800 pb-1.5 mb-1.5 uppercase tracking-wider text-[10px]">
              Orchestrator Health
            </div>
            <div className="flex justify-between">
              <span>Sync status:</span>
              <span className="text-emerald-400 font-bold">ACTIVE</span>
            </div>
            <div className="flex justify-between">
              <span>Local buffer size:</span>
              <span>{contents.length} blocks</span>
            </div>
            <div className="flex justify-between">
              <span>EEAT Check level:</span>
              <span className="text-emerald-400 font-bold">YMYL-V2</span>
            </div>
          </div>
        </div>

        {/* Tab Workspace Panels */}
        <div className="lg:col-span-4 min-w-0">
          {activeTab === "dashboard" && (
            <DashboardTab
              stats={stats}
              loading={loading}
              onRefresh={fetchCMSData}
              isSimulated={isSimulated}
              onNavigateToRun={handleNavigateToRun}
            />
          )}

          {activeTab === "run" && (
            <OrchestratorRunTab
              onRunComplete={handleRunComplete}
              prefilledTopic={runPrefillTopic}
              prefilledType={runPrefillType}
              mcpSessionId={mcpSessionId}
              mcpTokenOverride={mcpTokenOverride}
            />
          )}

          {activeTab === "explorer" && (
            <CMSExplorerTab
              contents={contents}
              loading={loading}
              onRefresh={fetchCMSData}
              onUpdateStatus={handleUpdateStatus}
              onUpdateContent={handleUpdateContent}
              onDeleteContent={handleDeleteContent}
            />
          )}

          {activeTab === "workshop" && (
            <AgentWorkshopTab contents={contents} />
          )}

          {activeTab === "settings" && (
            <div className="bg-[#16191F] rounded-xl border border-slate-800 p-6 shadow-md space-y-6 text-xs text-slate-400 leading-relaxed font-sans">
              <div>
                <h2 className="text-lg font-display font-semibold text-white flex items-center gap-1.5 mb-2">
                  <Award className="w-5 h-5 text-orange-500" />
                  fnpulse.com SDK & Credentials Manual
                </h2>
                <p>
                  Welcome to fnpulse.com's Central Autonomous CMS Orchestrator. Below is the technical playbook describing how credentials, security rules, and full-stack API proxy routes operate in production.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                {/* Environment configurations */}
                <div className="space-y-3 bg-[#121418] p-4 rounded-lg border border-slate-800">
                  <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                    <Link className="w-4 h-4 text-orange-500" />
                    Environment Secret Variables
                  </h3>
                  <p>
                    All sensitive API credentials remain on the secure node server context. Never expose secret variables in client-side bundles. Configure the following variables in the Secrets panel:
                  </p>
                  
                  <div className="font-mono text-[10px] bg-[#0F1115] border border-slate-800 rounded p-3 space-y-1.5 text-slate-300">
                    <div>
                      <span className="font-bold text-orange-500">GEMINI_API_KEY:</span> Used by server-side `@google/genai` to trigger autonomous sub-agents.
                    </div>
                    <div className="border-t border-slate-800 pt-1.5">
                      <span className="font-bold text-orange-500">MCP_AUTH_TOKEN:</span> Bearer header token authorizing direct write mutations to the workers MCP server endpoint.
                    </div>
                  </div>
                </div>

                {/* YMYL Compliance Policies */}
                <div className="space-y-3 bg-[#121418] p-4 rounded-lg border border-slate-800">
                  <h3 className="text-xs font-semibold text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
                    <ShieldAlert className="w-4 h-4 text-orange-500" />
                    Strict EEAT Validation Checklists
                  </h3>
                  <p>
                    fnpulse.com is designated as a YMYL (Your Money or Your Life) portal. Every automated run executes our multi-stage compliance pipelines:
                  </p>
                  
                  <ul className="space-y-2 list-disc pl-4 text-slate-400">
                    <li>
                      <strong className="text-slate-200">Agent 5:</strong> Re-audit title counts and logical heading sequences to maximize mobile SEO visibility.
                    </li>
                    <li>
                      <strong className="text-slate-200">Agent 11:</strong> Perform a strict syntax scrub on advice-like formulations to comply with retail trading guidelines.
                    </li>
                    <li>
                      <strong className="text-slate-200">Agent 12:</strong> Format first paragraphs specifically to trigger featured snippet placement.
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
