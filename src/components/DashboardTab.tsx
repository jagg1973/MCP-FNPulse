import React, { useState, useMemo } from "react";
import { ContentStats } from "../types";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell, Legend
} from "recharts";
import { 
  Globe, FileText, Newspaper, ShieldAlert, Award, AlertTriangle, 
  ChevronRight, RefreshCw, Layers, TrendingUp, HelpCircle
} from "lucide-react";

interface DashboardTabProps {
  stats: ContentStats;
  loading: boolean;
  onRefresh: () => void;
  isSimulated: boolean;
  onNavigateToRun: (prefillTopic?: string, prefillType?: string) => void;
}

const COLORS = ["#10b981", "#3b82f6", "#8b5cf6", "#f59e0b", "#ec4899", "#14b8a6", "#6366f1", "#ef4444"];

export const DashboardTab: React.FC<DashboardTabProps> = ({
  stats,
  loading,
  onRefresh,
  isSimulated,
  onNavigateToRun,
}) => {
  const [selectedLang, setSelectedLang] = useState<string>("all");

  const languages = useMemo(() => {
    return Object.keys(stats);
  }, [stats]);

  // Sum stats across all languages
  const aggregateStats = useMemo(() => {
    const agg: Record<string, number> = {};
    Object.values(stats).forEach((langStats) => {
      Object.entries(langStats).forEach(([type, count]) => {
        agg[type] = (agg[type] || 0) + count;
      });
    });
    return agg;
  }, [stats]);

  const activeStats = useMemo(() => {
    if (selectedLang === "all") {
      return aggregateStats;
    }
    return stats[selectedLang] || {};
  }, [stats, selectedLang, aggregateStats]);

  // Chart Data: Content type distribution
  const barChartData = useMemo(() => {
    return Object.entries(activeStats).map(([type, count]) => ({
      name: type.charAt(0).toUpperCase() + type.slice(1).replace("-", " "),
      count,
    }));
  }, [activeStats]);

  // Chart Data: Language distribution
  const pieChartData = useMemo(() => {
    return Object.entries(stats).map(([lang, langStats]) => {
      const total = Object.values(langStats).reduce((sum, val) => sum + val, 0);
      return {
        name: lang.toUpperCase(),
        value: total,
      };
    });
  }, [stats]);

  // Identified coverage gaps/recommendations
  const coverageRecommendations = useMemo(() => {
    const gaps = [];
    const typesToMonitor = ["article", "news", "help", "research"];
    const langsToMonitor = languages.length > 0 ? languages : ["en", "es", "de", "fr"];

    // Find languages with sparse sections
    langsToMonitor.forEach((l) => {
      const lStats = stats[l] || {};
      typesToMonitor.forEach((t) => {
        const count = lStats[t] || 0;
        if (count < 5) {
          gaps.push({
            lang: l,
            type: t,
            reason: `Sparse coverage (${count} items)`,
            urgency: count === 0 ? "HIGH" : "MEDIUM",
            suggestedTopic: getSuggestedTopic(t),
          });
        }
      });
    });

    return gaps.sort((a, b) => (a.urgency === "HIGH" ? -1 : 1)).slice(0, 4);
  }, [stats, languages]);

  function getSuggestedTopic(type: string): string {
    if (type === "article") return "NFP Trading Strategy & Position Sizing";
    if (type === "news") return "ECB Monetary Decision Forecast";
    if (type === "help") return "How to calculate Forex margin requirements";
    if (type === "research") return "An analysis of carry trades in negative interest regimes";
    return "Forex Risk Management";
  }

  const totalContentCount = useMemo(() => {
    return Object.values(aggregateStats).reduce((sum, val) => sum + val, 0);
  }, [aggregateStats]);

  return (
    <div className="space-y-6 text-slate-300">
      {/* Header Panel */}
      <div className="bg-[#16191F] rounded-xl border border-slate-800 p-6 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-display font-bold text-white tracking-tight">
            Editorial Health Dashboard
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time content indices, language maps, and AI answer-engine coverage metrics.
          </p>
        </div>
        <div className="flex items-center gap-3 w-full md:w-auto shrink-0">
          <select
            value={selectedLang}
            onChange={(e) => setSelectedLang(e.target.value)}
            className="rounded-lg border border-slate-800 bg-[#121418] px-3 py-2 text-xs font-mono font-semibold text-slate-300 focus:outline-none focus:border-orange-500 w-full md:w-auto"
          >
            <option value="all">ALL LANGUAGES</option>
            {languages.map((l) => (
              <option key={l} value={l}>
                {l.toUpperCase()} CATALOG
              </option>
            ))}
          </select>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center justify-center gap-1.5 rounded-lg border border-slate-800 hover:border-slate-700 bg-[#121418] px-3 py-2 text-xs font-semibold text-slate-300 hover:text-white active:bg-slate-900 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin text-orange-500" : "text-slate-400"}`} />
            Refresh
          </button>
        </div>
      </div>

      {isSimulated && (
        <div className="bg-amber-950/20 rounded-xl border border-amber-900/40 p-4 text-xs text-amber-300 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-amber-400">Interactive Sandbox Fallback Mode Active</p>
            <p className="text-slate-400 mt-0.5 leading-relaxed">
              The application is safely communicating with local memory reservoirs because no production MCP auth token was detected. Overriding the credentials in the header will connect this orchestrator to fnpulse.com's live cloud CMS.
            </p>
          </div>
        </div>
      )}

      {/* Bento Grid Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#16191F] p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors shadow-sm">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Total Content</span>
            <span className="p-1.5 bg-emerald-500/10 rounded-lg text-emerald-400 border border-emerald-500/20"><Layers className="w-4 h-4" /></span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-display font-bold text-white tracking-tight">{totalContentCount}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Live indexed items across {languages.length || 4} modules</p>
          </div>
        </div>

        <div className="bg-[#16191F] p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors shadow-sm">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Educational Guides</span>
            <span className="p-1.5 bg-blue-500/10 rounded-lg text-blue-400 border border-blue-500/20"><FileText className="w-4 h-4" /></span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-display font-bold text-white tracking-tight">
              {(aggregateStats["article"] || 0) + (aggregateStats["research"] || 0)}
            </h3>
            <p className="text-[10px] text-slate-500 mt-1">Pillar articles and research logs</p>
          </div>
        </div>

        <div className="bg-[#16191F] p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors shadow-sm">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Market News</span>
            <span className="p-1.5 bg-orange-500/10 rounded-lg text-orange-400 border border-orange-500/20"><Newspaper className="w-4 h-4" /></span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-display font-bold text-white tracking-tight">{aggregateStats["news"] || 0}</h3>
            <p className="text-[10px] text-slate-500 mt-1">High-frequency news updates</p>
          </div>
        </div>

        <div className="bg-[#16191F] p-5 rounded-xl border border-slate-800 hover:border-slate-700 transition-colors shadow-sm">
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Help How-Tos</span>
            <span className="p-1.5 bg-purple-500/10 rounded-lg text-purple-400 border border-purple-500/20"><HelpCircle className="w-4 h-4" /></span>
          </div>
          <div className="mt-4">
            <h3 className="text-3xl font-display font-bold text-white tracking-tight">{aggregateStats["help"] || 0}</h3>
            <p className="text-[10px] text-slate-500 mt-1">Task-oriented trading wikis</p>
          </div>
        </div>
      </div>

      {/* Chart Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bar Chart */}
        <div className="lg:col-span-2 bg-[#16191F] rounded-xl border border-slate-800 p-5 shadow-sm">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-4 font-mono">
            {selectedLang === "all" ? "AGGREGATE CATALOG COUNTS" : `${selectedLang.toUpperCase()} MODULE COVERAGE`}
          </h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
                <Tooltip 
                  contentStyle={{ background: "#121418", border: "1px solid #334155", borderRadius: "8px", color: "#fff" }}
                  labelStyle={{ fontWeight: "bold", fontSize: 11, color: "#fff" }}
                  itemStyle={{ fontSize: 11, color: "#ea580c" }}
                />
                <Bar dataKey="count" fill="#ea580c" radius={[4, 4, 0, 0]} maxBarSize={45}>
                  {barChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-[#16191F] rounded-xl border border-slate-800 p-5 shadow-sm flex flex-col">
          <h3 className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-4 font-mono">
            LANGUAGE ASSET DISTRIBUTION
          </h3>
          <div className="h-48 flex-1 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieChartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieChartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ background: "#121418", border: "1px solid #334155", borderRadius: "8px", color: "#fff" }}
                  itemStyle={{ fontSize: 11 }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-4">
            {pieChartData.map((item, index) => (
              <div key={item.name} className="flex items-center gap-1.5 text-xs">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                <span className="font-semibold text-slate-300 font-mono text-[10px] uppercase">{item.name}:</span>
                <span className="text-slate-400 font-mono text-[10px]">{item.value} items</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Dynamic Content Gap Recommendations & YMYL Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Identified Content Gaps */}
        <div className="bg-[#16191F] rounded-xl border border-slate-800 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-800">
            <h3 className="text-xs font-bold text-slate-300 flex items-center gap-2 uppercase tracking-wide font-mono">
              <TrendingUp className="w-4 h-4 text-orange-500" />
              Suggested AI-Citable Content Gaps
            </h3>
            <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono font-bold uppercase tracking-wider">Priority Map</span>
          </div>

          <div className="space-y-3">
            {coverageRecommendations.length > 0 ? (
              coverageRecommendations.map((rec, i) => (
                <div 
                  key={i} 
                  className="p-3 bg-[#121418] rounded-lg border border-slate-800/60 hover:border-slate-700 hover:bg-[#121418]/80 transition-all flex justify-between items-center group cursor-pointer"
                  onClick={() => onNavigateToRun(rec.suggestedTopic, rec.type)}
                >
                  <div className="min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className="px-1.5 py-0.5 bg-slate-800 border border-slate-700 text-slate-300 rounded text-[9px] font-mono font-bold">
                        {rec.lang.toUpperCase()}
                      </span>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">
                        {rec.type} Gap
                      </span>
                      {rec.urgency === "HIGH" && (
                        <span className="px-1.5 py-0.2 bg-red-950/40 border border-red-900/30 text-red-400 rounded text-[9px] font-bold uppercase tracking-wider animate-pulse">
                          CRITICAL
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-200 mt-1.5 group-hover:text-orange-400 transition-colors truncate">
                      {rec.suggestedTopic}
                    </p>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-mono">{rec.reason}</p>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-orange-500 group-hover:translate-x-0.5 transition-all shrink-0" />
                </div>
              ))
            ) : (
              <div className="p-4 text-center text-xs text-slate-500 font-mono">
                All basic sections of languages EN, ES, DE, FR show complete core coverage. News velocity suggested.
              </div>
            )}
          </div>
        </div>

        {/* YMYL Rules and Disclaimer Panel */}
        <div className="bg-[#121418] border border-slate-800 rounded-xl p-5 text-slate-300 shadow-sm relative overflow-hidden">
          <div className="absolute right-0 bottom-0 opacity-5 translate-x-4 translate-y-4 pointer-events-none">
            <ShieldAlert className="w-40 h-40 text-white" />
          </div>
          <div className="flex items-center gap-2 mb-4 pb-2 border-b border-slate-800">
            <Award className="w-4.5 h-4.5 text-orange-500" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wide font-mono">YMYL Quality Benchmarks</h3>
          </div>
          
          <ul className="space-y-3 text-xs text-slate-400 relative z-10 font-sans">
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
              <div>
                <strong className="text-slate-200">Absolute Fact Precision:</strong> No simulated payouts or fabricated fees. Empty figures must trigger Draft states.
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
              <div>
                <strong className="text-slate-200">No Personalized Financial Advice:</strong> Frame all calculations as theoretical models or general training exercises.
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
              <div>
                <strong className="text-slate-200">As-Of Timelines:</strong> State historical data and volatile claims strictly accompanied by explicit as-of dates.
              </div>
            </li>
            <li className="flex items-start gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-orange-500 mt-1.5 shrink-0" />
              <div>
                <strong className="text-slate-200">The standard fnpulse Disclaimer:</strong> Leverage-heavy material must append our formal risk disclaimer block.
              </div>
            </li>
          </ul>

          <div className="mt-5 p-3 bg-[#16191F] rounded-lg border border-slate-800/60 text-[10px] text-slate-500 font-mono leading-relaxed">
            <span className="font-semibold text-slate-400">Disclaimer Block:</span> Trading foreign exchange, CFDs, and other leveraged products carries a high level of risk and may not be suitable for all investors...
          </div>
        </div>
      </div>
    </div>
  );
};
