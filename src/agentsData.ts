import { AgentProfile } from "./types";

export const AGENT_PROFILES: AgentProfile[] = [
  {
    id: "agent-1",
    name: "Agent 1: Internal Linker",
    role: "Context & Navigation Architect",
    description: "Connects newly drafted content into the fnpulse.com knowledge map.",
    iconName: "Link2",
    color: "from-blue-500 to-indigo-600",
    rules: [
      "Retrieve active sibling URLs and topic hub slugs from list_content — never fabricate.",
      "Inject 3–8 links per 1,000 words into organic contextual anchor text.",
      "Vary anchors dynamically to avoid exact-match keyword stuffing.",
      "Every new piece must link back to its parent Topic Hub and at least one Directory page."
    ]
  },
  {
    id: "agent-2",
    name: "Agent 2: News Desk",
    role: "High-Frequency Pulse Reporter",
    description: "Monitors, synthesizes, and drafts breaking financial and central bank news.",
    iconName: "FileText",
    color: "from-red-500 to-rose-600",
    rules: [
      "Limit news pieces strictly to 300–600 words following the Inverted Pyramid layout.",
      "Name precise primary sources (e.g., Bloomberg, ECB official release) in-text.",
      "Provide immediate market context and specify the next scheduled key calendar events.",
      "Maintain professional, high-speed reporting voice."
    ]
  },
  {
    id: "agent-3",
    name: "Agent 3: Topic Architect",
    role: "Hub-and-Spoke Planner",
    description: "Identifies coverage gaps, maps out semantic siloing, and builds topic clusters.",
    iconName: "FolderTree",
    color: "from-teal-500 to-emerald-600",
    rules: [
      "Map content hubs by grouping one high-level pillar article with 4–8 cluster spokes.",
      "Attach spokes to hub taxonomies using 'articleSlugs' and 'pillarArticleSlug' parameters.",
      "Avoid topic overlap to eliminate keyword cannibalization.",
      "Suggest high-value evergreen search clusters."
    ]
  },
  {
    id: "agent-5",
    name: "Agent 5: SEO Auditor",
    role: "Search Visibility Quality Gate",
    description: "Inspects metadata, checks heading structures, and enforces readability benchmarks.",
    iconName: "Eye",
    color: "from-amber-500 to-orange-600",
    rules: [
      "Meta titles must be ≤60 characters with the primary keyword positioned first.",
      "Meta descriptions must be 140–160 characters containing a compelling reason-to-click.",
      "Enforce the 'Single H1 Rule' (The title parameter is the sole H1 — do not embed H1 in MD).",
      "Validate proper logical nesting of H2 and H3 elements."
    ]
  },
  {
    id: "agent-8",
    name: "Agent 8: Academic Researcher",
    role: "Quantitative Analyst",
    description: "Drafts deep, peer-reviewed financial analysis utilizing primary databases.",
    iconName: "BookOpen",
    color: "from-violet-500 to-purple-600",
    rules: [
      "Cite primary authoritative databases (e.g., BIS, IMF, central banks, academic journals).",
      "Incorporate precise publication dates and official report identifiers.",
      "Append a fully structured, standard APA reference list at the bottom of the content.",
      "Format complex economic mechanics using detailed Markdown data tables."
    ]
  },
  {
    id: "agent-11",
    name: "Agent 11: YMYL Guardian",
    role: "Financial Compliance Auditor",
    description: "Vets content against Google YMYL quality standards and broker disclosure rules.",
    iconName: "ShieldAlert",
    color: "from-emerald-500 to-green-600",
    rules: [
      "Zero Tolerance: Eliminate any phrasing resembling personalized financial advice.",
      "Ensure every monetary statistic, leverage ratio, or regulation claim is sourced and dated.",
      "Assert neutral-authoritative, balanced, and objective expert tone.",
      "Strictly enforce the appending of the localized Standard Risk Disclaimer block."
    ]
  },
  {
    id: "agent-12",
    name: "Agent 12: Answer Engine Publisher",
    role: "AIO & Citability Structurer",
    description: "Formats and designs markdown files to maximize citability in Gemini and AI Overviews.",
    iconName: "Cpu",
    color: "from-cyan-500 to-blue-600",
    rules: [
      "Structure the first two sentences to act as immediate, clear answers to target queries.",
      "Include a scannable 'Key Takeaways' box in the top fold.",
      "Structure an FAQ section with question-form H3s and concise answers (40-60 words).",
      "Do NOT embed script-level JSON-LD; structure markdown clean so server can feed JSON-LD."
    ]
  }
];
