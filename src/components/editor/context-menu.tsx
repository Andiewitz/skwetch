"use client";

import { useEffect, useRef } from "react";

export interface ContextMenuItem {
  label: string;
  icon?: React.ReactNode;
  shortcut?: string;
  danger?: boolean;
  disabled?: boolean;
  divider?: boolean;
  action?: () => void;
}

interface ContextMenuProps {
  x: number;
  y: number;
  items: ContextMenuItem[];
  onClose: () => void;
}

export function ContextMenu({ x, y, items, onClose }: ContextMenuProps) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    const keyHandler = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("keydown", keyHandler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("keydown", keyHandler);
    };
  }, [onClose]);

  useEffect(() => {
    if (!menuRef.current) return;
    const rect = menuRef.current.getBoundingClientRect();
    const menu = menuRef.current;
    if (rect.right > window.innerWidth) {
      menu.style.left = `${x - rect.width}px`;
    }
    if (rect.bottom > window.innerHeight) {
      menu.style.top = `${y - rect.height}px`;
    }
  }, [x, y]);

  return (
    <div
      ref={menuRef}
      className="fixed z-[9999] min-w-[200px] rounded-md border border-[#3a3a3a] bg-[#2c2c2c] py-1 shadow-xl animate-context-menu-in"
      style={{ left: x, top: y }}
    >
      {items.map((item, i) => {
        if (item.divider) {
          return <div key={i} className="my-1 border-t border-[#3a3a3a]" />;
        }
        if (item.disabled) return null;
        return (
          <button
            key={i}
            onClick={(e) => {
              e.stopPropagation();
              item.action?.();
              onClose();
            }}
            className={`flex w-full items-center gap-2 px-3 py-1.5 text-xs transition-colors duration-75 ${
              item.danger
                ? "text-[#f25c54] hover:bg-[#f25c54]/10"
                : "text-[#b0b0b0] hover:bg-[#3a3a3a] hover:text-[#e0e0e0]"
            }`}
          >
            {item.icon && <span className="w-4 shrink-0">{item.icon}</span>}
            <span className="flex-1 text-left">{item.label}</span>
            {item.shortcut && (
              <span className="ml-2 text-[10px] text-[#666]">{item.shortcut}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
