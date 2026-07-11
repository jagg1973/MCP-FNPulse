import React, { useState, useMemo } from "react";
import { ContentItem } from "../types";
import { 
  Search, Globe, FileText, Newspaper, HelpCircle, ArrowRight,
  Edit, Trash2, Check, ArrowUpRight, X, ExternalLink, Settings,
  Loader2, AlertTriangle, CheckCircle, ShieldCheck
} from "lucide-react";
import ReactMarkdown from "react-markdown";
import { MetadataWorkspace } from "./MetadataWorkspace";

interface CMSExplorerTabProps {
  contents: ContentItem[];
  loading: boolean;
  onRefresh: () => void;
  onUpdateStatus: (id: string, type: string, status: "draft" | "published" | "approved" | "archived") => Promise<void>;
  onUpdateContent: (id: string, type: string, patch: Partial<ContentItem>) => Promise<void>;
  onDeleteContent: (id: string, type: string) => Promise<void>;
}

export const CMSExplorerTab: React.FC<CMSExplorerTabProps> = ({
  contents,
  loading,
  onRefresh,
  onUpdateStatus,
  onUpdateContent,
  onDeleteContent,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterLang, setFilterLang] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");

  const [inspectItem, setInspectItem] = useState<ContentItem | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editBody, setEditBody] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  // Filters calculation
  const filteredContents = useMemo(() => {
    return contents.filter((item) => {
      const matchSearch = 
        item.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        item.slug.toLowerCase().includes(searchTerm.toLowerCase());
      const matchLang = filterLang === "all" || item.lang === filterLang;
      const matchType = filterType === "all" || item.type === filterType;
      const matchStatus = filterStatus === "all" || item.status === filterStatus;

      return matchSearch && matchLang && matchType && matchStatus;
    });
  }, [contents, searchTerm, filterLang, filterType, filterStatus]);

  // Handle opening details drawer
  const handleInspect = (item: ContentItem) => {
    setInspectItem(item);
    setIsEditing(false);
    setEditTitle(item.title);
    setEditDesc(item.description || "");
    setEditBody(item.content);
  };

  // Handle state promoter
  const handlePromote = async (item: ContentItem, newStatus: "published" | "approved") => {
    setActionLoading(true);
    try {
      await onUpdateStatus(item.id, item.type, newStatus);
      // Update local inspect item
      if (inspectItem && inspectItem.id === item.id) {
        setInspectItem({ ...inspectItem, status: newStatus });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle direct patch save
  const handleSaveEdit = async () => {
    if (!inspectItem) return;
    setActionLoading(true);
    try {
      const patch = {
        title: editTitle,
        description: editDesc,
        content: editBody,
      };
      await onUpdateContent(inspectItem.id, inspectItem.type, patch);
      setInspectItem({ ...inspectItem, ...patch });
      setIsEditing(false);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Handle deletion of locally created item
  const handleDelete = async (item: ContentItem) => {
    if (!confirm(`Are you sure you want to delete "${item.title}"?`)) return;
    setActionLoading(true);
    try {
      await onDeleteContent(item.id, item.type);
      setInspectItem(null);
    } catch (err) {
      console.error(err);
    } finally {
      setActionLoading(false);
    }
  };

  // Word count helper
  const wordCount = (text: string) => {
    return text ? text.split(/\s+/).filter(Boolean).length : 0;
  };

  // Live SEO Quality Audit checks
  const runLocalAudit = (item: ContentItem) => {
    const hasSingleH1 = !item.content.includes("\n# ") && item.content.startsWith("# ");
    const hasDisclaimer = item.content.includes("Trading foreign exchange") || item.content.includes("risk and may not be suitable");
    const count = wordCount(item.content);
    const hasPillarWordCount = item.type === "research" ? count >= 1200 : count >= 500;
    const hasKeyTakeaways = item.content.includes("Key Takeaways") || item.content.includes("Takeaway");
    const hasFAQ = item.content.includes("FAQ") || item.content.includes("Frequently Asked");

    return {
      hasSingleH1,
      hasDisclaimer,
      count,
      hasPillarWordCount,
      hasKeyTakeaways,
      hasFAQ
    };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved": return "bg-emerald-950/30 text-emerald-400 border-emerald-900/40";
      case "published": return "bg-blue-950/30 text-blue-400 border-blue-900/40";
      case "draft": return "bg-amber-950/30 text-amber-400 border-amber-900/40";
      case "archived": return "bg-slate-800/50 text-slate-400 border-slate-700/50";
      default: return "bg-slate-800/50 text-slate-400 border-slate-700/50";
    }
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 text-slate-300">
      {/* Catalog Directory Grid */}
      <div className="xl:col-span-2 space-y-4">
        {/* Search and Filters panel */}
        <div className="bg-[#16191F] rounded-xl border border-slate-800 p-5 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
            {/* Search Input */}
            <div className="relative w-full sm:max-w-xs">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search slug or title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-lg border border-slate-800 bg-[#121418] pl-9 pr-4 py-2 text-xs text-slate-200 placeholder-slate-600 focus:border-orange-500 focus:outline-none focus:ring-1 focus:ring-orange-500"
              />
            </div>

            {/* Selector Filters */}
            <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
              {/* Language */}
              <select
                value={filterLang}
                onChange={(e) => setFilterLang(e.target.value)}
                className="rounded-lg border border-slate-800 bg-[#121418] px-2.5 py-2 text-[10px] font-mono font-semibold text-slate-300 focus:outline-none focus:border-orange-500"
              >
                <option value="all">LANGUAGES (ALL)</option>
                <option value="en">ENGLISH (EN)</option>
                <option value="es">ESPAÑOL (ES)</option>
                <option value="de">DEUTSCH (DE)</option>
                <option value="fr">FRANÇAIS (FR)</option>
              </select>

              {/* Type */}
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="rounded-lg border border-slate-800 bg-[#121418] px-2.5 py-2 text-[10px] font-mono font-semibold text-slate-300 focus:outline-none focus:border-orange-500"
              >
                <option value="all">TYPES (ALL)</option>
                <option value="article">ARTICLES</option>
                <option value="news">NEWS</option>
                <option value="help">HELP WIKIS</option>
                <option value="research">RESEARCH</option>
                <option value="topic">TOPIC HUBS</option>
              </select>

              {/* Status */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="rounded-lg border border-slate-800 bg-[#121418] px-2.5 py-2 text-[10px] font-mono font-semibold text-slate-300 focus:outline-none focus:border-orange-500"
              >
                <option value="all">STATUSES (ALL)</option>
                <option value="draft">DRAFTS</option>
                <option value="published">PUBLISHED</option>
                <option value="approved">APPROVED</option>
              </select>
            </div>
          </div>
        </div>

        {/* Catalog Table */}
        <div className="bg-[#16191F] rounded-xl border border-slate-800 overflow-hidden shadow-md">
          {loading ? (
            <div className="py-20 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-6 h-6 animate-spin text-orange-500" />
              Syncing catalog registries...
            </div>
          ) : filteredContents.length === 0 ? (
            <div className="py-20 text-center text-xs text-slate-500 font-mono">
              No matching content found for search filter.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-800/80 text-xs">
                <thead className="bg-[#121418] text-slate-400 font-mono text-[9px] uppercase tracking-wider">
                  <tr>
                    <th className="px-5 py-3 text-left">Title & Path</th>
                    <th className="px-5 py-3 text-left">Language</th>
                    <th className="px-5 py-3 text-left">Format</th>
                    <th className="px-5 py-3 text-left">Status</th>
                    <th className="px-5 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50 bg-[#16191F] text-slate-300">
                  {filteredContents.map((item) => (
                    <tr 
                      key={item.id} 
                      onClick={() => handleInspect(item)}
                      className={`hover:bg-[#121418]/60 cursor-pointer transition-colors ${inspectItem?.id === item.id ? "bg-orange-500/10" : ""}`}
                    >
                      <td className="px-5 py-3.5">
                        <div className="font-semibold text-slate-200 text-xs truncate max-w-[240px]">{item.title}</div>
                        <div className="text-[9px] text-slate-500 mt-0.5 truncate max-w-[240px] font-mono">
                          /{item.lang}/{item.type === "article" ? "blog" : item.type}s/{item.slug}
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="px-2 py-0.5 bg-[#121418] border border-slate-800 text-orange-400 rounded text-[9px] font-mono uppercase font-bold">
                          {item.lang}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 font-semibold capitalize text-[10px] text-slate-400">
                        {item.type.replace("-", " ")}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className={`px-2 py-0.5 border rounded-full text-[9px] font-bold uppercase ${getStatusColor(item.status)}`}>
                          {item.status}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right" onClick={(e) => e.stopPropagation()}>
                        <button
                          onClick={() => handleInspect(item)}
                          className="text-slate-400 hover:text-orange-400 p-1.5 rounded-md hover:bg-slate-800 transition-colors"
                          title="Inspect / Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Audit Drawer / Content Workspace */}
      <div className="space-y-4">
        {inspectItem ? (
          <div className="bg-[#16191F] rounded-xl border border-slate-800 overflow-hidden shadow-lg flex flex-col max-h-[700px]">
            {/* Header */}
            <div className="bg-[#121418] text-slate-300 px-5 py-4 flex items-center justify-between border-b border-slate-800/80 shrink-0">
              <div className="truncate pr-4">
                <span className="text-[9px] font-bold bg-slate-800 border border-slate-700 text-slate-300 px-2 py-0.5 rounded uppercase font-mono">
                  {inspectItem.status} catalog item
                </span>
                <h3 className="text-sm font-bold text-white truncate mt-1">
                  {inspectItem.title}
                </h3>
              </div>
              <button 
                onClick={() => setInspectItem(null)}
                className="text-slate-400 hover:text-white p-1 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Inner actions rail */}
            <div className="bg-[#121418] border-b border-slate-800/80 px-5 py-3 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-1.5">
                {inspectItem.status === "draft" && (
                  <button
                    onClick={() => handlePromote(inspectItem, "published")}
                    disabled={actionLoading}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                  >
                    <Check className="w-3 h-3" />
                    Publish
                  </button>
                )}
                {inspectItem.status === "published" && (
                  <button
                    onClick={() => handlePromote(inspectItem, "approved")}
                    disabled={actionLoading}
                    className="bg-indigo-600 hover:bg-indigo-500 text-white px-2.5 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono flex items-center gap-1 shadow-sm transition-colors cursor-pointer"
                  >
                    <ShieldCheck className="w-3 h-3" />
                    Approve
                  </button>
                )}
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="bg-[#16191F] hover:bg-slate-800 border border-slate-800 text-slate-300 px-2.5 py-1.5 rounded text-[10px] font-bold uppercase tracking-wider font-mono flex items-center gap-1 shadow-xs transition-colors cursor-pointer"
                >
                  <Edit className="w-3 h-3" />
                  {isEditing ? "View mode" : "Edit body"}
                </button>
              </div>

              {inspectItem.id.startsWith("sim-") && (
                <button
                  onClick={() => handleDelete(inspectItem)}
                  disabled={actionLoading}
                  className="text-red-400 hover:text-red-300 p-1.5 rounded hover:bg-red-950/20 transition-colors cursor-pointer"
                  title="Delete item"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Content Display/Editor panel */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#16191F]">
              {isEditing ? (
                <div className="space-y-4 text-xs font-sans">
                  {/* Title editor */}
                  <div>
                    <label className="block font-bold text-slate-500 uppercase tracking-wider mb-1 text-[9px] font-mono">Title</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-[#121418] px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* Desc editor */}
                  <div>
                    <label className="block font-bold text-slate-500 uppercase tracking-wider mb-1 text-[9px] font-mono">Meta Description</label>
                    <textarea
                      rows={2}
                      value={editDesc}
                      onChange={(e) => setEditDesc(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-[#121418] px-3 py-2 text-slate-200 text-xs focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* Content body editor */}
                  <div>
                    <label className="block font-bold text-slate-500 uppercase tracking-wider mb-1 text-[9px] font-mono">Article Content (Markdown)</label>
                    <textarea
                      rows={12}
                      value={editBody}
                      onChange={(e) => setEditBody(e.target.value)}
                      className="w-full rounded-lg border border-slate-800 bg-[#121418] px-3 py-2 font-mono text-xs text-slate-200 focus:outline-none focus:border-orange-500"
                    />
                  </div>

                  {/* Save button */}
                  <button
                    onClick={handleSaveEdit}
                    disabled={actionLoading}
                    className="w-full bg-orange-600 hover:bg-orange-500 text-white rounded py-2 text-xs font-bold font-mono uppercase tracking-wider flex items-center justify-center gap-1 shadow-md shadow-orange-950/20 cursor-pointer"
                  >
                    {actionLoading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                    Save Content Refinement
                  </button>
                </div>
              ) : (
                <div className="space-y-5">
                  <MetadataWorkspace
                    id={inspectItem.id}
                    type={inspectItem.type || "article"}
                    lang={inspectItem.lang || "en"}
                    topic={inspectItem.title}
                    initialContent={inspectItem.content || ""}
                    onUpdateSuccess={(newContent, newFeaturedImageUrl) => {
                      setInspectItem({
                        ...inspectItem,
                        content: newContent,
                        featuredImageUrl: newFeaturedImageUrl
                      });
                      onRefresh();
                    }}
                  />

                  {/* Local Quality Auditor */}
                  <div className="bg-[#121418] border border-slate-800/80 rounded-lg p-3.5 text-xs">
                    <h4 className="font-bold text-slate-200 flex items-center gap-1.5 border-b border-slate-800/60 pb-1.5 mb-2 font-mono text-[10px] uppercase tracking-wide">
                      <Settings className="w-3.5 h-3.5 text-orange-500" />
                      Auditor Sign-Off Checklist
                    </h4>
                    
                    {(() => {
                      const audit = runLocalAudit(inspectItem);
                      return (
                        <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 font-mono">
                          <div className="flex items-center gap-1">
                            {audit.hasSingleH1 ? (
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                            )}
                            Single H1 rule
                          </div>
                          <div className="flex items-center gap-1">
                            {audit.hasDisclaimer ? (
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                            )}
                            YMYL Disclaimer
                          </div>
                          <div className="flex items-center gap-1">
                            {audit.hasKeyTakeaways ? (
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                            )}
                            Key Takeaways Box
                          </div>
                          <div className="flex items-center gap-1">
                            {audit.hasFAQ ? (
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <AlertTriangle className="w-3.5 h-3.5 text-slate-600" />
                            )}
                            Pillar FAQ Section
                          </div>
                          <div className="col-span-2 text-slate-500 mt-1 border-t border-slate-800/60 pt-1">
                            Word count: <span className="text-orange-400 font-semibold">{audit.count} words</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>

                  {/* Rendered markdown content */}
                  <div className="prose prose-invert max-w-none prose-xs font-sans border-t border-slate-800/80 pt-3 prose-headings:font-display prose-headings:text-white prose-p:text-slate-300 prose-strong:text-white prose-headings:border-b prose-headings:border-slate-800 prose-headings:pb-1.5 prose-a:text-orange-400">
                    <ReactMarkdown>
                      {inspectItem.content?.startsWith("---")
                        ? (() => {
                            const secondDashIdx = inspectItem.content.indexOf("---", 3);
                            return secondDashIdx !== -1
                              ? inspectItem.content.substring(secondDashIdx + 3).trim()
                              : inspectItem.content;
                          })()
                        : inspectItem.content}
                    </ReactMarkdown>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-[#121418]/60 border-2 border-dashed border-slate-800 rounded-xl p-8 text-center text-xs text-slate-500 flex flex-col items-center justify-center h-48">
            <Globe className="w-8 h-8 text-slate-600 mb-2 animate-pulse" />
            Select an active catalog item to promote, live audit, or update.
          </div>
        )}
      </div>
    </div>
  );
};
