"use client";

import { useState, useRef, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  MousePointer2,
  Square,
  Circle,
  Type,
  Minus,
  LayoutTemplate,
} from "lucide-react";
import { PAGE_PRESETS, CATEGORIES, formatSize } from "@/lib/page-presets";

type Tool = "select" | "rectangle" | "ellipse" | "text" | "line";

const tools: { id: Tool; icon: typeof MousePointer2; label: string }[] = [
  { id: "select", icon: MousePointer2, label: "Select (V)" },
  { id: "rectangle", icon: Square, label: "Rectangle (R)" },
  { id: "ellipse", icon: Circle, label: "Ellipse (O)" },
  { id: "text", icon: Type, label: "Text (T)" },
  { id: "line", icon: Minus, label: "Line (L)" },
];

interface ToolbarProps {
  activeTool: Tool;
  onToolChange: (tool: Tool) => void;
  onAddPage: (width: number, height: number, name: string) => void;
}

export function Toolbar({ activeTool, onToolChange, onAddPage }: ToolbarProps) {
  const [pagesOpen, setPagesOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState("Social Media");
  const [dropdownPos, setDropdownPos] = useState({ left: 0, top: 0 });
  const dropdownRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setPagesOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const togglePages = () => {
    if (!pagesOpen && buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      setDropdownPos({ left: rect.left, top: rect.bottom + 4 });
    }
    setPagesOpen(!pagesOpen);
  };

  const presetsForCategory = PAGE_PRESETS.filter((p) => p.category === activeCategory);

  return (
    <div className="flex h-10 shrink-0 items-center gap-1 border-b border-border bg-[#252525] px-3 animate-fade-in">
      {tools.map((tool) => (
        <button
          key={tool.id}
          onClick={() => onToolChange(tool.id)}
          title={tool.label}
          className={`flex h-7 w-7 items-center justify-center rounded transition-all duration-150 ${
            activeTool === tool.id
              ? "bg-[#3a3a3a] text-foreground scale-110"
              : "text-muted-foreground hover:bg-[#2c2c2c] hover:text-foreground active:scale-90"
          }`}
        >
          <tool.icon className="h-4 w-4" />
        </button>
      ))}

      <div className="mx-1 h-4 w-px bg-[#3a3a3a]" />

      {/* Pages button */}
      <button
        ref={buttonRef}
        onClick={togglePages}
        className={`flex h-7 items-center gap-1.5 rounded px-2 text-xs transition-all duration-150 ${
          pagesOpen
            ? "bg-[#3a3a3a] text-foreground"
            : "text-muted-foreground hover:bg-[#2c2c2c] hover:text-foreground"
        }`}
        title="Add page"
      >
        <LayoutTemplate className="h-3.5 w-3.5" />
        <span className="font-medium">Pages</span>
      </button>

      {/* Pages dropdown — portal to body to escape stacking context */}
      {pagesOpen && createPortal(
        <div
          ref={dropdownRef}
          className="fixed z-[9999] flex w-[440px] rounded-lg border border-[#3a3a3a] bg-[#2c2c2c] shadow-2xl animate-scale-in overflow-hidden"
          style={{ left: dropdownPos.left, top: dropdownPos.top }}
        >
          {/* Category sidebar */}
          <div className="w-[130px] shrink-0 border-r border-[#3a3a3a] py-1.5 overflow-y-auto">
            {CATEGORIES.filter((c) => c !== "Blank").map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`flex w-full items-center px-3 py-1.5 text-[11px] transition-colors ${
                  activeCategory === cat
                    ? "bg-[#3a3a3a] text-[#e5e5e5] font-medium"
                    : "text-[#999] hover:bg-[#333] hover:text-[#e5e5e5]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Presets list */}
          <div className="flex-1 overflow-y-auto py-1.5 max-h-[320px]">
            {presetsForCategory.map((preset) => (
              <button
                key={preset.name}
                onClick={() => {
                  onAddPage(preset.width, preset.height, preset.name);
                  setPagesOpen(false);
                }}
                className="flex w-full items-center gap-3 px-3 py-1.5 text-left transition-colors hover:bg-[#3a3a3a]"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[11px] text-[#e5e5e5]">{preset.name}</p>
                </div>
                <span className="shrink-0 text-[10px] text-[#666]">
                  {preset.width}×{preset.height}
                </span>
              </button>
            ))}
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
