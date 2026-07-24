"use client";

import { cn } from "@/lib/utils";
import {
  PenTool,
  Hexagon,
  Presentation,
  Wrench,
  Sparkles,
  Globe,
  ExternalLink,
} from "lucide-react";
import { useState } from "react";

const categories = [
  { icon: PenTool, label: "Design", color: "#4fc3f7" },
  { icon: Hexagon, label: "FigJam", color: "#f25c54" },
  { icon: Presentation, label: "Slides", color: "#ff9800" },
  { icon: Wrench, label: "Make", color: "#b0bec5" },
  { icon: Sparkles, label: "Buzz", color: "#ff6f61" },
  { icon: Globe, label: "Site", color: "#66bb6a" },
];

interface HeaderProps {
  activeTab: string;
}

export function Header({ activeTab }: HeaderProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  return (
    <header className="flex h-12 shrink-0 items-center justify-between border-b border-border bg-background px-4">
      <div className="flex items-center gap-4">
        <h1 className="font-[family-name:var(--font-jakarta)] text-sm font-semibold text-foreground">
          {activeTab}
        </h1>
      </div>

      <div className="flex items-center gap-1.5">
        {categories.map((cat) => (
          <button
            key={cat.label}
            onClick={() =>
              setActiveCategory(activeCategory === cat.label ? null : cat.label)
            }
            className={cn(
              "flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition-colors",
              activeCategory === cat.label
                ? "bg-[#3a3a3a] text-foreground"
                : "text-muted-foreground hover:bg-[#2c2c2c] hover:text-foreground"
            )}
          >
            <cat.icon className="h-3.5 w-3.5" style={{ color: cat.color }} />
            <span>{cat.label}</span>
          </button>
        ))}

        <div className="ml-2 h-4 w-px bg-border" />

        <button className="flex h-7 w-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-[#2c2c2c] hover:text-foreground">
          <ExternalLink className="h-3.5 w-3.5" />
        </button>
      </div>
    </header>
  );
}
