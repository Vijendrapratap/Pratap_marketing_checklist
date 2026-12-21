export type BrandId = string;

export type AccountId =
  | "brand-account"
  | "synthex-x-fresh"
  | "synthex-linkedin"
  | "codesstellar-x-old"
  | "codesstellar-linkedin-10k"
  | "pratapai-hub"
  | "email-outreach";

export type ExecutionBlockId =
  | "radar-create"
  | "sniper-engage"
  | "outreach-leads"
  | "founder-hub";

export type ContentFormat = "carousel" | "video" | "static" | "thread" | "linkedin-post";
export type ContentStatus = "idea" | "queued" | "shipped";
export type RadarStatus = "inbox" | "saved" | "converted" | "skipped";
export type RolloverMode = "fresh-reset" | "carry-over-drawer";

export const channels = ["X", "LinkedIn", "Email", "Video", "Instagram", "Other"] as const;
export type Channel = typeof channels[number];

export interface DailyTask {
  channel?: Channel;
  steps?: string[];
  checked?: number[];
  routineId?: string;
  id: string;
  title: string;
  brand: BrandId;
  account: AccountId;
  block: ExecutionBlockId;
  durationMin: number;
  isNonNegotiable: boolean;
  completed: boolean;
  completedAt?: string;
  scheduledDate: string;
  carriedOverFrom?: string;
  productTag?: string;
  notes?: string;
}

export interface DailyHabit {
  id: string;
  label: string;
  brand: BrandId;
  days: [boolean, boolean, boolean, boolean, boolean, boolean, boolean];
}

export interface RadarItem {
  id: string;
  brand: BrandId;
  category: "ai-marketing" | "cyber-pqc" | "ai-consulting";
  title: string;
  source: string;
  velocityScore: number;
  angleNote: string;
  suggestedFormat: ContentFormat;
  status: RadarStatus;
  createdAt: string;
}

export interface CreatorWatch {
  id: string;
  name: string;
  handle: string;
  platform: "x" | "linkedin";
  brand: BrandId;
  niche: string;
  talkingAbout: string;
  contentIdea: string;
}

export interface ContentIdea {
  id: string;
  brand: BrandId;
  account: AccountId;
  format: ContentFormat;
  status: ContentStatus;
  title: string;
  productFocus: string;
  angle: string;
  createdAt: string;
}

export interface EngagementTarget {
  id: string;
  brand: BrandId;
  account: AccountId;
  platform: "x" | "linkedin";
  handleOrName: string;
  roleOrNiche: string;
  postTopic: string;
  suggestedAngle: string;
  commentedToday: boolean;
  lastEngagedDate?: string;
}

export interface OutreachQuota {
  id: string;
  title: string;
  brand: BrandId;
  channel: string;
  audience: string;
  doneCount: number;
  targetCount: number;
}

export interface BrandPlaybook {
  brand: BrandId;
  oneLiner: string;
  targetAudience: string;
  ticketOrOffer: string;
  introMessage: string;
  outreachMessage: string;
  followUpMessage: string;
}

export type LlmProvider = "none" | "openai" | "gemini" | "anthropic" | "grok" | "openrouter";
export type ScoutingProvider = "none" | "grok" | "tavily" | "serper";

export interface OperatingPlatform {
  id: string;
  name: string;
  handle: string;
  brand: BrandId;
  stage: string;
  algorithmFocus: string;
}

export interface ApiKeysConfig {
  llmProvider: LlmProvider;
  llmApiKey: string;
  llmModel: string;
  scoutingProvider: ScoutingProvider;
  scoutingApiKey: string;
  customFeedUrl: string;
}

export interface GrowthSuggestion {
  id: string;
  brand: BrandId;
  platform: string;
  title: string;
  whyAlgorithmLikesIt: string;
  actionType: "task" | "idea";
  format?: ContentFormat;
  durationMin: number;
}

export interface ConnectorSlot {
  id: string;
  name: string;
  category: "social" | "research" | "outreach";
  status: "disconnected" | "ready-for-key";
  envVarName: string;
  description: string;
  unlocks: string;
}

export interface WorkspaceSettings {
  dailyBudgetMinutes: number;
  rolloverMode: RolloverMode;
  activeDate: string;
  streakDays: number;
  lastCompletedDate?: string;
  totalCompletedTasks: number;
}

export const leadStages = ["New", "Qualified", "Contacted", "Replied", "Discovery", "Proposal", "Won", "Closed"] as const;
export interface Prospect {
  id: string;
  brand: BrandId;
  name: string;
  contact: string;
  company: string;
  source: string;
  nextAction: string;
  checked: number[];
  notes: string;
  stage: typeof leadStages[number];
  followUp: string;
}

export interface CommandOSState {
  brands: Record<BrandId, BrandMeta>;
  routines: DailyTask[];
  history: Record<string, DailyTask[]>;
  prospects: Prospect[];
  settings: WorkspaceSettings;
  tasks: DailyTask[];
  carryOverTasks: DailyTask[];
  habits: DailyHabit[];
  radar: RadarItem[];
  creators: CreatorWatch[];
  content: ContentIdea[];
  engagement: EngagementTarget[];
  outreachQuotas: OutreachQuota[];
  brandPlaybooks: BrandPlaybook[];
  platforms: OperatingPlatform[];
  apiConfig: ApiKeysConfig;
  growthSuggestions: GrowthSuggestion[];
  connectors: ConnectorSlot[];
}

export interface BrandMeta {
  paused?: boolean;
  id: BrandId;
  name: string;
  shortName: string;
  tagline: string;
  accentHex: string;
  tintHex: string;
  badgeClass: string;
  borderLeftClass: string;
  products: string[];
  primaryOffer: string;
}

export const BRAND_META: Record<BrandId, BrandMeta> = {
  pratapai: {
    id: "pratapai",
    name: "Pratap AI",
    shortName: "Pratap AI",
    tagline: "AI consulting",
    accentHex: "#0EA5E9",
    tintHex: "#EFF8FF",
    badgeClass: "bg-[#EFF8FF] text-[#0369A1] border-[#7DD3FC]/60",
    borderLeftClass: "border-l-[#0EA5E9]",
    products: [
      "AI-Readiness Audit",
      "Business Workflow Automation",
      "Custom AI Agents",
    ],
    primaryOffer: "$5k–$10k USD Business AI-Readiness Consulting",
  },
  codesstellar: {
    id: "codesstellar",
    name: "Codesstellar",
    shortName: "Codesstellar",
    tagline: "Cybersecurity",
    accentHex: "#7652ee",
    tintHex: "#ECFDF5",
    badgeClass: "bg-[#ECFDF5] text-[#047857] border-[#6EE7B7]/60",
    borderLeftClass: "border-l-[#7652ee]",
    products: [
      "PQC Blockchain",
      "PQC Wallet",
      "PQC-Encrypted Database",
      "Red Team Attack Agent",
    ],
    primaryOffer: "PQC Infrastructure & AI Red-Team Security",
  },
  synthex: {
    id: "synthex",
    name: "Synthex Studio",
    shortName: "Synthex",
    tagline: "AI marketing",
    accentHex: "#F97316",
    tintHex: "#FFF3EB",
    badgeClass: "bg-[#FFF3EB] text-[#C2410C] border-[#FDBA74]/60",
    borderLeftClass: "border-l-[#F97316]",
    products: [
      "Content OS",
      "Ads Harness",
      "Competitive Analysis",
      "Rival Radar",
      "SEO",
      "Google My Business Optimization",
    ],
    primaryOffer: "AI Marketing Stack & Product Demos",
  },
  aptushire: {
    id:"aptushire", name:"AptusHire", shortName:"AptusHire", paused:true,
    tagline:"AI recruitment", accentHex:"#d04c7d", tintHex:"#fff1f5",
    badgeClass:"", borderLeftClass:"", products:["AI recruitment"], primaryOffer:"Recruiting workflow review",
  },
};

export const ACCOUNT_META: Record<
  AccountId,
  { id: AccountId; label: string; platform: string; brand: BrandId; note: string }
> = {
  "brand-account": {
    id: "brand-account", label: "Brand account", platform: "Social", brand: "", note: "",
  },
  "synthex-x-fresh": {
    id: "synthex-x-fresh",
    label: "Synthex X (Fresh)",
    platform: "X / Twitter",
    brand: "synthex",
    note: "Community education, product showcases, Grok trend/reply workflows",
  },
  "synthex-linkedin": {
    id: "synthex-linkedin",
    label: "Synthex LinkedIn",
    platform: "LinkedIn",
    brand: "synthex",
    note: "Company Page under your verified profile or genuine co-founder profile",
  },
  "codesstellar-x-old": {
    id: "codesstellar-x-old",
    label: "Codesstellar X (Old)",
    platform: "X / Twitter",
    brand: "codesstellar",
    note: "Cybersecurity AI, PQC alerts, Red Team Attack Agent threads",
  },
  "codesstellar-linkedin-10k": {
    id: "codesstellar-linkedin-10k",
    label: "Main LinkedIn (~10k)",
    platform: "LinkedIn",
    brand: "codesstellar",
    note: "10k network powerhouse for Codesstellar PQC + Pratap AI consulting",
  },
  "pratapai-hub": {
    id: "pratapai-hub",
    label: "Pratap AI Founder Hub",
    platform: "LinkedIn + X",
    brand: "pratapai",
    note: "Middle authority layer positioning $5k–$10k AI-readiness consulting",
  },
  "email-outreach": {
    id: "email-outreach",
    label: "Outreach & DMs",
    platform: "LinkedIn / X / Email",
    brand: "pratapai",
    note: "Daily connection requests & direct outreach handled on external platforms",
  },
};
