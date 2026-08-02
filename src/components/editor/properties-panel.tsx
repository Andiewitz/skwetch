"use client";

import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { createPortal } from "react-dom";
import type { Layer } from "@/types/database";
import { ALL_FONTS, FONT_CATEGORIES, loadGoogleFont } from "@/lib/google-fonts";

interface PropertiesPanelProps {
  layer: Layer | null;
  onUpdate: (updates: Partial<Layer>) => void;
}

export function PropertiesPanel({ layer, onUpdate }: PropertiesPanelProps) {
  if (!layer) {
    return (
      <aside className="flex w-[240px] shrink-0 flex-col border-l border-border bg-[#252525]">
        <div className="flex items-center border-b border-border px-3 py-2">
          <span className="text-xs font-medium text-foreground">Properties</span>
        </div>
        <div className="flex flex-1 items-center justify-center">
          <p className="text-[11px] text-muted-foreground">Select a layer</p>
        </div>
      </aside>
    );
  }

  return (
    <aside className="flex w-[240px] shrink-0 flex-col border-l border-border bg-[#252525]">
      <div className="flex items-center border-b border-border px-3 py-2">
        <span className="text-xs font-medium text-foreground">Properties</span>
        <span className="ml-2 text-[10px] text-muted-foreground">{layer.name}</span>
      </div>

      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        <Section title="Position">
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="X" value={layer.x} onChange={(v) => onUpdate({ x: v })} />
            <NumberField label="Y" value={layer.y} onChange={(v) => onUpdate({ y: v })} />
          </div>
        </Section>

        <Section title="Size">
          <div className="grid grid-cols-2 gap-2">
            <NumberField label="W" value={layer.width} onChange={(v) => onUpdate({ width: v })} />
            <NumberField label="H" value={layer.height} onChange={(v) => onUpdate({ height: v })} />
          </div>
        </Section>

        <Section title="Rotation">
          <NumberField label="°" value={layer.rotation} onChange={(v) => onUpdate({ rotation: v })} />
        </Section>

        <Section title="Appearance">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <label className="w-12 text-[10px] text-muted-foreground">Fill</label>
              <input
                type="color"
                value={layer.fill_color || "#6c63ff"}
                onChange={(e) => onUpdate({ fill_color: e.target.value })}
                className="h-6 w-6 cursor-pointer rounded border border-border bg-transparent transition-transform duration-150 hover:scale-110"
              />
              <span className="text-[10px] text-muted-foreground">{layer.fill_color || "none"}</span>
            </div>
            <div className="flex items-center gap-2">
              <label className="w-12 text-[10px] text-muted-foreground">Stroke</label>
              <input
                type="color"
                value={layer.stroke_color || "#000000"}
                onChange={(e) => onUpdate({ stroke_color: e.target.value })}
                className="h-6 w-6 cursor-pointer rounded border border-border bg-transparent"
              />
              <NumberField label="" value={layer.stroke_width} onChange={(v) => onUpdate({ stroke_width: v })} small />
            </div>
            <div className="flex items-center gap-2">
              <label className="w-12 text-[10px] text-muted-foreground">Opacity</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={layer.opacity}
                onChange={(e) => onUpdate({ opacity: parseFloat(e.target.value) })}
                className="flex-1 accent-[#6c63ff]"
              />
              <span className="w-8 text-right text-[10px] text-muted-foreground">
                {Math.round(layer.opacity * 100)}%
              </span>
            </div>
          </div>
        </Section>

        {layer.layer_type === "text" && (
          <TextSection layer={layer} onUpdate={onUpdate} />
        )}
      </div>
    </aside>
  );
}

function TextSection({ layer, onUpdate }: { layer: Layer; onUpdate: (u: Partial<Layer>) => void }) {
  const props = useMemo(() => {
    try { return JSON.parse(layer.properties || "{}"); } catch { return {}; }
  }, [layer.properties]);

  const updateProp = useCallback((key: string, value: unknown) => {
    let p: Record<string, unknown> = {};
    try { p = JSON.parse(layer.properties || "{}"); } catch {}
    p[key] = value;
    onUpdate({ properties: JSON.stringify(p) });

    // Direct update on canvas for instant feedback
    const fabricRef = (window as any).__fabricCanvas;
    const fabric = fabricRef?.current;
    if (!fabric) return;
    const obj = fabric.getObjects().find((o: any) => o.id === layer.id);
    if (!obj) return;

    if (key === "fontFamily") {
      loadGoogleFont(value as string).then(() => {
        obj.set({ fontFamily: `"${value}", sans-serif` });
        fabric.renderAll();
      });
      obj.set({ fontFamily: `"${value}", sans-serif` });
    } else {
      obj.set({ [key]: value });
    }
    fabric.renderAll();
  }, [layer.id, layer.properties, onUpdate]);

  return (
    <Section title="Text">
      <div className="space-y-2">
        <FontPicker
          value={props.fontFamily || "DM Sans"}
          onChange={(v) => updateProp("fontFamily", v)}
        />
        <div className="flex items-center gap-2">
          <label className="w-12 text-[10px] text-muted-foreground">Size</label>
          <input
            type="number"
            value={props.fontSize || 32}
            onChange={(e) => updateProp("fontSize", parseInt(e.target.value) || 12)}
            className="w-full rounded border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-[#6c63ff]"
          />
        </div>
        <div className="flex items-center gap-2">
          <label className="w-12 text-[10px] text-muted-foreground">Weight</label>
          <select
            value={props.fontWeight || "400"}
            onChange={(e) => updateProp("fontWeight", e.target.value)}
            className="w-full rounded border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-[#6c63ff]"
          >
            <option value="100">Thin (100)</option>
            <option value="200">Extra Light (200)</option>
            <option value="300">Light (300)</option>
            <option value="400">Regular (400)</option>
            <option value="500">Medium (500)</option>
            <option value="600">Semi Bold (600)</option>
            <option value="700">Bold (700)</option>
            <option value="800">Extra Bold (800)</option>
            <option value="900">Black (900)</option>
          </select>
        </div>
        <div className="flex items-center gap-2">
          <label className="w-12 text-[10px] text-muted-foreground">Align</label>
          <div className="flex gap-0.5">
            {(["left", "center", "right"] as const).map((align) => (
              <button
                key={align}
                onClick={() => updateProp("textAlign", align)}
                className={`h-6 w-8 rounded text-[10px] ${
                  (props.textAlign || "left") === align
                    ? "bg-[#3a3a3a] text-foreground"
                    : "text-muted-foreground hover:bg-[#2c2c2c]"
                }`}
              >
                {align === "left" ? "L" : align === "center" ? "C" : "R"}
              </button>
            ))}
          </div>
        </div>
      </div>
    </Section>
  );
}

function FontPicker({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<string>("All");
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open && inputRef.current) inputRef.current.focus();
  }, [open]);

  const [btnRect, setBtnRect] = useState<DOMRect | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      const inDropdown = dropdownRef.current?.contains(e.target as Node);
      const inPortal = portalRef.current?.contains(e.target as Node);
      if (!inDropdown && !inPortal) {
        setOpen(false);
        setSearch("");
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  useEffect(() => {
    if (!value) return;
    loadGoogleFont(value);
  }, [value]);

  const categories = ["All", ...Object.keys(FONT_CATEGORIES)] as const;

  const filteredFonts = useMemo(() => {
    const lowerSearch = search.toLowerCase();
    if (activeCategory === "All") {
      if (!lowerSearch) return ALL_FONTS;
      return ALL_FONTS.filter((f) => f.toLowerCase().includes(lowerSearch));
    }
    const catFonts = (FONT_CATEGORIES as Record<string, string[]>)[activeCategory] || [];
    if (!lowerSearch) return catFonts;
    return catFonts.filter((f) => f.toLowerCase().includes(lowerSearch));
  }, [search, activeCategory]);

  const previewFonts = useMemo(() => filteredFonts.slice(0, 100), [filteredFonts]);

  return (
    <div ref={dropdownRef}>
      <label className="mb-1 block text-[10px] text-muted-foreground">Font</label>
      <button
        onClick={() => {
          const next = !open;
          if (next) setBtnRect(dropdownRef.current?.getBoundingClientRect() || null);
          setOpen(next);
        }}
        className="flex w-full items-center justify-between rounded border border-border bg-background px-2 py-1 text-xs text-foreground outline-none hover:border-[#6c63ff] focus:border-[#6c63ff]"
      >
        <span style={{ fontFamily: `"${value}", sans-serif` }}>{value}</span>
        <svg className="h-3 w-3 text-muted-foreground" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </svg>
      </button>

      {open && btnRect && createPortal(
        <div
          ref={portalRef}
          className="fixed z-[9999] w-[220px] rounded border border-border bg-[#1e1e1e] shadow-xl"
          style={{ top: btnRect.bottom + 4, left: btnRect.left, maxHeight: "400px" }}
        >
          <div className="border-b border-border p-2">
            <input
              ref={inputRef}
              type="text"
              placeholder="Search fonts..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-[#6c63ff]"
            />
            <div className="mt-1.5 flex gap-1 overflow-x-auto">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] ${
                    activeCategory === cat
                      ? "bg-[#6c63ff] text-white"
                      : "bg-[#2c2c2c] text-muted-foreground hover:bg-[#3a3a3a]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
          <div className="max-h-[320px] overflow-y-auto">
            {previewFonts.length === 0 && (
              <p className="p-3 text-center text-[11px] text-muted-foreground">No fonts found</p>
            )}
            {previewFonts.map((font) => (
              <FontOption
                key={font}
                font={font}
                selected={font === value}
                onSelect={() => {
                  loadGoogleFont(font);
                  onChange(font);
                  setOpen(false);
                  setSearch("");
                }}
              />
            ))}
          </div>
          <div className="border-t border-border px-2 py-1">
            <p className="text-[9px] text-muted-foreground">{filteredFonts.length} fonts</p>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}

function FontOption({ font, selected, onSelect }: { font: string; selected: boolean; onSelect: () => void }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    loadGoogleFont(font).then(() => setLoaded(true));
  }, [font]);

  return (
    <button
      onClick={onSelect}
      className={`flex w-full items-center justify-between px-3 py-1.5 text-left text-xs hover:bg-[#2c2c2c] ${
        selected ? "bg-[#2c2c2c]" : ""
      }`}
    >
      <span
        style={{ fontFamily: loaded ? `"${font}", sans-serif` : "sans-serif" }}
        className="text-foreground"
      >
        {font}
      </span>
      {selected && (
        <svg className="h-3 w-3 text-[#6c63ff]" fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
        </svg>
      )}
    </button>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-1.5 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">{title}</p>
      {children}
    </div>
  );
}

function NumberField({ label, value, onChange, small }: { label: string; value: number; onChange: (v: number) => void; small?: boolean }) {
  return (
    <div className="flex items-center gap-1.5">
      {label && <label className="text-[10px] text-muted-foreground">{label}</label>}
      <input
        type="number"
        value={Math.round(value * 100) / 100}
        onChange={(e) => onChange(parseFloat(e.target.value) || 0)}
        className={`w-full rounded border border-border bg-background px-2 py-1 text-xs text-foreground outline-none focus:border-[#6c63ff] transition-colors duration-150 ${small ? "py-0.5" : ""}`}
      />
    </div>
  );
}
