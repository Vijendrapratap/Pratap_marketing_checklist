import type { BrandId, ContentIdea, RadarItem } from "@/types/command-os";

/**
 * Future API integration contracts.
 * All features work locally with zero keys right now; swap these adapters
 * once Pratap connects X, xAI Grok, LinkedIn, or Trends feeds.
 */
export interface SocialPublisherAdapter {
  provider: "x" | "linkedin";
  isConfigured(): boolean;
  publishIdea(idea: ContentIdea): Promise<{ ok: boolean; externalUrl?: string; message: string }>;
}

export interface TrendScoutAdapter {
  provider: "grok" | "exploding-topics";
  isConfigured(): boolean;
  fetchTrendingTopics(brand: BrandId): Promise<RadarItem[]>;
}

export function getConnectorReadiness() {
  return {
    xSynthex: Boolean(process.env.X_SYNTHEX_BEARER_TOKEN),
    xCodesstellar: Boolean(process.env.X_CODESSTELLAR_BEARER_TOKEN),
    grok: Boolean(process.env.XAI_GROK_API_KEY),
    linkedin: Boolean(process.env.LINKEDIN_ACCESS_TOKEN),
  };
}
