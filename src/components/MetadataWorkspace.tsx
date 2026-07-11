import React, { useState, useEffect } from "react";
import { 
  Sparkles, Upload, CheckCircle2, AlertCircle, Loader2, Image as ImageIcon, 
  BarChart4, ArrowUpRight, MessageSquare, ShieldCheck, Edit3, HelpCircle 
} from "lucide-react";

interface MetadataWorkspaceProps {
  id: string;
  type: string;
  lang: string;
  topic: string;
  initialContent: string;
  onUpdateSuccess: (newContent: string, newFeaturedImageUrl: string) => void;
  mcpSessionId?: string;
  mcpTokenOverride?: string;
}

interface FrontmatterData {
  title?: string;
  description?: string;
  category?: string;
  tags?: string[];
  featuredImage?: string;
  featuredImageAlt?: string;
  featuredImageCaption?: string;
  featuredImageCredit?: string;
  marketSentimentScore?: number;
  marketSentimentText?: string;
}

// Utility to parse yaml frontmatter
function parseFrontmatter(content: string = ""): { metadata: FrontmatterData; cleanContent: string } {
  const metadata: FrontmatterData = {};
  let cleanContent = content;

  if (content.startsWith("---")) {
    const secondDashIdx = content.indexOf("---", 3);
    if (secondDashIdx !== -1) {
      const frontmatterText = content.substring(3, secondDashIdx).trim();
      cleanContent = content.substring(secondDashIdx + 3).trim();

      const lines = frontmatterText.split("\n");
      for (const line of lines) {
        const colonIdx = line.indexOf(":");
        if (colonIdx !== -1) {
          const key = line.substring(0, colonIdx).trim();
          let value = line.substring(colonIdx + 1).trim();

          // Remove wrapping quotes if present
          if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
            value = value.substring(1, value.length - 1);
          }

          if (key === "title") metadata.title = value;
          else if (key === "description") metadata.description = value;
          else if (key === "category") metadata.category = value;
          else if (key === "featuredImage" || key === "featured_image") metadata.featuredImage = value;
          else if (key === "featuredImageAlt" || key === "featured_image_alt") metadata.featuredImageAlt = value;
          else if (key === "featuredImageCaption" || key === "featured_image_caption") metadata.featuredImageCaption = value;
          else if (key === "featuredImageCredit" || key === "featured_image_credit") metadata.featuredImageCredit = value;
          else if (key === "marketSentimentScore" || key === "market_sentiment_score" || key === "sentimentScore" || key === "sentiment_score") {
            metadata.marketSentimentScore = parseInt(value, 10);
          }
          else if (key === "marketSentimentText" || key === "market_sentiment_text" || key === "sentimentDescription" || key === "sentiment_description") {
            metadata.marketSentimentText = value;
          }
        }
      }
    }
  }

  return { metadata, cleanContent };
}

export const MetadataWorkspace: React.FC<MetadataWorkspaceProps> = ({
  id,
  type,
  lang,
  topic,
  initialContent,
  onUpdateSuccess,
  mcpSessionId = "",
  mcpTokenOverride = ""
}) => {
  const { metadata, cleanContent } = parseFrontmatter(initialContent);

  // States
  const [imageUrl, setImageUrl] = useState(metadata.featuredImage || "https://images.unsplash.com/photo-1611974789855-9c2a0a7236a3?auto=format&fit=crop&w=1200&q=80");
  const [altText, setAltText] = useState(metadata.featuredImageAlt || `Branded graphic visualizing ${topic || 'financial analysis'}`);
  const [caption, setCaption] = useState(metadata.featuredImageCaption || `Authoritative visual representation of ${topic || 'market trends'}`);
  const [credit, setCredit] = useState(metadata.featuredImageCredit || "Image credit: FN Pulse AI Graphics / gemini");
  
  const [sentimentScore, setSentimentScore] = useState<number>(metadata.marketSentimentScore ?? 75);
  const [sentimentText, setSentimentText] = useState<string>(metadata.marketSentimentText || "Highly Bullish");

  const [generating, setGenerating] = useState(false);
  const [pushing, setPushing] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isEditingMetadata, setIsEditingMetadata] = useState(false);
  const [publishFormat, setPublishFormat] = useState("html");

  // Sync state if initialContent changes
  useEffect(() => {
    const parsed = parseFrontmatter(initialContent);
    if (parsed.metadata.featuredImage) setImageUrl(parsed.metadata.featuredImage);
    if (parsed.metadata.featuredImageAlt) setAltText(parsed.metadata.featuredImageAlt);
    if (parsed.metadata.featuredImageCaption) setCaption(parsed.metadata.featuredImageCaption);
    if (parsed.metadata.featuredImageCredit) setCredit(parsed.metadata.featuredImageCredit);
    if (parsed.metadata.marketSentimentScore !== undefined) setSentimentScore(parsed.metadata.marketSentimentScore);
    if (parsed.metadata.marketSentimentText) setSentimentText(parsed.metadata.marketSentimentText);
  }, [initialContent]);

  // Handle on-demand image generation
  const handleGenerateImage = async () => {
    setGenerating(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/orchestrator/generate-image", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Mcp-Session-Id": mcpSessionId,
          ...(mcpTokenOverride ? { "Authorization": `Bearer ${mcpTokenOverride}` } : {})
        },
        body: JSON.stringify({
          topic: topic || metadata.title || "Financial Markets Analysis",
          slug: id,
          lang,
          altText
        })
      });

      const data = await response.json();
      if (data.success) {
        setImageUrl(data.imageUrl);
        if (data.altText) setAltText(data.altText);
        if (data.caption) setCaption(data.caption);
        if (data.credit) setCredit(data.credit);
        setSuccessMsg("Featured image generated successfully with AI! Review and send it to push to the live CMS page.");
      } else {
        throw new Error(data.error || "Failed to generate image.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(`AI generation failed: ${err.message}. Using high-quality placeholder fallback.`);
      // Set to high-quality fallback image that never 404s
      setImageUrl("https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?auto=format&fit=crop&w=1200&q=80");
    } finally {
      setGenerating(false);
    }
  };

  // Push updated image & metadata to the CMS
  const handlePushToCMS = async () => {
    setPushing(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/orchestrator/push-metadata", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Mcp-Session-Id": mcpSessionId,
          ...(mcpTokenOverride ? { "Authorization": `Bearer ${mcpTokenOverride}` } : {})
        },
        body: JSON.stringify({
          id,
          type,
          lang,
          imageUrl,
          altText,
          caption,
          credit,
          sentimentScore,
          sentimentText,
          content: initialContent,
          title: metadata.title || "Article Update",
          description: metadata.description || "FN Pulse Financial Insight",
          category: metadata.category || "Analysis",
          publishFormat
        })
      });

      const data = await response.json();
      if (data.success) {
        setSuccessMsg("Successfully pushed all updated image and sentiment metadata to fnpulse CMS! Live cache revalidated.");
        setIsEditingMetadata(false);
        // Inform parent component to refresh content rendering
        if (data.updatedContent) {
          onUpdateSuccess(data.updatedContent, imageUrl);
        }
      } else {
        throw new Error(data.error || "Failed to update metadata in CMS.");
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(`Failed to push to CMS: ${err.message}`);
    } finally {
      setPushing(false);
    }
  };

  // Determine sentiment color
  const getSentimentBadgeStyles = (text: string) => {
    const lText = text.toLowerCase();
    if (lText.includes("bullish") || lText.includes("optimistic") || lText.includes("strong buy")) {
      return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
    if (lText.includes("bearish") || lText.includes("pessimistic") || lText.includes("sell")) {
      return "bg-rose-500/10 text-rose-400 border-rose-500/20";
    }
    return "bg-amber-500/10 text-amber-400 border-amber-500/20";
  };

  return (
    <div className="bg-[#121418] border border-slate-800 rounded-xl p-5 space-y-5 shadow-sm text-xs text-slate-300">
      
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <h4 className="font-display font-bold text-white text-sm flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-orange-500" />
          Featured Image & Sentiment Workspace
        </h4>
        <button
          onClick={() => setIsEditingMetadata(!isEditingMetadata)}
          className="px-2.5 py-1 bg-slate-800 hover:bg-slate-750 text-[10px] text-slate-300 hover:text-white rounded font-mono border border-slate-700/80 cursor-pointer flex items-center gap-1 transition-all"
        >
          <Edit3 className="w-3 h-3" />
          {isEditingMetadata ? "Cancel Manual Tweak" : "Manual Tweak Fields"}
        </button>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="p-3 bg-emerald-500/10 border border-emerald-500/25 rounded-lg text-emerald-300 flex items-start gap-2 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="font-sans leading-relaxed">{successMsg}</span>
        </div>
      )}
      {errorMsg && (
        <div className="p-3 bg-red-500/10 border border-red-500/25 rounded-lg text-red-300 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span className="font-sans leading-relaxed">{errorMsg}</span>
        </div>
      )}

      {/* Main Two-column panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Left Side: Featured Image & Generators */}
        <div className="space-y-3.5">
          <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">Featured Editorial Image</span>
          
          {/* Image Showcase Frame */}
          <div className="relative aspect-video w-full rounded-lg overflow-hidden border border-slate-800 bg-[#0F1115] flex flex-col items-center justify-center group shadow-inner">
            {imageUrl ? (
              <>
                <img 
                  src={imageUrl} 
                  alt={altText} 
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-[1.01] transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                  <span className="text-[10px] font-mono text-slate-300 bg-black/40 px-2 py-1 rounded backdrop-blur-sm">
                    {credit}
                  </span>
                </div>
              </>
            ) : (
              <div className="text-center p-4 space-y-2">
                <ImageIcon className="w-8 h-8 text-slate-700 mx-auto animate-pulse" />
                <p className="text-[10px] text-slate-500 font-mono">No active featured image</p>
              </div>
            )}
          </div>

          {/* CMS Formatting Selector */}
          <div className="bg-[#0F1115] border border-slate-850 p-3 rounded-lg flex items-center justify-between gap-2.5">
            <div>
              <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block flex items-center gap-1.5">
                CMS Formatting Mode
                <span className="text-[8px] bg-orange-950 text-orange-400 border border-orange-900/50 px-1 rounded font-bold">Option C</span>
              </span>
              <span className="text-[9px] text-slate-500 block mt-0.5 leading-tight">Option C compiles content into rich HTML before push.</span>
            </div>
            <select
              value={publishFormat}
              onChange={(e) => setPublishFormat(e.target.value)}
              disabled={pushing || generating}
              className="bg-[#121418] border border-slate-850 rounded px-2.5 py-1.5 text-xs text-slate-300 focus:border-orange-500 focus:outline-none font-sans font-semibold cursor-pointer"
            >
              <option value="markdown">Markdown</option>
              <option value="html">HTML (Option C)</option>
            </select>
          </div>

          {/* Action Trigger Row */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              onClick={handleGenerateImage}
              disabled={generating || pushing}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-white rounded-lg font-mono font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-1.5 border border-slate-700/60 disabled:opacity-50 transition-colors cursor-pointer shadow-md"
            >
              {generating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-3.5 h-3.5 text-orange-400 fill-current" />
                  AI Generate Image
                </>
              )}
            </button>

            <button
              onClick={handlePushToCMS}
              disabled={generating || pushing}
              className="px-4 py-2 bg-orange-600 hover:bg-orange-500 text-white rounded-lg font-mono font-bold uppercase tracking-wider text-[10px] flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors cursor-pointer shadow-md"
            >
              {pushing ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Pushing...
                </>
              ) : (
                <>
                  <Upload className="w-3.5 h-3.5" />
                  Push to CMS Page
                </>
              )}
            </button>
          </div>

          {/* Metadata Display / Edit Fields */}
          {!isEditingMetadata ? (
            <div className="p-3 bg-[#0F1115] border border-slate-850 rounded-lg space-y-2 font-sans text-[11px] text-slate-400">
              <p><strong className="text-slate-300 font-mono text-[9px] uppercase tracking-wider mr-1.5">Alt Text:</strong> {altText}</p>
              <p><strong className="text-slate-300 font-mono text-[9px] uppercase tracking-wider mr-1.5">Caption:</strong> {caption}</p>
              <p><strong className="text-slate-300 font-mono text-[9px] uppercase tracking-wider mr-1.5">Credit Line:</strong> {credit}</p>
            </div>
          ) : (
            <div className="p-3.5 bg-[#0F1115] border border-slate-800 rounded-lg space-y-3 font-sans">
              <div>
                <label className="block text-[9px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1">Alt Text (Accessibility)</label>
                <input 
                  type="text" 
                  value={altText} 
                  onChange={(e) => setAltText(e.target.value)}
                  className="w-full bg-[#121418] border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[9px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1">Image Caption</label>
                <input 
                  type="text" 
                  value={caption} 
                  onChange={(e) => setCaption(e.target.value)}
                  className="w-full bg-[#121418] border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-[9px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1">Image Credit</label>
                <input 
                  type="text" 
                  value={credit} 
                  onChange={(e) => setCredit(e.target.value)}
                  className="w-full bg-[#121418] border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                />
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Market Sentiment & CMS Indicators */}
        <div className="space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-[10px] font-mono font-bold text-slate-500 uppercase tracking-wider block">YMYL Market Sentiment</span>
            
            {/* Sentiment Visual Gauge */}
            <div className="bg-[#0F1115] border border-slate-800/80 p-4 rounded-xl flex flex-col items-center justify-center text-center space-y-2.5 shadow-inner">
              <span className={`text-[10px] uppercase font-mono font-bold tracking-wider border rounded-full px-2.5 py-0.5 ${getSentimentBadgeStyles(sentimentText)}`}>
                {sentimentText}
              </span>
              
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-display font-extrabold text-white">{sentimentScore}</span>
                <span className="text-xs text-slate-500 font-mono">/ 100</span>
              </div>

              {/* Progress Line */}
              <div className="w-full bg-slate-850 h-2 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-500 ${
                    sentimentScore >= 70 ? "bg-emerald-500" : sentimentScore >= 40 ? "bg-amber-500" : "bg-rose-500"
                  }`}
                  style={{ width: `${sentimentScore}%` }}
                />
              </div>

              <div className="flex items-center justify-between w-full text-[9px] text-slate-500 font-mono font-semibold">
                <span>BEARISH (0)</span>
                <span>NEUTRAL (50)</span>
                <span>BULLISH (100)</span>
              </div>
            </div>
          </div>

          {/* Manual Sentiment Tweaker */}
          {isEditingMetadata && (
            <div className="p-3.5 bg-[#0F1115] border border-slate-800 rounded-lg space-y-3 font-sans mt-2">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1">Sentiment Score</label>
                  <input 
                    type="number" 
                    min="0" 
                    max="100"
                    value={sentimentScore} 
                    onChange={(e) => setSentimentScore(Math.min(100, Math.max(0, parseInt(e.target.value) || 0)))}
                    className="w-full bg-[#121418] border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-mono font-bold uppercase tracking-wider text-slate-500 mb-1">Sentiment Description</label>
                  <input 
                    type="text" 
                    value={sentimentText} 
                    onChange={(e) => setSentimentText(e.target.value)}
                    className="w-full bg-[#121418] border border-slate-800 rounded px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Compliance & Publishing Meta-Check */}
          <div className="bg-orange-950/10 border border-orange-500/10 p-3.5 rounded-lg flex items-start gap-2.5 text-slate-300 leading-relaxed font-sans mt-auto">
            <ShieldCheck className="w-4 h-4 text-orange-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-orange-400 text-[11px] mb-0.5">Automated SEO-Schema Mapping</p>
              <p className="text-[10px] text-slate-400">
                Any tweaks made to the featured image, credit lines, captions, and sentiment levels will automatically sync back into the article's frontmatter structure on the live CMS for Google Answer Engine indexing.
              </p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
