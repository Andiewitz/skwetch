"use client";

import { useState } from "react";
import { PAGE_PRESETS, CATEGORIES, formatSize, type PagePreset } from "@/lib/page-presets";
import { X, Search } from "lucide-react";

interface PagesDialogProps {
  onSelect: (preset: PagePreset) => void;
  onClose: () => void;
}

const CATEGORY_ICONS: Record<string, string> = {
  "Social Media": "📱",
  Video: "🎬",
  Print: "🖨️",
  Presentation: "📊",
  Web: "🌐",
  Blank: "📄",
};

export function PagesDialog({ onSelect, onClose }: PagesDialogProps) {
  const [activeCategory, setActiveCategory] = useState("Social Media");
  const [search, setSearch] = useState("");
  const [customWidth, setCustomWidth] = useState(1000);
  const [customHeight, setCustomHeight] = useState(1000);

  const filtered = PAGE_PRESETS.filter((p) => {
    if (search) {
      return p.name.toLowerCase().includes(search.toLowerCase());
    }
    return p.category === activeCategory;
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 animate-overlay-in"
      onClick={onClose}
    >
      <div
        className="flex h-[520px] w-[680px] flex-col rounded-xl border border-[#3a3a3a] bg-[#2c2c2c] shadow-2xl animate-scale-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#3a3a3a] px-5 py-3">
          <h2 className="font-[family-name:var(--font-jakarta)] text-sm font-semibold text-[#e5e5e5]">
            Create a design
          </h2>
          <button
            onClick={onClose}
            className="rounded-md p-1 text-[#666] hover:bg-[#3a3a3a] hover:text-[#e5e5e5] transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Search */}
        <div className="border-b border-[#3a3a3a] px-5 py-2">
          <div className="flex items-center gap-2 rounded-md bg-[#1e1e1e] px-3 py-2">
            <Search className="h-3.5 w-3.5 text-[#666]" />
            <input
              type="text"
              placeholder="Search sizes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-transparent text-xs text-[#e5e5e5] outline-none placeholder:text-[#666]"
              autoFocus
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex flex-1 overflow-hidden">
          {/* Sidebar categories */}
          <div className="w-[160px] shrink-0 border-r border-[#3a3a3a] py-2 overflow-y-auto">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => {
                  setActiveCategory(cat);
                  setSearch("");
                }}
                className={`flex w-full items-center gap-2 px-4 py-2 text-xs transition-colors ${
                  activeCategory === cat && !search
                    ? "bg-[#3a3a3a] text-[#e5e5e5] font-medium"
                    : "text-[#999] hover:bg-[#333] hover:text-[#e5e5e5]"
                }`}
              >
                <span className="text-sm">{CATEGORY_ICONS[cat]}</span>
                <span>{cat}</span>
              </button>
            ))}
          </div>

          {/* Presets grid */}
          <div className="flex-1 overflow-y-auto p-4">
            {search ? (
              <>
                <p className="mb-3 text-[10px] font-medium uppercase tracking-wider text-[#666]">
                  Search results
                </p>
                {filtered.length === 0 ? (
                  <p className="text-xs text-[#666]">No presets found.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {filtered.map((preset) => (
                      <PresetCard
                        key={preset.name}
                        preset={preset}
                        onClick={() => onSelect(preset)}
                      />
                    ))}
                  </div>
                )}
              </>
            ) : activeCategory === "Blank" ? (
              <>
                <p className="mb-3 text-[10px] font-medium uppercase tracking-wider text-[#666]">
                  Blank canvases
                </p>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {filtered.map((preset) => (
                    <PresetCard
                      key={preset.name}
                      preset={preset}
                      onClick={() => onSelect(preset)}
                    />
                  ))}
                </div>

                {/* Custom size */}
                <div className="mt-4 rounded-lg border border-[#3a3a3a] bg-[#1e1e1e] p-4">
                  <p className="mb-3 text-[10px] font-medium uppercase tracking-wider text-[#666]">
                    Custom size
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        value={customWidth}
                        onChange={(e) => setCustomWidth(Number(e.target.value))}
                        className="w-20 rounded-md border border-[#3a3a3a] bg-[#2c2c2c] px-2 py-1.5 text-xs text-[#e5e5e5] outline-none focus:border-[#6c63ff]"
                      />
                      <span className="text-xs text-[#666]">×</span>
                      <input
                        type="number"
                        value={customHeight}
                        onChange={(e) => setCustomHeight(Number(e.target.value))}
                        className="w-20 rounded-md border border-[#3a3a3a] bg-[#2c2c2c] px-2 py-1.5 text-xs text-[#e5e5e5] outline-none focus:border-[#6c63ff]"
                      />
                    </div>
                    <button
                      onClick={() =>
                        onSelect({
                          name: "Custom",
                          width: customWidth,
                          height: customHeight,
                          category: "Blank",
                        })
                      }
                      className="rounded-md bg-[#6c63ff] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#5a54e6] transition-colors active:scale-95"
                    >
                      Create
                    </button>
                  </div>
                </div>
              </>
            ) : (
              <>
                <p className="mb-3 text-[10px] font-medium uppercase tracking-wider text-[#666]">
                  {activeCategory}
                </p>
                <div className="grid grid-cols-2 gap-2">
                  {filtered.map((preset) => (
                    <PresetCard
                      key={preset.name}
                      preset={preset}
                      onClick={() => onSelect(preset)}
                    />
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PresetCard({
  preset,
  onClick,
}: {
  preset: PagePreset;
  onClick: () => void;
}) {
  const ratio = preset.width / preset.height;
  const maxH = 48;
  const displayW = Math.min(maxH * ratio, 80);
  const displayH = displayW / ratio;

  return (
    <button
      onClick={onClick}
      className="flex items-center gap-3 rounded-lg border border-[#3a3a3a] bg-[#1e1e1e] p-3 transition-all hover:border-[#6c63ff]/50 hover:bg-[#252525] active:scale-[0.98]"
    >
      <div
        className="shrink-0 rounded border border-[#3a3a3a] bg-[#2c2c2c]"
        style={{ width: displayW, height: displayH }}
      />
      <div className="min-w-0 flex-1 text-left">
        <p className="truncate text-xs font-medium text-[#e5e5e5]">
          {preset.name}
        </p>
        <p className="text-[10px] text-[#666]">
          {formatSize(preset.width, preset.height)}
        </p>
      </div>
    </button>
  );
}
