"use client";

import { useState } from "react";
import {
  ArrowRight,
  Flame,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
} from "lucide-react";
import { BrandPill } from "@/components/BrandPill";
import {
  BRAND_META,
  type BrandId,
  type ContentFormat,
  type CreatorWatch,
  type RadarItem,
} from "@/types/command-os";

interface TopicRadarProps {
  items: RadarItem[];
  creators: CreatorWatch[];
  brandFilter: BrandId | "all";
  onAddRadar: (input: {
    brand: BrandId;
    title: string;
    source: string;
    velocityScore: number;
    angleNote: string;
    suggestedFormat: ContentFormat;
  }) => Promise<void>;
  onPromoteToIdea: (id: string, format: ContentFormat) => Promise<void>;
  onAddCreator: (input: {
    name: string;
    handle: string;
    platform: "x" | "linkedin";
    brand: BrandId;
    niche: string;
    talkingAbout: string;
    contentIdea: string;
  }) => Promise<void>;
  onUpdateCreator: (id: string, patch: { talkingAbout?: string; contentIdea?: string }) => Promise<void>;
  onDeleteCreator: (id: string) => Promise<void>;
  onCreateIdeaFromCreator: (creator: CreatorWatch) => Promise<void>;
}

const DOMAIN_TABS: { id: BrandId | "all"; label: string }[] = [
  { id: "all", label: "All Domains" },
  { id: "synthex", label: "Synthex · AI Marketing" },
  { id: "codesstellar", label: "Codesstellar · Cyber & PQC" },
  { id: "pratapai", label: "Pratap AI · Business AI" },
];

export function TopicRadar({
  items,
  creators,
  brandFilter,
  onAddRadar,
  onPromoteToIdea,
  onAddCreator,
  onUpdateCreator,
  onDeleteCreator,
  onCreateIdeaFromCreator,
}: TopicRadarProps) {
  const [domainTab, setDomainTab] = useState<BrandId | "all">("all");
  const [selectedCreatorId, setSelectedCreatorId] = useState<string | null>(null);
  const [showAddTopic, setShowAddTopic] = useState(false);
  const [showAddCreator, setShowAddCreator] = useState(false);

  // Add topic state
  const [topicBrand, setTopicBrand] = useState<BrandId>("synthex");
  const [topicTitle, setTopicTitle] = useState("");
  const [topicAngle, setTopicAngle] = useState("");
  const [topicFormat, setTopicFormat] = useState<ContentFormat>("carousel");

  // Add creator state
  const [crName, setCrName] = useState("");
  const [crHandle, setCrHandle] = useState("");
  const [crPlatform, setCrPlatform] = useState<"x" | "linkedin">("x");
  const [crBrand, setCrBrand] = useState<BrandId>("synthex");
  const [crNiche, setCrNiche] = useState("");
  const [crTalking, setCrTalking] = useState("");
  const [crIdea, setCrIdea] = useState("");

  const activeBrandFilter = brandFilter !== "all" ? brandFilter : domainTab;

  const visibleTopics = items.filter(
    (item) =>
      item.status !== "skipped" &&
      (activeBrandFilter === "all" || item.brand === activeBrandFilter)
  );

  const visibleCreators = creators.filter(
    (c) => activeBrandFilter === "all" || c.brand === activeBrandFilter
  );

  const activeCreator =
    visibleCreators.find((c) => c.id === selectedCreatorId) ?? visibleCreators[0] ?? null;

  async function submitTopic(e: React.FormEvent) {
    e.preventDefault();
    if (!topicTitle.trim()) return;
    await onAddRadar({
      brand: topicBrand,
      title: topicTitle.trim(),
      source: BRAND_META[topicBrand].tagline,
      velocityScore: 90,
      angleNote: topicAngle.trim() || topicTitle.trim(),
      suggestedFormat: topicFormat,
    });
    setTopicTitle("");
    setTopicAngle("");
    setShowAddTopic(false);
  }

  async function submitCreator(e: React.FormEvent) {
    e.preventDefault();
    if (!crName.trim()) return;
    await onAddCreator({
      name: crName.trim(),
      handle: crHandle.trim(),
      platform: crPlatform,
      brand: crBrand,
      niche: crNiche.trim(),
      talkingAbout: crTalking.trim(),
      contentIdea: crIdea.trim(),
    });
    setCrName("");
    setCrHandle("");
    setCrNiche("");
    setCrTalking("");
    setCrIdea("");
    setShowAddCreator(false);
  }

  return (
    <div className="space-y-5">
      {/* Domain Filter Pills */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {DOMAIN_TABS.map((tab) => {
            const active = activeBrandFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setDomainTab(tab.id)}
                className={`h-8 px-3.5 rounded-full text-xs font-semibold border shrink-0 transition ${
                  active
                    ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                    : "bg-white text-[var(--ink-secondary)] border-[var(--rule)] hover:border-[var(--ink)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddTopic((v) => !v)}
            className="h-8 px-3.5 rounded-full bg-[var(--ink)] text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Plus className="h-3.5 w-3.5" />
            Add Topic
          </button>
          <button
            type="button"
            onClick={() => setShowAddCreator((v) => !v)}
            className="h-8 px-3.5 rounded-full bg-white border border-[var(--rule-strong)] text-xs font-semibold text-[var(--ink)] inline-flex items-center gap-1.5"
          >
            <UserCheck className="h-3.5 w-3.5" />
            Watch Creator
          </button>
        </div>
      </div>

      {/* Add Topic Drawer */}
      {showAddTopic && (
        <form onSubmit={submitTopic} className="widget-card p-4 grid grid-cols-1 gap-2.5 md:grid-cols-12 items-center">
          <input
            type="text"
            required
            aria-label="Trending topic title"
            value={topicTitle}
            onChange={(e) => setTopicTitle(e.target.value)}
            placeholder="Trending topic in your space..."
            className="md:col-span-4 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
          />
          <input
            type="text"
            aria-label="Content angle"
            value={topicAngle}
            onChange={(e) => setTopicAngle(e.target.value)}
            placeholder="Post angle..."
            className="md:col-span-4 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
          />
          <select
            aria-label="Topic brand"
            value={topicBrand}
            onChange={(e) => setTopicBrand(e.target.value as BrandId)}
            className="md:col-span-2 h-9 px-2.5 text-xs font-semibold bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
          >
            <option value="synthex">Synthex</option>
            <option value="codesstellar">Codesstellar</option>
            <option value="pratapai">Pratap AI</option>
          </select>
          <select
            aria-label="Suggested content format"
            value={topicFormat}
            onChange={(e) => setTopicFormat(e.target.value as ContentFormat)}
            className="md:col-span-1 h-9 px-2 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
          >
            <option value="carousel">Carousel</option>
            <option value="video">Video</option>
            <option value="static">Static</option>
            <option value="thread">Thread</option>
            <option value="linkedin-post">LI Post</option>
          </select>
          <button
            type="submit"
            className="md:col-span-1 h-9 rounded-xl bg-[#0EA5E9] text-white text-xs font-semibold"
          >
            Save
          </button>
        </form>
      )}

      {/* Add Creator Drawer */}
      {showAddCreator && (
        <form onSubmit={submitCreator} className="widget-card p-4 space-y-2.5">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
            <input
              type="text"
              required
              aria-label="Creator name"
              value={crName}
              onChange={(e) => setCrName(e.target.value)}
              placeholder="Creator name"
              className="md:col-span-3 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <input
              type="text"
              aria-label="Creator handle"
              value={crHandle}
              onChange={(e) => setCrHandle(e.target.value)}
              placeholder="@handle or LinkedIn URL"
              className="md:col-span-3 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <select
              aria-label="Creator platform"
              value={crPlatform}
              onChange={(e) => setCrPlatform(e.target.value as "x" | "linkedin")}
              className="md:col-span-2 h-9 px-2.5 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            >
              <option value="x">X / Twitter</option>
              <option value="linkedin">LinkedIn</option>
            </select>
            <select
              aria-label="Creator brand domain"
              value={crBrand}
              onChange={(e) => setCrBrand(e.target.value as BrandId)}
              className="md:col-span-2 h-9 px-2.5 text-xs font-semibold bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            >
              <option value="synthex">Synthex</option>
              <option value="codesstellar">Codesstellar</option>
              <option value="pratapai">Pratap AI</option>
            </select>
            <input
              type="text"
              aria-label="Creator niche"
              value={crNiche}
              onChange={(e) => setCrNiche(e.target.value)}
              placeholder="Niche"
              className="md:col-span-2 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
          </div>
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
            <input
              type="text"
              aria-label="What they are talking about"
              value={crTalking}
              onChange={(e) => setCrTalking(e.target.value)}
              placeholder="What are they talking about right now?"
              className="md:col-span-5 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <input
              type="text"
              aria-label="Content idea inspired"
              value={crIdea}
              onChange={(e) => setCrIdea(e.target.value)}
              placeholder="Post idea for our brand..."
              className="md:col-span-5 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <button
              type="submit"
              className="md:col-span-2 h-9 rounded-xl bg-[#10B981] text-white text-xs font-semibold"
            >
              Add Creator
            </button>
          </div>
        </form>
      )}

      {/* 2-Column Radar Grid: Left = Trending Topics, Right = Creators Watchlist */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
        {/* Left: Trending Topics */}
        <section className="lg:col-span-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[var(--ink)]">
            Trending in Space
          </h2>

          <div className="space-y-3">
            {visibleTopics.map((item) => (
              <article
                key={item.id}
                className="widget-card widget-wash-peach p-4 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <BrandPill brand={item.brand} compact />
                    <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-white border border-[var(--rule)] text-[var(--ink-secondary)]">
                      {item.suggestedFormat}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#F97316] tabular-nums">
                    <Flame className="h-3.5 w-3.5" />
                    {item.velocityScore}
                  </span>
                </div>

                <h3 className="font-display text-sm font-bold text-[var(--ink)] leading-snug">
                  {item.title}
                </h3>

                <p className="text-xs text-[var(--ink-secondary)]">{item.angleNote}</p>

                <div className="pt-1 flex items-center justify-between">
                  <span className="text-[11px] text-[var(--ink-muted)]">{item.source}</span>
                  <button
                    type="button"
                    onClick={() => void onPromoteToIdea(item.id, item.suggestedFormat)}
                    className="h-8 px-3 rounded-full bg-[var(--ink)] text-white text-xs font-semibold inline-flex items-center gap-1 hover:opacity-90"
                  >
                    Send to Studio
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* Right: Creators Watchlist */}
        <section className="lg:col-span-6 space-y-3">
          <h2 className="font-display text-lg font-bold text-[var(--ink)]">
            Creators Watchlist
          </h2>

          <div className="widget-card widget-wash-sky p-4 space-y-3">
            {/* Selectable Creator Chips */}
            <div className="flex flex-wrap gap-1.5">
              {visibleCreators.map((creator) => {
                const selected = activeCreator?.id === creator.id;
                return (
                  <button
                    key={creator.id}
                    type="button"
                    onClick={() => setSelectedCreatorId(creator.id)}
                    className={`h-8 px-3 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 transition ${
                      selected
                        ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                        : "bg-white text-[var(--ink-secondary)] border-[var(--rule)] hover:border-[var(--ink)]"
                    }`}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{
                        backgroundColor: selected ? "#fff" : BRAND_META[creator.brand].accentHex,
                      }}
                    />
                    {creator.name}
                  </button>
                );
              })}
            </div>

            {/* Active Creator Radar Card */}
            {activeCreator ? (
              <div className="p-4 bg-white rounded-2xl border border-[var(--rule)] space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <BrandPill brand={activeCreator.brand} compact />
                      <span className="text-[11px] font-semibold uppercase text-[var(--ink-muted)]">
                        {activeCreator.platform}
                      </span>
                    </div>
                    <h3 className="font-display text-base font-bold text-[var(--ink)] mt-1.5">
                      {activeCreator.name}{" "}
                      <span className="font-normal text-xs text-[var(--ink-muted)]">
                        {activeCreator.handle}
                      </span>
                    </h3>
                    <p className="text-xs text-[var(--ink-muted)]">{activeCreator.niche}</p>
                  </div>

                  <button
                    type="button"
                    aria-label="Remove creator"
                    onClick={() => void onDeleteCreator(activeCreator.id)}
                    className="h-8 w-8 rounded-full text-[var(--ink-muted)] hover:text-[#F43F5E] inline-flex items-center justify-center"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                    What they are talking about
                  </label>
                  <textarea
                    rows={2}
                    aria-label="Creator talking about"
                    value={activeCreator.talkingAbout}
                    onChange={(e) =>
                      void onUpdateCreator(activeCreator.id, { talkingAbout: e.target.value })
                    }
                    className="w-full p-2.5 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-[var(--ink-muted)] mb-1">
                    Post & content-type idea for us
                  </label>
                  <textarea
                    rows={2}
                    aria-label="Creator inspired content idea"
                    value={activeCreator.contentIdea}
                    onChange={(e) =>
                      void onUpdateCreator(activeCreator.id, { contentIdea: e.target.value })
                    }
                    className="w-full p-2.5 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
                  />
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => void onCreateIdeaFromCreator(activeCreator)}
                    className="h-9 px-4 rounded-full bg-[#0EA5E9] text-white text-xs font-semibold inline-flex items-center gap-1.5 hover:opacity-90"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Save Idea to Studio
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-[var(--ink-muted)] py-4 text-center">
                Add creators in this space to track what they post.
              </p>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
