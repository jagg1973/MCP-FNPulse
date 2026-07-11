export interface ContentItem {
  id: string;
  type: string; // Dynamic type representation
  lang: string;
  slug: string;
  title: string;
  content: string;
  description?: string;
  category?: string;
  status: "draft" | "published" | "approved" | "archived";
  createdAt?: string;
  url?: string;
  featuredImageUrl?: string;
  featuredImageAlt?: string;
  featuredImageCaption?: string;
  featuredImageCredit?: string;
  marketSentimentScore?: number;
  marketSentimentText?: string;
}

export interface ContentStats {
  [lang: string]: {
    [type: string]: number;
  };
}

export interface AgentProfile {
  id: string;
  name: string;
  role: string;
  description: string;
  rules: string[];
  iconName: string;
  color: string;
}

export interface OrchestrationRun {
  success: boolean;
  mode: "real" | "simulated" | "mock";
  logs: string[];
  article?: ContentItem;
  error?: string;
}
