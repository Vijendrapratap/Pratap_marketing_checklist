"use client";

import { useState } from "react";
import {
  FileText,
  Film,
  Layers,
  MessageSquareText,
  Plus,
  Share2,
  Trash2,
} from "lucide-react";
import { BrandPill, BrandOptions, useBrands } from "@/components/BrandPill";
import {
  ACCOUNT_META,
  type AccountId,
  type BrandId,
  type ContentFormat,
  type ContentIdea,
  type ContentStatus,
} from "@/types/command-os";

interface ContentStudioProps {
  ideas: ContentIdea[];
  brandFilter: BrandId | "all";
  onCreateIdea: (input: {
    brand: BrandId;
    account: AccountId;
    format: ContentFormat;
    title: string;
    productFocus: string;
    angle: string;
  }) => Promise<void>;
  onUpdateIdea: (id: string, patch: Partial<ContentIdea>) => Promise<void>;
  onDeleteIdea: (id: string) => Promise<void>;
}

const FORMAT_META: Record<
  ContentFormat,
  { label: string; pillCls: string; icon: React.ReactNode }
> = {
  carousel: {
    label: "Carousel",
    pillCls: "bg-[#FFF3EB] text-[#C2410C]",
    icon: <Layers className="h-3.5 w-3.5" />,
  },
  video: {
    label: "Short Video",
    pillCls: "bg-[#EFF8FF] text-[#0369A1]",
    icon: <Film className="h-3.5 w-3.5" />,
  },
  static: {
    label: "Static Graphic",
    pillCls: "bg-[#FEF3C7] text-[#B45309]",
    icon: <FileText className="h-3.5 w-3.5" />,
  },
  thread: {
    label: "X Thread",
    pillCls: "bg-[#ECFDF5] text-[#047857]",
    icon: <MessageSquareText className="h-3.5 w-3.5" />,
  },
  "linkedin-post": {
    label: "LinkedIn Post",
    pillCls: "bg-[#E0F2FE] text-[#0369A1]",
    icon: <Share2 className="h-3.5 w-3.5" />,
  },
};

const COLUMNS: { status: ContentStatus; title: string; pillCls: string }[] = [
  { status: "idea", title: "Ideas", pillCls: "bg-[#DBEAFE] text-[#1D4ED8]" },
  { status: "queued", title: "To Create", pillCls: "bg-[#FEF3C7] text-[#B45309]" },
  { status: "shipped", title: "Posted", pillCls: "bg-[#D1FAE5] text-[#047857]" },
];

export function ContentStudio({
  ideas,
  brandFilter,
  onCreateIdea,
  onUpdateIdea,
  onDeleteIdea,
}: ContentStudioProps) {
  const brands = useBrands();
  const [formatFilter, setFormatFilter] = useState<ContentFormat | "all">("all");
  const [showAdd, setShowAdd] = useState(false);

  const [newTitle, setNewTitle] = useState("");
  const [newBrand, setNewBrand] = useState<BrandId>(brandFilter === "all" ? "synthex" : brandFilter);
  const [newAccount, setNewAccount] = useState<AccountId>(newBrand === "synthex" ? "synthex-x-fresh" : "brand-account");
  const [newFormat, setNewFormat] = useState<ContentFormat>("carousel");
  const [newProduct, setNewProduct] = useState(brands[newBrand].products[0] ?? "");
  const [newAngle, setNewAngle] = useState("");

  const visible = ideas.filter((item) => {
    if (brandFilter !== "all" && item.brand !== brandFilter) return false;
    if (formatFilter !== "all" && item.format !== formatFilter) return false;
    return true;
  });

  async function submitNew(e: React.FormEvent) {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await onCreateIdea({
      brand: newBrand,
      account: newAccount,
      format: newFormat,
      title: newTitle.trim(),
      productFocus: newProduct.trim(),
      angle: newAngle.trim() || newTitle.trim(),
    });
    setNewTitle("");
    setNewAngle("");
    setShowAdd(false);
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setFormatFilter("all")}
            className={`h-8 px-3 rounded-full text-xs font-semibold border shrink-0 transition ${
              formatFilter === "all"
                ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                : "bg-white text-[var(--ink-secondary)] border-[var(--rule)]"
            }`}
          >
            All Types
          </button>
          {(Object.keys(FORMAT_META) as ContentFormat[]).map((fmt) => (
            <button
              key={fmt}
              type="button"
              onClick={() => setFormatFilter(fmt)}
              className={`h-8 px-3 rounded-full text-xs font-semibold border inline-flex items-center gap-1.5 shrink-0 transition ${
                formatFilter === fmt
                  ? "bg-[var(--ink)] text-white border-[var(--ink)]"
                  : "bg-white text-[var(--ink-secondary)] border-[var(--rule)]"
              }`}
            >
              {FORMAT_META[fmt].icon}
              {FORMAT_META[fmt].label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="h-8 px-3.5 rounded-full bg-[var(--ink)] text-white text-xs font-semibold inline-flex items-center gap-1.5"
        >
          <Plus className="h-3.5 w-3.5" />
          New Idea
        </button>
      </div>

      {showAdd && (
        <form onSubmit={submitNew} className="widget-card p-4 space-y-2.5">
          <div className="grid grid-cols-1 gap-2.5 md:grid-cols-12">
            <input
              type="text"
              required
              aria-label="Content idea title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="Idea title..."
              className="md:col-span-4 h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <select
              aria-label="Content type"
              value={newFormat}
              onChange={(e) => setNewFormat(e.target.value as ContentFormat)}
              className="md:col-span-2 h-9 px-2.5 text-xs font-semibold bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            >
              {(Object.keys(FORMAT_META) as ContentFormat[]).map((fmt) => (
                <option key={fmt} value={fmt}>
                  {FORMAT_META[fmt].label}
                </option>
              ))}
            </select>
            <select
              aria-label="Idea brand"
              value={newBrand}
              onChange={(e) => {
                const b = e.target.value as BrandId;
                setNewBrand(b);
                setNewProduct(brands[b].products[0] ?? "");
                setNewAccount(
                  b === "synthex"
                    ? "synthex-x-fresh"
                    : b === "codesstellar"
                      ? "codesstellar-linkedin-10k"
                      : b === "pratapai" ? "pratapai-hub" : "brand-account"
                );
              }}
              className="md:col-span-2 h-9 px-2.5 text-xs font-semibold bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            >
              <BrandOptions/>
            </select>
            <select
              aria-label="Target account"
              value={newAccount}
              onChange={(e) => setNewAccount(e.target.value as AccountId)}
              className="md:col-span-2 h-9 px-2.5 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            >
              {Object.values(ACCOUNT_META).map((acc) => (
                <option key={acc.id} value={acc.id}>
                  {acc.label}
                </option>
              ))}
            </select>
            <input
              type="text"
              aria-label="Product focus"
              value={newProduct}
              onChange={(e) => setNewProduct(e.target.value)}
              placeholder="Product"
              className="md:col-span-2 h-9 px-3 text-xs bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
          </div>
          <div className="flex flex-wrap gap-2.5">
            <input
              type="text"
              aria-label="Quick angle"
              value={newAngle}
              onChange={(e) => setNewAngle(e.target.value)}
              placeholder="1-line angle to hand off to your content platform..."
              className="flex-1 min-w-[220px] h-9 px-3 text-sm bg-[var(--paper)] border border-[var(--rule)] rounded-xl"
            />
            <button
              type="submit"
              className="h-9 px-5 rounded-xl bg-[#0EA5E9] text-white text-xs font-semibold"
            >
              Save Idea
            </button>
          </div>
        </form>
      )}

      {/* 3-Column Visual Content Ideas Board */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3 items-start">
        {COLUMNS.map((col) => {
          const colItems = visible.filter((i) => i.status === col.status);
          return (
            <section key={col.status} className="widget-card p-4 space-y-3 bg-[#F9FAFB]">
              <div className="flex items-center justify-between">
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-md ${col.pillCls}`}>
                  {col.title}
                </span>
                <span className="text-xs font-semibold text-[var(--ink-muted)] tabular-nums">
                  {colItems.length}
                </span>
              </div>

              <div className="space-y-2.5">
                {colItems.length === 0 ? (
                  <p className="text-xs text-[var(--ink-muted)] py-4 text-center">No items</p>
                ) : (
                  colItems.map((idea) => {
                    const fmt = FORMAT_META[idea.format];
                    return (
                      <article
                        key={idea.id}
                        className="p-3.5 bg-white border border-[var(--rule)] rounded-2xl space-y-2.5 shadow-xs"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center gap-1 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${fmt.pillCls}`}
                          >
                            {fmt.icon}
                            {fmt.label}
                          </span>
                          <BrandPill brand={idea.brand} compact />
                        </div>

                        <h3 className="font-display text-sm font-bold text-[var(--ink)] leading-snug">
                          {idea.title}
                        </h3>

                        <p className="text-xs text-[var(--ink-secondary)] leading-relaxed">
                          {idea.angle}
                        </p>

                        <div className="flex items-center justify-between pt-1 border-t border-[var(--rule)] text-[11px] text-[var(--ink-muted)]">
                          <span className="truncate">{ACCOUNT_META[idea.account].label}</span>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <select
                              aria-label="Idea status"
                              value={idea.status}
                              onChange={(e) =>
                                void onUpdateIdea(idea.id, {
                                  status: e.target.value as ContentStatus,
                                })
                              }
                              className="h-7 px-2 rounded-lg bg-[var(--paper)] border border-[var(--rule)] text-[11px] font-semibold text-[var(--ink)]"
                            >
                              <option value="idea">Idea</option>
                              <option value="queued">To Create</option>
                              <option value="shipped">Posted</option>
                            </select>
                            <button
                              type="button"
                              aria-label="Delete idea"
                              onClick={() => void onDeleteIdea(idea.id)}
                              className="h-7 w-7 rounded-lg text-[var(--ink-muted)] hover:text-[#F43F5E] inline-flex items-center justify-center"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
